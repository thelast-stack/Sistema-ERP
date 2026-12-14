/**
 * NEXXUS OrderService
 * Commercial Orders, Freight Generation, and Dispatch Lifecycle
 */

import { NexxusUser, OrderStatus, TransportOrder } from '../types';
import { billingService } from './billingService';
import { db } from './storage';
import { correlatedDataService } from './correlatedDataService';
import { auditLogService, computeFieldDiffs } from './auditLogService';

import { subcontractorService } from './subcontractorService';

export interface CreateOrderDTO {
  clientName: string;
  clientTaxId: string;
  originCity: string;
  destinationCity: string;
  distanceKm: number;
  cargoDescription: string;
  cargoWeightTon: number;
  cargoType: 'geral' | 'refrigerada' | 'perigosa' | 'expresso';
  routeId?: string;
  tripMode?: 'CARGA' | 'VAZIO' | 'PRESTADOR';
  isReturnEmpty?: boolean;
  parentOrderId?: string;
  containerMode?: 'UNICO' | 'DUPLO_20_PES';
  secondContainerFeeAoa?: number;
  driverBonusAoa?: number;
  expectedConsumptionL100km?: number;
  overrideTotalAmountAoa?: number;
  subcontractorId?: string;
  subcontractorName?: string;
  subcontractorCostAoa?: number;
  discountPercent?: number;
  discountAmountAoa?: number;
  manualAdjustmentNotes?: string;
}

export class OrderService {
  public async getOrders(): Promise<TransportOrder[]> {
    return db.getOrders();
  }

  public async getOrderById(id: string): Promise<TransportOrder | undefined> {
    const orders = await db.getOrders();
    return orders.find((o) => o.id === id);
  }

  public async createOrder(dto: CreateOrderDTO): Promise<TransportOrder> {
    const quote = billingService.calculateFreight(dto.distanceKm, dto.cargoWeightTon, dto.cargoType);
    const trackingCode = `NX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const secondFee = dto.containerMode === 'DUPLO_20_PES' ? (dto.secondContainerFeeAoa || Math.round(quote.subtotal * 0.8)) : 0;
    const baseSubtotal = dto.overrideTotalAmountAoa && dto.overrideTotalAmountAoa > 0 ? dto.overrideTotalAmountAoa : quote.subtotal;
    const grossBeforeDiscount = dto.isReturnEmpty ? 0 : baseSubtotal + secondFee;
    const discountPercent = Math.max(0, Math.min(100, dto.discountPercent || 0));
    const computedDiscount = dto.discountAmountAoa !== undefined && dto.discountAmountAoa > 0
      ? Math.round(dto.discountAmountAoa)
      : Math.round(grossBeforeDiscount * (discountPercent / 100));
    const totalAmount = dto.isReturnEmpty ? 0 : Math.max(0, grossBeforeDiscount - computedDiscount);

    const cfg = billingService.getPricingConfig();
    const directFuel = (dto.distanceKm * 0.35 * cfg.fuelPricePerLiter) * (dto.cargoType === 'refrigerada' ? 1.15 : 1.0);
    const directCost = directFuel + quote.tollEstimate + dto.distanceKm * (cfg.driverCostPerKm + cfg.fleetDepreciationPerKm) + (dto.subcontractorCostAoa || 0);
    const recalculatedMargin = totalAmount > 0 ? Math.round(((totalAmount - directCost) / totalAmount) * 1000) / 10 : 0;

    const newOrder: TransportOrder = {
      id: `ord-${Date.now()}`,
      trackingCode,
      clientName: dto.clientName,
      clientTaxId: dto.clientTaxId,
      originCity: dto.originCity,
      destinationCity: dto.destinationCity,
      distanceKm: dto.distanceKm,
      cargoDescription: dto.cargoDescription,
      cargoWeightTon: dto.cargoWeightTon,
      cargoType: dto.cargoType,
      freightBaseValue: dto.isReturnEmpty ? 0 : (dto.overrideTotalAmountAoa || quote.freightBaseValue),
      fuelSurcharge: dto.isReturnEmpty ? 0 : quote.fuelSurcharge,
      tollEstimate: dto.isReturnEmpty ? 0 : quote.tollEstimate,
      discountPercent: dto.isReturnEmpty ? 0 : discountPercent,
      discountAmountAoa: dto.isReturnEmpty ? 0 : computedDiscount,
      manualAdjustmentNotes: dto.manualAdjustmentNotes,
      totalAmount,
      estimatedMarginPercent: dto.isReturnEmpty ? 0 : recalculatedMargin,
      status: dto.isReturnEmpty ? 'pago' : 'proforma_emitida',
      createdAt: new Date().toISOString(),
      routeId: dto.routeId,
      tripMode: dto.tripMode || (dto.isReturnEmpty ? 'VAZIO' : dto.subcontractorId ? 'PRESTADOR' : 'CARGA'),
      isReturnEmpty: dto.isReturnEmpty,
      parentOrderId: dto.parentOrderId,
      containerMode: dto.containerMode || 'UNICO',
      secondContainerFeeAoa: secondFee,
      driverBonusAoa: dto.driverBonusAoa || 0,
      expectedConsumptionL100km: dto.expectedConsumptionL100km || 35.0,
      subcontractorId: dto.subcontractorId,
      subcontractorName: dto.subcontractorName,
      subcontractorCostAoa: dto.subcontractorCostAoa,
    };

    await db.saveOrder(newOrder);

    if (computedDiscount > 0 || (dto.overrideTotalAmountAoa && dto.overrideTotalAmountAoa > 0)) {
      auditLogService.recordChange({
        module: 'COMERCIAL',
        action: 'CREATE',
        entityType: 'TransportOrder',
        entityId: newOrder.id,
        entityLabel: `Pedido ${newOrder.trackingCode} (${newOrder.clientName})`,
        changes: [
          {
            field: 'totalAmount',
            fieldLabel: 'Valor Final Acordado (Kz)',
            oldValue: `${quote.subtotal.toLocaleString('pt-AO')} Kz (Tabela)`,
            newValue: `${totalAmount.toLocaleString('pt-AO')} Kz`,
          },
          ...(computedDiscount > 0
            ? [{
                field: 'discountAmountAoa',
                fieldLabel: 'Desconto Comercial Aplicado',
                oldValue: '0 Kz',
                newValue: `${computedDiscount.toLocaleString('pt-AO')} Kz (${discountPercent}%)`,
              }]
            : []),
        ],
        reason: dto.manualAdjustmentNotes || 'Negociação comercial com ajuste/desconto na criação do pedido',
      });
    }

    if (!dto.isReturnEmpty) {
      await billingService.generateProforma(newOrder);
    }

    if (dto.subcontractorId && dto.subcontractorCostAoa && dto.subcontractorCostAoa > 0) {
      await subcontractorService.registerSubcontractOrder({
        subcontractorId: dto.subcontractorId,
        orderId: newOrder.id,
        trackingCode: newOrder.trackingCode,
        routeSummary: `${newOrder.originCity} → ${newOrder.destinationCity}`,
        clientName: newOrder.clientName,
        clientTaxId: newOrder.clientTaxId,
        grossAgreedAoa: dto.subcontractorCostAoa,
        notes: `Frete subcontratado gerado no pedido ${newOrder.trackingCode}`,
      });
    }

    return newOrder;
  }

  /**
   * Permite editar livremente qualquer campo comercial/financeiro de um pedido já registado
   * (preço base, sobretaxas, descontos, distância, peso, prémio motorista, custo subcontratado, estado),
   * recalculando margem e registando obrigatoriamente o diff completo no Audit Log imutável.
   */
  public async updateOrder(
    orderId: string,
    updates: Partial<TransportOrder>,
    reason?: string,
    actor?: Partial<NexxusUser> | null
  ): Promise<TransportOrder> {
    const existing = await this.getOrderById(orderId);
    if (!existing) throw new Error('Pedido de transporte não encontrado.');

    const merged: TransportOrder = {
      ...existing,
      ...updates,
    };

    const freightBase = Number(merged.freightBaseValue) || 0;
    const fuelSurcharge = Number(merged.fuelSurcharge) || 0;
    const tollEstimate = Number(merged.tollEstimate) || 0;
    const secondFee = Number(merged.secondContainerFeeAoa) || 0;
    const grossSum = freightBase + fuelSurcharge + tollEstimate + secondFee;

    let discountAmount = Number(merged.discountAmountAoa) || 0;
    let discountPercent = Number(merged.discountPercent) || 0;

    if (updates.discountPercent !== undefined && updates.discountAmountAoa === undefined) {
      discountPercent = Math.max(0, Math.min(100, Number(updates.discountPercent) || 0));
      discountAmount = Math.round(grossSum * (discountPercent / 100));
    } else if (updates.discountAmountAoa !== undefined) {
      discountAmount = Math.max(0, Math.round(Number(updates.discountAmountAoa) || 0));
      discountPercent = grossSum > 0 ? Math.round((discountAmount / grossSum) * 1000) / 10 : 0;
    }

    merged.discountPercent = discountPercent;
    merged.discountAmountAoa = discountAmount;

    if (updates.totalAmount === undefined) {
      merged.totalAmount = merged.isReturnEmpty ? 0 : Math.max(0, Math.round(grossSum - discountAmount));
    } else {
      merged.totalAmount = Math.max(0, Math.round(Number(updates.totalAmount) || 0));
    }

    const cfg = billingService.getPricingConfig();
    const dist = Number(merged.distanceKm) || 0;
    const directFuel = (dist * 0.35 * cfg.fuelPricePerLiter) * (merged.cargoType === 'refrigerada' ? 1.15 : 1.0);
    const directCost =
      directFuel +
      tollEstimate +
      dist * (cfg.driverCostPerKm + cfg.fleetDepreciationPerKm) +
      (Number(merged.subcontractorCostAoa) || 0);
    merged.estimatedMarginPercent =
      merged.totalAmount > 0 ? Math.round(((merged.totalAmount - directCost) / merged.totalAmount) * 1000) / 10 : 0;

    await db.saveOrder(merged);

    const diffs = computeFieldDiffs(existing, merged, {
      clientName: 'Cliente',
      clientTaxId: 'NIF Cliente',
      originCity: 'Origem',
      destinationCity: 'Destino',
      distanceKm: 'Distância (km)',
      cargoDescription: 'Descrição da Carga',
      cargoWeightTon: 'Peso (Ton)',
      cargoType: 'Tipo de Carga',
      freightBaseValue: 'Frete Base (Kz)',
      fuelSurcharge: 'Sobretaxa Combustível (Kz)',
      tollEstimate: 'Portagens/Taxas (Kz)',
      secondContainerFeeAoa: '2.º Contentor (Kz)',
      discountPercent: 'Desconto (%)',
      discountAmountAoa: 'Desconto (Kz)',
      totalAmount: 'Valor Total Frete (Kz)',
      driverBonusAoa: 'Prémio Motorista (Kz)',
      subcontractorCostAoa: 'Custo Subcontratado (Kz)',
      status: 'Estado do Pedido',
      manualAdjustmentNotes: 'Notas de Ajuste',
    });

    if (diffs.length > 0) {
      auditLogService.recordChange({
        module: 'COMERCIAL',
        action: 'EDIT',
        entityType: 'TransportOrder',
        entityId: merged.id,
        entityLabel: `Pedido ${merged.trackingCode} — ${merged.clientName}`,
        changes: diffs,
        reason: reason || merged.manualAdjustmentNotes || 'Edição comercial / ajuste de preço de mercado',
        actor,
      });
    }

    return merged;
  }

  /**
   * Gera ordem de "Volta Vazio" a partir de uma viagem existente (reposicionamento de frota sem faturação)
   */
  public async createReturnEmptyOrder(parentOrderId: string): Promise<TransportOrder> {
    const parent = await this.getOrderById(parentOrderId);
    if (!parent) throw new Error('Ordem de origem não encontrada.');

    return this.createOrder({
      clientName: `${parent.clientName} (Retorno Vazio)`,
      clientTaxId: parent.clientTaxId,
      originCity: parent.destinationCity,
      destinationCity: parent.originCity,
      distanceKm: parent.distanceKm,
      cargoDescription: `Retorno em Vazio referente à viagem ${parent.trackingCode}`,
      cargoWeightTon: 0,
      cargoType: 'geral',
      tripMode: 'VAZIO',
      isReturnEmpty: true,
      parentOrderId: parent.id,
      driverBonusAoa: Math.round((parent.driverBonusAoa || 30000) * 0.5),
      expectedConsumptionL100km: 26.5,
    });
  }

  /**
   * Conclui viagem capturando Km Efetivos e Litros Consumidos Efetivos,
   * apurando L/100km real e desvio percentual em relação à meta da rota.
   */
  public async completeOrderWithTelemetry(
    orderId: string,
    kmEfetivos: number,
    litrosConsumidosEfetivos: number
  ): Promise<TransportOrder> {
    const order = await this.getOrderById(orderId);
    if (!order) throw new Error('Pedido não encontrado');

    const safeKm = Math.max(1, kmEfetivos);
    const safeLiters = Math.max(0, litrosConsumidosEfetivos);
    const realL100 = Math.round(((safeLiters / safeKm) * 100) * 10) / 10;
    const expected = order.expectedConsumptionL100km || 35.0;
    const deviationPct = expected > 0 ? Math.round((((realL100 - expected) / expected) * 100) * 10) / 10 : 0;

    order.kmEfetivos = safeKm;
    order.litrosConsumidosEfetivos = safeLiters;
    order.consumoEfetivoL100km = realL100;
    order.consumptionDeviationPercent = deviationPct;

    await db.saveOrder(order);
    return this.updateOrderStatus(orderId, 'entregue');
  }

  public async updateOrderStatus(orderId: string, newStatus: OrderStatus): Promise<TransportOrder> {
    const order = await this.getOrderById(orderId);
    if (!order) throw new Error('Pedido não encontrado');

    order.status = newStatus;
    if (newStatus === 'entregue') {
      order.deliveredAt = new Date().toISOString();

      // Liberta a viatura de volta para 'disponivel' para o Planeamento
      if (order.assignedVehicleId) {
        const vehicles = await db.getVehicles();
        const veh = vehicles.find((v) => v.id === order.assignedVehicleId);
        if (veh) {
          veh.status = 'disponivel';
          veh.activeOrderId = undefined;
          await db.saveVehicle(veh);
        }
      }

      // Liberta o condutor de volta para 'disponivel' para o Planeamento
      if (order.assignedDriverId) {
        const drivers = await db.getDrivers();
        const drv = drivers.find((d) => d.id === order.assignedDriverId);
        if (drv) {
          drv.status = 'disponivel';
          await db.saveDriver(drv);
        }
      }

      // Registo de Correlação Intersetorial: POD & Conclusão de Rota
      try {
        await correlatedDataService.saveRecord({
          originModule: 'app_motorista',
          originTab: 'Comprovativo_Entrega_POD',
          recordType: 'entrega_concluida',
          title: `Entrega Concluída ${order.trackingCode} (${order.destinationCity})`,
          data: {
            orderId: order.id,
            trackingCode: order.trackingCode,
            clientName: order.clientName,
            deliveredAt: order.deliveredAt,
            vehicleId: order.assignedVehicleId,
            driverId: order.assignedDriverId,
            totalAmount: order.totalAmount,
          },
          author: {
            id: order.assignedDriverId || 'motorista-app',
            name: 'Motorista de Bordo',
            role: 'motorista',
            origin_type: 'user',
          },
          crossReference: {
            order_id: order.id,
            tracking_code: order.trackingCode,
            vehicle_id: order.assignedVehicleId,
            driver_id: order.assignedDriverId,
            client_name: order.clientName,
            tags: ['POD_CONCLUIDO', 'ENTREGA', 'PLANEAMENTO_LIBERTO'],
          },
        });
      } catch (err) {
        console.debug('Order delivery correlation notice:', err);
      }
    }

    await db.saveOrder(order);
    return order;
  }

  /**
   * Dispatches an order: assigns an available vehicle and compliant driver,
   * transitioning state from 'pago' to 'em_transito'
   */
  public async dispatchOrder(
    orderId: string,
    vehicleId: string,
    driverId: string
  ): Promise<{ order: TransportOrder; message: string }> {
    const order = await this.getOrderById(orderId);
    if (!order) throw new Error('Pedido não encontrado');

    const vehicles = await db.getVehicles();
    const vehicle = vehicles.find((v) => v.id === vehicleId);
    if (!vehicle) throw new Error('Viatura não encontrada');

    if (vehicle.status !== 'disponivel') {
      throw new Error(`Viatura ${vehicle.plate} não está disponível (estado: ${vehicle.status}).`);
    }

    const drivers = await db.getDrivers();
    const driver = drivers.find((d) => d.id === driverId);
    if (!driver) throw new Error('Motorista não encontrado');

    if (driver.status === 'bloqueado_horas') {
      throw new Error(`Motorista ${driver.name} está bloqueado por limite legal de horas de condução.`);
    }

    // Link vehicle and driver
    order.status = 'em_transito';
    order.assignedVehicleId = vehicleId;
    order.assignedDriverId = driverId;

    vehicle.status = 'em_rota';
    vehicle.activeOrderId = orderId;
    vehicle.currentDriverId = driverId;

    driver.status = 'em_viagem';
    driver.assignedVehicleId = vehicleId;

    await db.saveOrder(order);
    await db.saveVehicle(vehicle);
    await db.saveDriver(driver);

    // Registo de Correlação: Despacho Planeamento -> App Motorista
    try {
      await correlatedDataService.saveRecord({
        originModule: 'planeamento',
        originTab: 'Despacho_&_Rotas',
        recordType: 'despacho_ativo',
        title: `Despacho de Carga ${order.trackingCode} → ${vehicle.plate}`,
        data: {
          orderId: order.id,
          trackingCode: order.trackingCode,
          originCity: order.originCity,
          destinationCity: order.destinationCity,
          vehicleId: vehicle.id,
          vehiclePlate: vehicle.plate,
          driverId: driver.id,
          driverName: driver.name,
          totalAmount: order.totalAmount,
          dispatchedAt: new Date().toISOString(),
        },
        author: {
          id: 'coordenador-despacho',
          name: 'Carlos Bento (Operações)',
          role: 'operacoes',
          origin_type: 'user',
        },
        crossReference: {
          order_id: order.id,
          tracking_code: order.trackingCode,
          vehicle_id: vehicle.id,
          vehicle_plate: vehicle.plate,
          driver_id: driver.id,
          driver_name: driver.name,
          tags: ['DESPACHO', 'PLANEAMENTO', 'APP_MOTORISTA_ATIVO'],
        },
      });
    } catch (err) {
      console.debug('Order dispatch correlation notice:', err);
    }

    return {
      order,
      message: `Carga ${order.trackingCode} despachada com sucesso com viatura ${vehicle.plate} e condutor ${driver.name}.`,
    };
  }
}

export const orderService = new OrderService();
