import React, { useState, useEffect } from 'react';
import {
  Calculator,
  CheckCircle,
  FileSpreadsheet,
  PlusCircle,
  Users,
  Building2,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Route as RouteIcon,
  Container,
  Handshake,
  Trash2,
  Edit2,
  Award,
  ArrowRight,
  ShoppingBag,
  SlidersHorizontal,
  Percent,
  ShieldAlert,
  Save,
} from 'lucide-react';
import { NexxusUser, OrderStatus, RoutePricingEntry, SubcontractorPartner, TransportOrder } from '../../types';
import { billingService, FreightQuoteCalculation, PricingConfig } from '../../services/billingService';
import { orderService } from '../../services/orderService';
import { clientService, ClientCustomer } from '../../services/clientService';
import { routePricingService } from '../../services/routePricingService';
import { subcontractorService } from '../../services/subcontractorService';
import { ClientesManager } from './ClientesManager';
import { CommercialProcurementPanel } from './wms/CommercialProcurementPanel';

interface ComercialStationProps {
  orders: TransportOrder[];
  onRefresh: () => void;
  onNavigateModule: (id: string) => void;
  showToast: (msg: string) => void;
  currentUser?: NexxusUser | null;
}

export const ComercialStation: React.FC<ComercialStationProps> = ({
  orders,
  onRefresh,
  onNavigateModule,
  showToast,
  currentUser,
}) => {
  const [activeTab, setActiveTab] = useState<'simulador' | 'tarifas' | 'rotas' | 'clientes' | 'compras'>('simulador');

  // Tarifa dinâmica sincronizada
  const [pricingConfig, setPricingConfig] = useState<PricingConfig>(() => billingService.getPricingConfig());
  const [routes, setRoutes] = useState<RoutePricingEntry[]>(() => routePricingService.getAll());
  const [subcontractors, setSubcontractors] = useState<SubcontractorPartner[]>(() =>
    subcontractorService.getPartners()
  );
  const [registeredClients, setRegisteredClients] = useState<ClientCustomer[]>(() =>
    clientService.getAll()
  );

  useEffect(() => {
    const unsubBilling = billingService.subscribe(() => {
      setPricingConfig(billingService.getPricingConfig());
    });
    const unsubRoutes = routePricingService.subscribe(() => {
      setRoutes(routePricingService.getAll());
    });
    const unsubSubs = subcontractorService.subscribe(() => {
      setSubcontractors(subcontractorService.getPartners());
    });
    const unsubClients = clientService.subscribe(() => {
      setRegisteredClients(clientService.getAll());
    });
    return () => {
      unsubBilling();
      unsubRoutes();
      unsubSubs();
      unsubClients();
    };
  }, []);

  // Simulator state
  const [distanceKm, setDistanceKm] = useState(580);
  const [cargoWeightTon, setCargoWeightTon] = useState(24.0);
  const [cargoType, setCargoType] = useState<'geral' | 'refrigerada' | 'perigosa' | 'expresso'>('geral');
  const [clientName, setClientName] = useState('Sonangol Distribuição S.A.');
  const [clientTaxId, setClientTaxId] = useState('5417088921');
  const [selectedClientId, setSelectedClientId] = useState<string>('cli-sonangol');
  const [originCity, setOriginCity] = useState('Luanda (Porto de Luanda)');
  const [destinationCity, setDestinationCity] = useState('Huambo (Zona Industrial)');
  const [cargoDescription, setCargoDescription] = useState('Equipamentos e Mercadorias Diversas');
  const [creating, setCreating] = useState(false);
  const [approvingOrderId, setApprovingOrderId] = useState<string | null>(null);
  const [savingRoute, setSavingRoute] = useState(false);

  // Opção A additions in Simulator
  const [selectedRouteId, setSelectedRouteId] = useState<string>('');
  const [routeTariffOverrideAoa, setRouteTariffOverrideAoa] = useState<number | null>(null);
  const [driverBonusAoa, setDriverBonusAoa] = useState<number>(35000);
  const [expectedConsumptionL100km, setExpectedConsumptionL100km] = useState<number>(35.0);
  const [containerMode, setContainerMode] = useState<'UNICO' | 'DUPLO_20_PES'>('UNICO');
  const [secondContainerFeeAoa, setSecondContainerFeeAoa] = useState<number>(1250000);
  const [useSubcontractor, setUseSubcontractor] = useState<boolean>(false);
  const [selectedSubcontractorId, setSelectedSubcontractorId] = useState<string>(
    subcontractors[0]?.id || ''
  );
  const [subcontractorCostAoa, setSubcontractorCostAoa] = useState<number>(1150000);
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [discountAmountAoa, setDiscountAmountAoa] = useState<number>(0);
  const [manualAdjustmentNotes, setManualAdjustmentNotes] = useState<string>('');

  // Matriz Global de Tarifas Editável
  const [pricingDraft, setPricingDraft] = useState<PricingConfig>(() => billingService.getPricingConfig());
  const [pricingReason, setPricingReason] = useState<string>('');
  const [savingPricing, setSavingPricing] = useState<boolean>(false);

  // Modal de Edição de Pedido Registado
  const [editingOrder, setEditingOrder] = useState<TransportOrder | null>(null);
  const [orderEditForm, setOrderEditForm] = useState({
    clientName: '',
    clientTaxId: '',
    originCity: '',
    destinationCity: '',
    distanceKm: 0,
    cargoDescription: '',
    cargoWeightTon: 0,
    cargoType: 'geral' as 'geral' | 'refrigerada' | 'perigosa' | 'expresso',
    freightBaseValue: 0,
    fuelSurcharge: 0,
    tollEstimate: 0,
    secondContainerFeeAoa: 0,
    discountPercent: 0,
    discountAmountAoa: 0,
    driverBonusAoa: 0,
    subcontractorCostAoa: 0,
    status: 'proforma_emitida' as OrderStatus,
    reason: '',
  });
  const [savingOrderEdit, setSavingOrderEdit] = useState(false);

  // Route Pricing Manager Form state
  const [showRouteModal, setShowRouteModal] = useState(false);
  const [editingRoute, setEditingRoute] = useState<RoutePricingEntry | null>(null);
  const [routeReason, setRouteReason] = useState('');
  const [routeForm, setRouteForm] = useState({
    routeCode: '',
    clientTaxId: '5417088921',
    clientName: 'Sonangol Distribuição S.A.',
    originCity: 'Porto de Luanda',
    destinationCity: 'Lobito (Benguela)',
    distanceKm: 510,
    cargoType: 'geral' as 'geral' | 'refrigerada' | 'perigosa' | 'expresso',
    cargoDescription: 'Carga Geral Paletizada',
    defaultFreightAoa: 1750000,
    internalDriverBonusAoa: 45000,
    supportsSecondContainer20ft: true,
    secondContainerSurchargeAoa: 1400000,
    expectedConsumptionL100km: 35.0,
    notes: '',
  });

  const clientMatchingRoutes = routes.filter(
    (r) => r.isActive && (!clientTaxId || r.clientTaxId === clientTaxId.trim())
  );

  const handleSelectRegisteredClient = (clientId: string) => {
    setSelectedClientId(clientId);
    setSelectedRouteId('');
    setRouteTariffOverrideAoa(null);
    if (clientId === 'custom') {
      return;
    }
    const found = registeredClients.find((c) => c.id === clientId);
    if (found) {
      setClientName(found.name);
      setClientTaxId(found.taxId);
      showToast(`Cliente "${found.name}" selecionado para cotação.`);
    }
  };

  const applyRouteToSimulator = (route: RoutePricingEntry) => {
    setSelectedRouteId(route.id);
    setClientName(route.clientName);
    setClientTaxId(route.clientTaxId);
    const matchingClient = registeredClients.find((c) => c.taxId === route.clientTaxId);
    if (matchingClient) setSelectedClientId(matchingClient.id);
    setOriginCity(route.originCity);
    setDestinationCity(route.destinationCity);
    setDistanceKm(route.distanceKm);
    setCargoType(route.cargoType);
    setCargoDescription(route.cargoDescription);
    setRouteTariffOverrideAoa(route.defaultFreightAoa);
    setDriverBonusAoa(route.internalDriverBonusAoa);
    setExpectedConsumptionL100km(route.expectedConsumptionL100km);
    if (route.supportsSecondContainer20ft) {
      setSecondContainerFeeAoa(route.secondContainerSurchargeAoa || Math.round(route.defaultFreightAoa * 0.78));
    } else {
      setContainerMode('UNICO');
    }
    setActiveTab('simulador');
    showToast(`Rota contratual ${route.routeCode} aplicada à cotação.`);
  };

  const handleSelectClientForQuoteFromManager = (client: ClientCustomer) => {
    setClientName(client.name);
    setClientTaxId(client.taxId);
    setSelectedClientId(client.id);
    setSelectedRouteId('');
    setRouteTariffOverrideAoa(null);
    setActiveTab('simulador');
    showToast(`Cliente "${client.name}" selecionado. Preencha ou escolha uma rota pré-cadastrada.`);
  };

  // Dynamic live quote calculation
  const quote: FreightQuoteCalculation = billingService.calculateFreight(
    distanceKm,
    cargoWeightTon,
    cargoType
  );

  const baseProposedAoa = routeTariffOverrideAoa && routeTariffOverrideAoa > 0 ? routeTariffOverrideAoa : quote.subtotal;
  const secondFeeActive = containerMode === 'DUPLO_20_PES' ? secondContainerFeeAoa : 0;
  const grossProposedBeforeDiscount = baseProposedAoa + secondFeeActive;
  const effectiveDiscountAoa = discountAmountAoa > 0
    ? Math.min(grossProposedBeforeDiscount, Math.round(discountAmountAoa))
    : Math.round(grossProposedBeforeDiscount * (Math.max(0, Math.min(100, discountPercent)) / 100));
  const effectiveTotalProposed = Math.max(0, grossProposedBeforeDiscount - effectiveDiscountAoa);
  const operationalCostBenchmark = useSubcontractor ? subcontractorCostAoa : distanceKm * (pricingConfig.driverCostPerKm + pricingConfig.fleetDepreciationPerKm + pricingConfig.tollRatePerKm + 0.35 * pricingConfig.fuelPricePerLiter);

  const handleSavePricingMatrix = (e: React.FormEvent) => {
    e.preventDefault();
    if (savingPricing) return;
    setSavingPricing(true);
    try {
      const actorLabel = currentUser ? `${currentUser.name} (${currentUser.roleTitle})` : 'Direção Comercial';
      const result = billingService.updatePricingConfig(
        {
          baseRatePerKm: Number(pricingDraft.baseRatePerKm),
          weightSurchargePerTonAbove10: Number(pricingDraft.weightSurchargePerTonAbove10),
          fuelSurchargeRate: Number(pricingDraft.fuelSurchargeRate),
          fuelPricePerLiter: Number(pricingDraft.fuelPricePerLiter),
          tollRatePerKm: Number(pricingDraft.tollRatePerKm),
          driverCostPerKm: Number(pricingDraft.driverCostPerKm),
          fleetDepreciationPerKm: Number(pricingDraft.fleetDepreciationPerKm),
          targetMarginPercent: Number(pricingDraft.targetMarginPercent),
          cargoMultipliers: {
            geral: Number(pricingDraft.cargoMultipliers.geral),
            refrigerada: Number(pricingDraft.cargoMultipliers.refrigerada),
            perigosa: Number(pricingDraft.cargoMultipliers.perigosa),
            expresso: Number(pricingDraft.cargoMultipliers.expresso),
          },
        },
        actorLabel,
        pricingReason.trim() || 'Ajuste de mercado na matriz global de tarifas',
        currentUser
      );
      setPricingConfig(result.updated);
      setPricingDraft(result.updated);
      setPricingReason('');
      showToast(
        result.changes.length > 0
          ? `Matriz de tarifas atualizada (${result.changes.length} alterações gravadas na Auditoria)!`
          : 'Nenhuma alteração detetada nos valores da matriz.'
      );
    } catch (err: any) {
      showToast(`Erro ao atualizar matriz tarifária: ${err?.message || 'falha inesperada'}`);
    } finally {
      setSavingPricing(false);
    }
  };

  const handleOpenEditOrder = (ord: TransportOrder) => {
    setEditingOrder(ord);
    setOrderEditForm({
      clientName: ord.clientName,
      clientTaxId: ord.clientTaxId,
      originCity: ord.originCity,
      destinationCity: ord.destinationCity,
      distanceKm: ord.distanceKm,
      cargoDescription: ord.cargoDescription,
      cargoWeightTon: ord.cargoWeightTon,
      cargoType: ord.cargoType,
      freightBaseValue: ord.freightBaseValue,
      fuelSurcharge: ord.fuelSurcharge,
      tollEstimate: ord.tollEstimate,
      secondContainerFeeAoa: ord.secondContainerFeeAoa || 0,
      discountPercent: ord.discountPercent || 0,
      discountAmountAoa: ord.discountAmountAoa || 0,
      driverBonusAoa: ord.driverBonusAoa || 0,
      subcontractorCostAoa: ord.subcontractorCostAoa || 0,
      status: ord.status,
      reason: '',
    });
  };

  const handleSaveOrderEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder || savingOrderEdit) return;
    if (!orderEditForm.reason.trim()) {
      showToast('Indique o motivo/justificação da alteração comercial para o registo de auditoria.');
      return;
    }
    setSavingOrderEdit(true);
    try {
      await orderService.updateOrder(
        editingOrder.id,
        {
          clientName: orderEditForm.clientName.trim(),
          clientTaxId: orderEditForm.clientTaxId.trim(),
          originCity: orderEditForm.originCity.trim(),
          destinationCity: orderEditForm.destinationCity.trim(),
          distanceKm: Number(orderEditForm.distanceKm) || 1,
          cargoDescription: orderEditForm.cargoDescription.trim(),
          cargoWeightTon: Number(orderEditForm.cargoWeightTon) || 1,
          cargoType: orderEditForm.cargoType,
          freightBaseValue: Math.max(0, Number(orderEditForm.freightBaseValue) || 0),
          fuelSurcharge: Math.max(0, Number(orderEditForm.fuelSurcharge) || 0),
          tollEstimate: Math.max(0, Number(orderEditForm.tollEstimate) || 0),
          secondContainerFeeAoa: Math.max(0, Number(orderEditForm.secondContainerFeeAoa) || 0),
          discountPercent: Math.max(0, Math.min(100, Number(orderEditForm.discountPercent) || 0)),
          discountAmountAoa: Math.max(0, Number(orderEditForm.discountAmountAoa) || 0),
          driverBonusAoa: Math.max(0, Number(orderEditForm.driverBonusAoa) || 0),
          subcontractorCostAoa: Math.max(0, Number(orderEditForm.subcontractorCostAoa) || 0),
          status: orderEditForm.status,
          manualAdjustmentNotes: orderEditForm.reason.trim(),
        },
        orderEditForm.reason.trim(),
        currentUser
      );
      setEditingOrder(null);
      onRefresh();
      showToast(`Pedido ${editingOrder.trackingCode} atualizado e registado na Auditoria Executiva!`);
    } catch (err: any) {
      showToast(`Erro ao editar pedido: ${err?.message || 'falha inesperada'}`);
    } finally {
      setSavingOrderEdit(false);
    }
  };

  const handleCreateOrder = async () => {
    if (creating) return;
    if (!clientName.trim() || !clientTaxId.trim()) {
      showToast('Indique o nome e o NIF do cliente antes de gerar a cotação.');
      return;
    }
    if (!originCity.trim() || !destinationCity.trim()) {
      showToast('Indique a cidade de origem e o destino do transporte.');
      return;
    }
    if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
      showToast('A distância (km) deve ser superior a zero.');
      return;
    }
    if (!Number.isFinite(cargoWeightTon) || cargoWeightTon <= 0) {
      showToast('O peso da carga (ton) deve ser superior a zero.');
      return;
    }
    if (
      secondContainerFeeAoa < 0 ||
      driverBonusAoa < 0 ||
      expectedConsumptionL100km <= 0 ||
      (useSubcontractor && subcontractorCostAoa < 0)
    ) {
      showToast('Verifique os valores numéricos: não são permitidos valores negativos ou meta de consumo nula.');
      return;
    }
    if (useSubcontractor && !selectedSubcontractorId) {
      showToast('Seleccione um parceiro subcontratado válido.');
      return;
    }
    setCreating(true);
    try {
      const subPartner = useSubcontractor
        ? subcontractors.find((s) => s.id === selectedSubcontractorId)
        : undefined;

      await orderService.createOrder({
        clientName: clientName.trim(),
        clientTaxId: clientTaxId.trim(),
        originCity: originCity.trim(),
        destinationCity: destinationCity.trim(),
        distanceKm,
        cargoDescription: cargoDescription.trim() || 'Mercadoria Geral',
        cargoWeightTon,
        cargoType,
        routeId: selectedRouteId || undefined,
        tripMode: useSubcontractor ? 'PRESTADOR' : 'CARGA',
        containerMode,
        secondContainerFeeAoa: containerMode === 'DUPLO_20_PES' ? secondContainerFeeAoa : 0,
        driverBonusAoa: useSubcontractor ? 0 : driverBonusAoa,
        expectedConsumptionL100km,
        overrideTotalAmountAoa: routeTariffOverrideAoa || undefined,
        discountPercent: discountPercent > 0 ? discountPercent : undefined,
        discountAmountAoa: effectiveDiscountAoa > 0 ? effectiveDiscountAoa : undefined,
        manualAdjustmentNotes: manualAdjustmentNotes.trim() || undefined,
        subcontractorId: subPartner?.id,
        subcontractorName: subPartner?.name,
        subcontractorCostAoa: subPartner ? subcontractorCostAoa : undefined,
      });
      setDiscountPercent(0);
      setDiscountAmountAoa(0);
      setManualAdjustmentNotes('');
      onRefresh();
      showToast(
        subPartner
          ? `Cotação com Subcontratado (${subPartner.name}) criada! Controlo Back-to-Back registado na Tesouraria.`
          : `Cotação criada com sucesso! Pro-forma emitida automaticamente no módulo Proforma.`
      );
    } catch (err: any) {
      showToast(`Erro ao gerar cotação: ${err.message}`);
    } finally {
      setCreating(false);
    }
  };

  const handleApproveOrder = async (orderId: string) => {
    if (approvingOrderId) return;
    setApprovingOrderId(orderId);
    try {
      await orderService.updateOrderStatus(orderId, 'pago');
      onRefresh();
      showToast(`Pedido ${orderId} aprovado comercialmente e transferido para a fila de Planeamento!`);
    } catch (err: any) {
      showToast(`Erro ao aprovar pedido: ${err.message}`);
    } finally {
      setApprovingOrderId(null);
    }
  };

  const handleOpenNewRoute = () => {
    setEditingRoute(null);
    setRouteForm({
      routeCode: routePricingService.suggestNextCode(),
      clientTaxId: registeredClients[0]?.taxId || clientTaxId,
      clientName: registeredClients[0]?.name || clientName,
      originCity: 'Porto de Luanda',
      destinationCity: '',
      distanceKm: 450,
      cargoType: 'geral',
      cargoDescription: 'Mercadoria Paletizada',
      defaultFreightAoa: 1500000,
      internalDriverBonusAoa: 40000,
      supportsSecondContainer20ft: true,
      secondContainerSurchargeAoa: 1150000,
      expectedConsumptionL100km: 35.0,
      notes: '',
    });
    setShowRouteModal(true);
  };

  const handleEditRoute = (r: RoutePricingEntry) => {
    setEditingRoute(r);
    setRouteForm({
      routeCode: r.routeCode,
      clientTaxId: r.clientTaxId,
      clientName: r.clientName,
      originCity: r.originCity,
      destinationCity: r.destinationCity,
      distanceKm: r.distanceKm,
      cargoType: r.cargoType,
      cargoDescription: r.cargoDescription,
      defaultFreightAoa: r.defaultFreightAoa,
      internalDriverBonusAoa: r.internalDriverBonusAoa,
      supportsSecondContainer20ft: r.supportsSecondContainer20ft,
      secondContainerSurchargeAoa: r.secondContainerSurchargeAoa,
      expectedConsumptionL100km: r.expectedConsumptionL100km,
      notes: r.notes || '',
    });
    setShowRouteModal(true);
  };

  const handleSaveRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingRoute) return;
    if (!routeForm.routeCode.trim() || !routeForm.originCity.trim() || !routeForm.destinationCity.trim()) {
      showToast('Indique o código, a origem e o destino da rota.');
      return;
    }
    const dist = Number(routeForm.distanceKm);
    const freight = Number(routeForm.defaultFreightAoa);
    const bonus = Number(routeForm.internalDriverBonusAoa);
    const cons = Number(routeForm.expectedConsumptionL100km);
    const surcharge = Number(routeForm.secondContainerSurchargeAoa);
    if (!Number.isFinite(dist) || dist <= 0) {
      showToast('A distância da rota deve ser superior a zero km.');
      return;
    }
    if (!Number.isFinite(freight) || freight < 0 || !Number.isFinite(bonus) || bonus < 0 || !Number.isFinite(surcharge) || surcharge < 0) {
      showToast('Tarifas e prémios da rota não podem ser negativos.');
      return;
    }
    if (!Number.isFinite(cons) || cons <= 0) {
      showToast('A meta de consumo (L/100km) deve ser superior a zero.');
      return;
    }
    setSavingRoute(true);
    try {
      await routePricingService.saveRoute(
        {
          id: editingRoute?.id,
          routeCode: routeForm.routeCode.trim(),
          clientTaxId: routeForm.clientTaxId,
          clientName: routeForm.clientName,
          originCity: routeForm.originCity.trim(),
          destinationCity: routeForm.destinationCity.trim(),
          distanceKm: dist,
          cargoType: routeForm.cargoType,
          cargoDescription: routeForm.cargoDescription,
          defaultFreightAoa: freight,
          internalDriverBonusAoa: bonus,
          supportsSecondContainer20ft: routeForm.supportsSecondContainer20ft,
          secondContainerSurchargeAoa: surcharge,
          expectedConsumptionL100km: cons,
          isActive: true,
          notes: routeForm.notes,
        },
        routeReason.trim() || undefined,
        currentUser
      );
      setShowRouteModal(false);
      setEditingRoute(null);
      setRouteReason('');
      showToast(`Rota contratual ${routeForm.routeCode} guardada e auditada na Tabela de Fretes.`);
    } catch (err: any) {
      showToast(`Erro ao guardar rota: ${err?.message || 'falha inesperada'}`);
    } finally {
      setSavingRoute(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Station Header */}
      <div className="rounded-xl border border-[#26333F] bg-[#131C24] p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#26333F] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#5B8FBF]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#5B8FBF]">
                Módulo 02 · Cluster Comercial
              </span>
            </div>
            <h2 className="text-lg font-bold text-white mt-1">
              Comercial — Cotações, Tabela de Fretes &amp; Gestão de Clientes
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Rotas pré-cadastradas por cliente, 2.º contentor 20&apos;, subcontratação Back-to-Back e cadastro centralizado.
            </p>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('simulador')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-sans font-bold text-xs transition cursor-pointer ${
              activeTab === 'simulador'
                ? 'bg-[#5B8FBF] text-white shadow-lg shadow-blue-900/30'
                : 'bg-[#182430] text-slate-400 hover:text-white hover:bg-[#26333F] border border-[#26333F]'
            }`}
          >
            <Calculator className="h-4 w-4" />
            <span>Simulador &amp; Esteira de Cotações</span>
            <span className="px-1.5 py-0.2 rounded bg-black/30 font-mono text-[10px]">
              {orders.length}
            </span>
          </button>

          <button
            onClick={() => {
              setPricingDraft(billingService.getPricingConfig());
              setActiveTab('tarifas');
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-sans font-bold text-xs transition cursor-pointer ${
              activeTab === 'tarifas'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-900/30'
                : 'bg-[#182430] text-amber-300 hover:text-white hover:bg-[#26333F] border border-amber-500/35'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Matriz de Tarifas &amp; Mercado</span>
          </button>

          <button
            onClick={() => setActiveTab('rotas')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-sans font-bold text-xs transition cursor-pointer ${
              activeTab === 'rotas'
                ? 'bg-[#5B8FBF] text-white shadow-lg shadow-blue-900/30'
                : 'bg-[#182430] text-slate-400 hover:text-white hover:bg-[#26333F] border border-[#26333F]'
            }`}
          >
            <RouteIcon className="h-4 w-4" />
            <span>Tabela de Fretes &amp; Rotas</span>
            <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px]">
              {routes.length} Rotas
            </span>
          </button>

          <button
            onClick={() => setActiveTab('clientes')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-sans font-bold text-xs transition cursor-pointer ${
              activeTab === 'clientes'
                ? 'bg-[#5B8FBF] text-white shadow-lg shadow-blue-900/30'
                : 'bg-[#182430] text-slate-400 hover:text-white hover:bg-[#26333F] border border-[#26333F]'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Registo &amp; Gestão de Clientes</span>
            <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px]">
              {registeredClients.length} Clientes
            </span>
          </button>

          <button
            onClick={() => setActiveTab('compras')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-sans font-bold text-xs transition cursor-pointer ${
              activeTab === 'compras'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-900/30'
                : 'bg-[#182430] text-emerald-300 hover:text-white hover:bg-[#26333F] border border-emerald-500/35'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Compras &amp; Requisições (Todos Dept.)</span>
          </button>
        </div>

        {/* TAB 1: SIMULADOR & COTAÇÕES */}
        {activeTab === 'simulador' && (
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Inputs Section */}
            <div className="lg:col-span-7 space-y-4 font-sans text-xs">
              <div className="flex items-center justify-between border-b border-[#26333F] pb-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-[#5B8FBF]" />
                  Simulador de Custeio &amp; Contratação de Frete
                </h3>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('rotas')}
                    className="text-xs text-amber-400 hover:underline flex items-center gap-1 cursor-pointer font-sans"
                  >
                    <RouteIcon className="h-3.5 w-3.5" />
                    <span>Tabela de Rotas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('clientes')}
                    className="text-xs text-[#5B8FBF] hover:underline flex items-center gap-1 cursor-pointer font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Gerir Clientes</span>
                  </button>
                </div>
              </div>

              {/* Selector de Cliente Registado + Rota Pré-Cadastrada */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300 font-bold flex items-center gap-1.5 text-xs">
                      <Building2 className="h-4 w-4 text-[#5B8FBF]" />
                      <span>Cliente Registado</span>
                    </label>
                    <span className="text-[10px] text-emerald-400 font-mono">NIF AGT</span>
                  </div>

                  <select
                    value={selectedClientId}
                    onChange={(e) => handleSelectRegisteredClient(e.target.value)}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                  >
                    {registeredClients.map((c) => (
                      <option key={c.id} value={c.id}>
                        [{c.code}] {c.name} — NIF: {c.taxId}
                      </option>
                    ))}
                    <option value="custom">-- Outro Cliente (Manual) --</option>
                  </select>
                </div>

                <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300 font-bold flex items-center gap-1.5 text-xs">
                      <RouteIcon className="h-4 w-4 text-amber-400" />
                      <span>Rota Contratual Pré-Cadastrada</span>
                    </label>
                    {routeTariffOverrideAoa && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRouteId('');
                          setRouteTariffOverrideAoa(null);
                        }}
                        className="text-[10px] text-sky-400 hover:underline cursor-pointer"
                      >
                        Usar Matriz Km
                      </button>
                    )}
                  </div>

                  <select
                    value={selectedRouteId}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) {
                        setSelectedRouteId('');
                        setRouteTariffOverrideAoa(null);
                        return;
                      }
                      const found = routes.find((r) => r.id === val);
                      if (found) applyRouteToSimulator(found);
                    }}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-amber-400 focus:outline-none"
                  >
                    <option value="">-- Sem Rota Fixa (Cálculo Dinâmico por Km) --</option>
                    {clientMatchingRoutes.length > 0 && (
                      <optgroup label="Rotas deste Cliente">
                        {clientMatchingRoutes.map((r) => (
                          <option key={r.id} value={r.id}>
                            [{r.routeCode}] {r.originCity} → {r.destinationCity} ({Math.round(r.defaultFreightAoa).toLocaleString('pt-AO')} Kz)
                          </option>
                        ))}
                      </optgroup>
                    )}
                    <optgroup label="Todas as Rotas Homologadas">
                      {routes
                        .filter((r) => r.isActive && !clientMatchingRoutes.some((m) => m.id === r.id))
                        .map((r) => (
                          <option key={r.id} value={r.id}>
                            [{r.routeCode}] {r.clientName.split(' ')[0]} · {r.originCity} → {r.destinationCity}
                          </option>
                        ))}
                    </optgroup>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Nome / Razão Social do Cliente</label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">NIF / NIPC Angolano</label>
                  <input
                    type="text"
                    value={clientTaxId}
                    onChange={(e) => setClientTaxId(e.target.value)}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Origem</label>
                  <input
                    type="text"
                    value={originCity}
                    onChange={(e) => setOriginCity(e.target.value)}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white focus:border-[#5B8FBF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Destino</label>
                  <input
                    type="text"
                    value={destinationCity}
                    onChange={(e) => setDestinationCity(e.target.value)}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white focus:border-[#5B8FBF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Distância (km)</label>
                  <input
                    type="number"
                    min={1}
                    value={distanceKm}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setDistanceKm(Number.isFinite(val) ? Math.max(1, val) : 1);
                    }}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Peso Carga (Ton)</label>
                  <input
                    type="number"
                    min={0.5}
                    step="0.5"
                    value={cargoWeightTon}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setCargoWeightTon(Number.isFinite(val) ? Math.max(0.5, val) : 0.5);
                    }}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-400 block">Tipo de Carga</label>
                    <span className="text-[10px] text-amber-400 font-mono">
                      {pricingConfig.baseRatePerKm.toLocaleString('pt-AO')} Kz/km
                    </span>
                  </div>
                  <select
                    value={cargoType}
                    onChange={(e) => setCargoType(e.target.value as any)}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono focus:border-[#5B8FBF] focus:outline-none"
                  >
                    <option value="geral">Geral ({pricingConfig.cargoMultipliers.geral}x)</option>
                    <option value="refrigerada">Refrigerada ({pricingConfig.cargoMultipliers.refrigerada}x)</option>
                    <option value="perigosa">Perigosa ADR ({pricingConfig.cargoMultipliers.perigosa}x)</option>
                    <option value="expresso">Expresso ({pricingConfig.cargoMultipliers.expresso}x)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Descrição das Mercadorias</label>
                <input
                  type="text"
                  value={cargoDescription}
                  onChange={(e) => setCargoDescription(e.target.value)}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white focus:border-[#5B8FBF] focus:outline-none"
                />
              </div>

              {/* Opções Operacionais: 2.º Contentor 20' + Prémio Motorista + Subcontratação Back-to-Back */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200 flex items-center gap-1.5">
                      <Container className="h-4 w-4 text-sky-400" />
                      Contentorização (20&apos; / 40&apos;)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setContainerMode(containerMode === 'UNICO' ? 'DUPLO_20_PES' : 'UNICO')
                      }
                      className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer border transition ${
                        containerMode === 'DUPLO_20_PES'
                          ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                          : 'bg-[#0B1119] text-slate-400 border-[#26333F]'
                      }`}
                    >
                      {containerMode === 'DUPLO_20_PES' ? '2x Contentor 20\'' : '1x Contentor'}
                    </button>
                  </div>

                  {containerMode === 'DUPLO_20_PES' ? (
                    <div>
                      <label className="text-[10.5px] text-sky-300 block mb-1">
                        Adicional do 2.º Contentor de 20&apos; (Kz)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="50000"
                        value={secondContainerFeeAoa}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setSecondContainerFeeAoa(Number.isFinite(val) ? Math.max(0, val) : 0);
                        }}
                        className="w-full rounded border border-sky-500/40 bg-[#0B1119] px-2.5 py-1.5 text-sky-300 font-mono font-bold focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-1">
                          Prémio Motorista (Kz)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="5000"
                          value={driverBonusAoa}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setDriverBonusAoa(Number.isFinite(val) ? Math.max(0, val) : 0);
                          }}
                          className="w-full rounded border border-[#26333F] bg-[#0B1119] px-2 py-1 text-emerald-300 font-mono focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-1">
                          Meta Consumo (L/100)
                        </label>
                        <input
                          type="number"
                          min={10}
                          step="0.5"
                          value={expectedConsumptionL100km}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setExpectedConsumptionL100km(Number.isFinite(val) ? Math.max(10, val) : 10);
                          }}
                          className="w-full rounded border border-[#26333F] bg-[#0B1119] px-2 py-1 text-amber-300 font-mono focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200 flex items-center gap-1.5">
                      <Handshake className="h-4 w-4 text-purple-400" />
                      Subcontratado (Back-to-Back)
                    </span>
                    <button
                      type="button"
                      onClick={() => setUseSubcontractor(!useSubcontractor)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer border transition ${
                        useSubcontractor
                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                          : 'bg-[#0B1119] text-slate-400 border-[#26333F]'
                      }`}
                    >
                      {useSubcontractor ? 'Ativado (Terceiro)' : 'Frota Própria'}
                    </button>
                  </div>

                  {useSubcontractor ? (
                    <div className="space-y-1.5">
                      <select
                        value={selectedSubcontractorId}
                        onChange={(e) => setSelectedSubcontractorId(e.target.value)}
                        className="w-full rounded border border-purple-500/40 bg-[#0B1119] px-2 py-1 text-white font-mono text-[11px] focus:outline-none"
                      >
                        {subcontractors.map((s) => (
                          <option key={s.id} value={s.id}>
                            [{s.code}] {s.name}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 whitespace-nowrap">
                          Custo Acordado (Kz):
                        </span>
                        <input
                          type="number"
                          min={0}
                          step="50000"
                          value={subcontractorCostAoa}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setSubcontractorCostAoa(Number.isFinite(val) ? Math.max(0, val) : 0);
                          }}
                          className="w-full rounded border border-[#26333F] bg-[#0B1119] px-2 py-1 text-purple-300 font-mono font-bold focus:outline-none"
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="text-[10.5px] text-slate-400 leading-relaxed">
                      Execução direta por frota própria NEXXUS. Ative para contratar prestador externo com bloqueio Back-to-Back.
                    </p>
                  )}
                </div>
              </div>
              {/* Ajuste Comercial de Mercado: Tarifa Negociada & Descontos */}
              <div className="rounded-lg border border-amber-500/30 bg-[#182430] p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Percent className="h-4 w-4 text-amber-400" />
                    Negociação Comercial &amp; Descontos de Mercado
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Auditado automaticamente</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      Preço Negociado Manual (Kz)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="25000"
                      placeholder={`Auto: ${Math.round(quote.subtotal).toLocaleString('pt-AO')}`}
                      value={routeTariffOverrideAoa ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (!raw) {
                          setRouteTariffOverrideAoa(null);
                        } else {
                          const v = Number(raw);
                          setRouteTariffOverrideAoa(Number.isFinite(v) && v > 0 ? v : null);
                        }
                      }}
                      className="w-full rounded border border-[#26333F] bg-[#0B1119] px-2.5 py-1.5 text-amber-300 font-mono font-bold focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      Desconto Comercial (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      step="0.5"
                      value={discountPercent}
                      onChange={(e) => {
                        const pct = Math.max(0, Math.min(60, Number(e.target.value) || 0));
                        setDiscountPercent(pct);
                        setDiscountAmountAoa(Math.round(grossProposedBeforeDiscount * (pct / 100)));
                      }}
                      className="w-full rounded border border-[#26333F] bg-[#0B1119] px-2.5 py-1.5 text-rose-300 font-mono font-bold focus:border-rose-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      Desconto Direto (Kz)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="10000"
                      value={discountAmountAoa}
                      onChange={(e) => {
                        const amt = Math.max(0, Number(e.target.value) || 0);
                        setDiscountAmountAoa(amt);
                        setDiscountPercent(
                          grossProposedBeforeDiscount > 0
                            ? Math.round((amt / grossProposedBeforeDiscount) * 1000) / 10
                            : 0
                        );
                      }}
                      className="w-full rounded border border-[#26333F] bg-[#0B1119] px-2.5 py-1.5 text-rose-300 font-mono font-bold focus:border-rose-400 focus:outline-none"
                    />
                  </div>
                </div>
                {(effectiveDiscountAoa > 0 || routeTariffOverrideAoa) && (
                  <input
                    type="text"
                    value={manualAdjustmentNotes}
                    onChange={(e) => setManualAdjustmentNotes(e.target.value)}
                    placeholder="Justificação comercial do desconto / preço negociado (registado na auditoria)..."
                    className="w-full rounded border border-amber-500/30 bg-[#0B1119] px-2.5 py-1.5 text-slate-200 text-[11px] focus:border-amber-400 focus:outline-none"
                  />
                )}
              </div>
            </div>

            {/* Pricing Calculation Breakdown */}
            <div className="lg:col-span-5 rounded-lg border border-[#26333F] bg-[#182430] p-4 flex flex-col justify-between">
              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center border-b border-[#26333F] pb-2">
                  <span className="font-bold text-white font-sans text-sm">Cotação Estimada</span>
                  <span className="rounded bg-[#5B8FBF]/20 text-[#5B8FBF] px-2 py-0.5 text-[10px] font-bold">
                    {routeTariffOverrideAoa ? 'Tarifa Negociada' : `${quote.cargoTypeMultiplier}x Matriz`}
                  </span>
                </div>

                {routeTariffOverrideAoa ? (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tarifa Negociada / Contratual:</span>
                    <strong className="text-amber-300">
                      {Math.round(routeTariffOverrideAoa).toLocaleString('pt-AO')} Kz
                    </strong>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-400">
                        Frete Base ({distanceKm} km × {Math.round(quote.baseRatePerKm).toLocaleString('pt-AO')} Kz/km):
                      </span>
                      <strong className="text-white">
                        {Math.round(quote.freightBaseValue).toLocaleString('pt-AO')} Kz
                      </strong>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-400">Sobretaxa Combustível (Diesel Index):</span>
                      <strong className="text-white">
                        {Math.round(quote.fuelSurcharge).toLocaleString('pt-AO')} Kz
                      </strong>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-400">Estimativa Portagens / Taxas:</span>
                      <strong className="text-white">
                        {Math.round(quote.tollEstimate).toLocaleString('pt-AO')} Kz
                      </strong>
                    </div>
                  </>
                )}

                {containerMode === 'DUPLO_20_PES' && (
                  <div className="flex justify-between text-sky-300">
                    <span>Adicional 2.º Contentor de 20&apos;:</span>
                    <strong>+{Math.round(secondContainerFeeAoa).toLocaleString('pt-AO')} Kz</strong>
                  </div>
                )}

                {effectiveDiscountAoa > 0 && (
                  <div className="flex justify-between text-rose-400">
                    <span>Desconto Comercial ({discountPercent}%):</span>
                    <strong>-{Math.round(effectiveDiscountAoa).toLocaleString('pt-AO')} Kz</strong>
                  </div>
                )}

                <div className="border-t border-[#26333F] pt-2 flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-200">Total Proposto:</span>
                  <strong className="text-lg font-bold text-[#5B8FBF] tabular-nums">
                    {Math.round(effectiveTotalProposed).toLocaleString('pt-AO')} Kz
                  </strong>
                </div>

                <div className="rounded bg-[#0B1119] p-3 border border-[#26333F] space-y-1.5 text-[11px]">
                  <div className="flex justify-between items-center text-slate-400 font-mono text-[10px] pb-1 border-b border-[#1E2633]">
                    <span>
                      {useSubcontractor ? 'Modelo Back-to-Back (Prestador):' : 'Benchmark Operacional Real:'}
                    </span>
                    <span className="text-amber-400 font-bold">
                      {useSubcontractor ? 'Bloqueado até Liquidação' : '622 Kz / Km'}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">
                      {useSubcontractor
                        ? 'Custo Bruto Subcontratado:'
                        : `Custo de Caixa (${distanceKm} km × 622):`}
                    </span>
                    <span className="text-slate-200 font-bold">
                      {Math.round(operationalCostBenchmark).toLocaleString('pt-AO')} Kz
                    </span>
                  </div>

                  {!useSubcontractor && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Prémio Interno Motorista:</span>
                      <span className="text-emerald-400 font-mono">
                        {Math.round(driverBonusAoa).toLocaleString('pt-AO')} Kz
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="text-slate-400">Previsão Retenção 6,5% na Fonte:</span>
                    <span className="text-amber-400 font-mono">
                      -{Math.round(effectiveTotalProposed * 0.065).toLocaleString('pt-AO')} Kz
                    </span>
                  </div>

                  <div className="flex justify-between pt-1 border-t border-[#1E2633]">
                    <span className="text-slate-300 font-semibold">Margem Operacional Bruta:</span>
                    <span
                      className={`font-bold font-mono ${
                        effectiveTotalProposed < operationalCostBenchmark
                          ? 'text-rose-400'
                          : effectiveTotalProposed - operationalCostBenchmark <
                            effectiveTotalProposed * 0.15
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {Math.round(effectiveTotalProposed - operationalCostBenchmark).toLocaleString('pt-AO')} Kz (
                      {Math.round(
                        ((effectiveTotalProposed - operationalCostBenchmark) /
                          (effectiveTotalProposed || 1)) *
                          100
                      )}
                      %)
                    </span>
                  </div>

                  {/* Alerta Visual de Viabilidade */}
                  <div className="pt-1.5">
                    {effectiveTotalProposed < operationalCostBenchmark ? (
                      <div className="p-1.5 rounded bg-rose-950/60 border border-rose-500/50 text-rose-300 text-[10px] flex items-center gap-1 font-sans">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                        <span>
                          <strong>Prejuízo Operacional:</strong> Cotação abaixo do custo previsto. Ajuste a tarifa.
                        </span>
                      </div>
                    ) : effectiveTotalProposed - operationalCostBenchmark <
                      effectiveTotalProposed * 0.15 ? (
                      <div className="p-1.5 rounded bg-amber-950/60 border border-amber-500/50 text-amber-300 text-[10px] flex items-center gap-1 font-sans">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        <span>
                          <strong>Margem Estreita (&lt;15%):</strong> Risco perante atrasos de recebimento.
                        </span>
                      </div>
                    ) : (
                      <div className="p-1.5 rounded bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-[10px] flex items-center gap-1 font-sans">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span>
                          <strong>Viabilidade Confirmada:</strong> Cobre o custo operacional e gera margem líquida.
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={handleCreateOrder}
                disabled={creating}
                className="mt-4 w-full rounded-lg bg-[#5B8FBF] hover:bg-[#4A7CA9] py-2.5 font-bold text-white text-xs transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-lg"
              >
                <PlusCircle className="h-4 w-4" />
                <span>{creating ? 'A gerar...' : 'Criar Cotação & Enviar para Proforma'}</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 1.5: MATRIZ GLOBAL DE TARIFAS & VOLATILIDADE DE MERCADO */}
        {activeTab === 'tarifas' && (
          <form onSubmit={handleSavePricingMatrix} className="mt-5 space-y-5 font-sans text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#26333F] pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-amber-400" />
                  Matriz Global de Tarifas, Combustível &amp; Multiplicadores de Carga
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Edite livremente os parâmetros do motor de cálculo para acompanhar a volatilidade do mercado. Todas as alterações ficam gravadas na Auditoria Executiva.
                </p>
              </div>
              <div className="text-[11px] font-mono text-slate-400 bg-[#0B1119] border border-[#26333F] rounded-lg px-3 py-1.5">
                Última atualização: <span className="text-amber-300">{pricingConfig.updatedBy}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3.5 space-y-1.5">
                <label className="text-slate-300 font-bold block">Tarifa Base (Kz / km)</label>
                <input
                  type="number"
                  min={100}
                  step="50"
                  value={pricingDraft.baseRatePerKm}
                  onChange={(e) => setPricingDraft({ ...pricingDraft, baseRatePerKm: Number(e.target.value) || 0 })}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-emerald-300 font-mono font-bold text-sm"
                />
                <span className="text-[10px] text-slate-400 block">Valor base para carga geral pesada</span>
              </div>

              <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3.5 space-y-1.5">
                <label className="text-slate-300 font-bold block">Sobretaxa Combustível (Kz/km)</label>
                <input
                  type="number"
                  min={0}
                  step="10"
                  value={pricingDraft.fuelSurchargeRate}
                  onChange={(e) => setPricingDraft({ ...pricingDraft, fuelSurchargeRate: Number(e.target.value) || 0 })}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-amber-300 font-mono font-bold text-sm"
                />
                <span className="text-[10px] text-slate-400 block">Compensação Diesel Index no frete</span>
              </div>

              <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3.5 space-y-1.5">
                <label className="text-slate-300 font-bold block">Preço Ref. Gasóleo (Kz / L)</label>
                <input
                  type="number"
                  min={50}
                  step="5"
                  value={pricingDraft.fuelPricePerLiter}
                  onChange={(e) => setPricingDraft({ ...pricingDraft, fuelPricePerLiter: Number(e.target.value) || 0 })}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-amber-300 font-mono font-bold text-sm"
                />
                <span className="text-[10px] text-slate-400 block">Base de cálculo do custo direto</span>
              </div>

              <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3.5 space-y-1.5">
                <label className="text-slate-300 font-bold block">Sobretaxa Peso &gt;10t (Kz/ton)</label>
                <input
                  type="number"
                  min={0}
                  step="500"
                  value={pricingDraft.weightSurchargePerTonAbove10}
                  onChange={(e) => setPricingDraft({ ...pricingDraft, weightSurchargePerTonAbove10: Number(e.target.value) || 0 })}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono font-bold text-sm"
                />
                <span className="text-[10px] text-slate-400 block">Acréscimo por tonelada acima de 10t</span>
              </div>

              <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3.5 space-y-1.5">
                <label className="text-slate-300 font-bold block">Portagens &amp; Taxas (Kz/km)</label>
                <input
                  type="number"
                  min={0}
                  step="5"
                  value={pricingDraft.tollRatePerKm}
                  onChange={(e) => setPricingDraft({ ...pricingDraft, tollRatePerKm: Number(e.target.value) || 0 })}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono font-bold text-sm"
                />
              </div>

              <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3.5 space-y-1.5">
                <label className="text-slate-300 font-bold block">Custo Motorista (Kz/km)</label>
                <input
                  type="number"
                  min={0}
                  step="10"
                  value={pricingDraft.driverCostPerKm}
                  onChange={(e) => setPricingDraft({ ...pricingDraft, driverCostPerKm: Number(e.target.value) || 0 })}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-sky-300 font-mono font-bold text-sm"
                />
              </div>

              <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3.5 space-y-1.5">
                <label className="text-slate-300 font-bold block">Depreciação &amp; Pneus (Kz/km)</label>
                <input
                  type="number"
                  min={0}
                  step="10"
                  value={pricingDraft.fleetDepreciationPerKm}
                  onChange={(e) => setPricingDraft({ ...pricingDraft, fleetDepreciationPerKm: Number(e.target.value) || 0 })}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-sky-300 font-mono font-bold text-sm"
                />
              </div>

              <div className="rounded-lg border border-[#26333F] bg-[#182430] p-3.5 space-y-1.5">
                <label className="text-slate-300 font-bold block">Margem Líquida Alvo (%)</label>
                <input
                  type="number"
                  min={1}
                  max={80}
                  step="0.5"
                  value={pricingDraft.targetMarginPercent}
                  onChange={(e) => setPricingDraft({ ...pricingDraft, targetMarginPercent: Number(e.target.value) || 0 })}
                  className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-purple-300 font-mono font-bold text-sm"
                />
              </div>
            </div>

            <div className="rounded-lg border border-[#26333F] bg-[#182430] p-4 space-y-3">
              <div className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
                Multiplicadores por Modalidade de Carga
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(['geral', 'refrigerada', 'perigosa', 'expresso'] as const).map((key) => (
                  <div key={key}>
                    <label className="text-slate-400 capitalize block mb-1">{key}</label>
                    <input
                      type="number"
                      min={0.5}
                      max={5}
                      step="0.05"
                      value={pricingDraft.cargoMultipliers[key]}
                      onChange={(e) =>
                        setPricingDraft({
                          ...pricingDraft,
                          cargoMultipliers: {
                            ...pricingDraft.cargoMultipliers,
                            [key]: Number(e.target.value) || 1,
                          },
                        })
                      }
                      className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono font-bold"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
              <div className="flex-1">
                <label className="text-amber-300 font-bold flex items-center gap-1.5 mb-1">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Motivo / Justificação da Atualização Tarifária (Obrigatório para Auditoria)
                </label>
                <input
                  type="text"
                  required
                  value={pricingReason}
                  onChange={(e) => setPricingReason(e.target.value)}
                  placeholder="Ex: Reajuste devido à subida do preço do gasóleo / câmbio / campanha sazonal..."
                  className="w-full rounded border border-amber-500/40 bg-[#0B1119] px-3 py-2 text-white"
                />
              </div>
              <button
                type="submit"
                disabled={savingPricing}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950 cursor-pointer disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>{savingPricing ? 'A gravar...' : 'Guardar Matriz & Registar Auditoria'}</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: TABELA DE FRETES & ROTAS PRÉ-CADASTRADAS */}
        {activeTab === 'rotas' && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#26333F] pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <RouteIcon className="h-4 w-4 text-amber-400" />
                  Tabela de Fretes &amp; Rotas Contratuais por Cliente
                </h3>
                <p className="text-xs text-slate-400">
                  Cadastre corredores habituais com tarifa negociada, prémio do motorista, 2.º contentor 20&apos; e meta de consumo L/100km.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenNewRoute}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#5B8FBF] hover:bg-[#4A7CA9] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Nova Rota Contratual</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-lg border border-[#26333F]">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#26333F] bg-[#182430] text-slate-400">
                    <th className="p-3">Código</th>
                    <th className="p-3">Cliente</th>
                    <th className="p-3">Itinerário</th>
                    <th className="p-3 text-right">Distância</th>
                    <th className="p-3 text-right">Frete Base</th>
                    <th className="p-3 text-right">2.º Cont. 20&apos;</th>
                    <th className="p-3 text-right">Prémio Mot.</th>
                    <th className="p-3 text-right">Meta L/100</th>
                    <th className="p-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#26333F] bg-[#0B1119]">
                  {routes.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="p-10 text-center font-sans text-xs text-slate-400">
                        <div className="space-y-3">
                          <RouteIcon className="h-6 w-6 text-amber-400 mx-auto" />
                          <div className="text-sm font-bold text-white">Nenhuma rota contratual cadastrada</div>
                          <p className="max-w-md mx-auto">
                            Cadastre corredores habituais por cliente para aplicar tarifas pré-negociadas directamente no simulador de fretes.
                          </p>
                          <button
                            type="button"
                            onClick={handleOpenNewRoute}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#5B8FBF] hover:bg-[#4A7CA9] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                          >
                            <Plus className="h-4 w-4" />
                            <span>Nova Rota Contratual</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    routes.map((r) => (
                    <tr key={r.id} className="hover:bg-[#182430]/70 transition">
                      <td className="p-3 font-bold text-amber-300">{r.routeCode}</td>
                      <td className="p-3 font-sans">
                        <div className="font-semibold text-white">{r.clientName}</div>
                        <div className="text-[10px] font-mono text-slate-400">NIF {r.clientTaxId}</div>
                      </td>
                      <td className="p-3 font-sans text-slate-200">
                        {r.originCity} → {r.destinationCity}
                        <div className="text-[10px] text-slate-400">{r.cargoDescription}</div>
                      </td>
                      <td className="p-3 text-right tabular-nums text-slate-300">{r.distanceKm} km</td>
                      <td className="p-3 text-right tabular-nums font-bold text-emerald-400">
                        {Math.round(r.defaultFreightAoa).toLocaleString('pt-AO')} Kz
                      </td>
                      <td className="p-3 text-right tabular-nums text-sky-300">
                        {r.supportsSecondContainer20ft
                          ? `+${Math.round(r.secondContainerSurchargeAoa).toLocaleString('pt-AO')} Kz`
                          : 'Não'}
                      </td>
                      <td className="p-3 text-right tabular-nums text-purple-300">
                        {Math.round(r.internalDriverBonusAoa).toLocaleString('pt-AO')} Kz
                      </td>
                      <td className="p-3 text-right tabular-nums text-slate-300">
                        {r.expectedConsumptionL100km} L
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => applyRouteToSimulator(r)}
                            className="px-2.5 py-1 rounded bg-[#5B8FBF]/20 border border-[#5B8FBF]/40 text-[#5B8FBF] hover:bg-[#5B8FBF]/30 font-sans font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                          >
                            <span>Cotar</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditRoute(r)}
                            className="p-1.5 rounded bg-[#182430] border border-[#26333F] text-slate-300 hover:text-white cursor-pointer"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              routePricingService.deleteRoute(r.id);
                              showToast(`Rota ${r.routeCode} removida.`);
                            }}
                            className="p-1.5 rounded bg-rose-950/30 border border-rose-800/40 text-rose-400 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* TAB 3: GESTÃO & REGISTO DE CLIENTES */}
      {activeTab === 'clientes' && (
        <ClientesManager
          onSelectClientForQuote={handleSelectClientForQuoteFromManager}
          showToast={showToast}
        />
      )}

      {/* TAB 4: COMPRAS & REQUISIÇÕES INTERDEPARTAMENTAIS (OFICINA, FROTA, RH, OPERAÇÕES, ARMAZÉM) */}
      {activeTab === 'compras' && (
        <CommercialProcurementPanel showToast={showToast} />
      )}

      {/* Orders Management Table (Shown on simulator tab) */}
      {activeTab === 'simulador' && (
        <div className="rounded-xl border border-[#26333F] bg-[#131C24] p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-[#26333F] pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-[#5B8FBF]" />
              Esteira Comercial — Pedidos Registados no Sistema
            </h3>
            <span className="text-xs text-slate-400 font-mono">Total: {orders.length} pedidos</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#26333F] text-slate-400 bg-[#182430]">
                  <th className="p-3">Código</th>
                  <th className="p-3">Cliente</th>
                  <th className="p-3">Rota &amp; Modalidade</th>
                  <th className="p-3">Carga</th>
                  <th className="p-3">Valor Total</th>
                  <th className="p-3">Margem</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3 text-right">Ação Comercial</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26333F]">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-10 text-center font-sans text-xs text-slate-400">
                      <div className="space-y-2">
                        <FileSpreadsheet className="h-6 w-6 text-[#5B8FBF] mx-auto" />
                        <div className="text-sm font-bold text-white">Nenhum pedido ou cotação registada na esteira</div>
                        <p className="max-w-md mx-auto">
                          Preencha o simulador de fretes acima e clique em <strong>Criar Cotação &amp; Enviar para Proforma</strong> para iniciar um novo pedido.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#182430]/60 transition">
                    <td className="p-3 font-bold text-white">
                      <div>{ord.trackingCode}</div>
                      {ord.driverBonusAoa ? (
                        <div className="text-[10px] text-emerald-400 font-normal flex items-center gap-1 mt-0.5">
                          <Award className="h-3 w-3" />
                          Prémio: {Math.round(ord.driverBonusAoa).toLocaleString('pt-AO')} Kz
                        </div>
                      ) : null}
                    </td>
                    <td className="p-3 font-sans font-medium text-slate-200">
                      <div>{ord.clientName}</div>
                      {ord.subcontractorName && (
                        <div className="text-[10px] text-purple-300 font-mono mt-0.5">
                          Prestador: {ord.subcontractorName}
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-slate-300">
                      <div>
                        {ord.originCity.split(' ')[0]} → {ord.destinationCity.split(' ')[0]} ({ord.distanceKm} km)
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {ord.containerMode === 'DUPLO_20_PES' && (
                          <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[9.5px] font-bold">
                            2x 20&apos;
                          </span>
                        )}
                        {ord.isReturnEmpty && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9.5px] font-bold">
                            Volta Vazio
                          </span>
                        )}
                        {ord.tripMode === 'PRESTADOR' && (
                          <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[9.5px] font-bold">
                            Back-to-Back
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="capitalize">{ord.cargoType}</span> ({ord.cargoWeightTon}t)
                    </td>
                    <td className="p-3 font-bold text-[#5B8FBF] tabular-nums">
                      {Math.round(ord.totalAmount).toLocaleString('pt-AO')} Kz
                    </td>
                    <td className="p-3 text-purple-300 font-bold tabular-nums">{ord.estimatedMarginPercent}%</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          ord.status === 'faturado'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : ord.status === 'entregue'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : ord.status === 'em_transito'
                            ? 'bg-sky-500/20 text-sky-400'
                            : ord.status === 'pago'
                            ? 'bg-purple-500/20 text-purple-300'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleOpenEditOrder(ord)}
                          title="Editar preços, descontos ou dados do pedido (auditado)"
                          className="rounded bg-amber-500/15 border border-amber-500/40 hover:bg-amber-500/25 px-2 py-1 text-[11px] font-bold text-amber-300 transition cursor-pointer flex items-center gap-1"
                        >
                          <Edit2 className="h-3 w-3" />
                          <span>Editar</span>
                        </button>
                        {ord.status === 'cotacao' || ord.status === 'proforma_emitida' ? (
                          <>
                            <button
                              type="button"
                              disabled={approvingOrderId === ord.id}
                              onClick={() => handleApproveOrder(ord.id)}
                              className="rounded bg-emerald-500 hover:bg-emerald-400 px-2.5 py-1 text-[11px] font-bold text-slate-950 transition disabled:opacity-50 cursor-pointer shadow-sm flex items-center gap-1"
                            >
                              <CheckCircle className="h-3 w-3" />
                              <span>
                                {approvingOrderId === ord.id ? 'A aprovar...' : 'Aprovar p/ Operações'}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigateModule('proforma')}
                              className="rounded bg-[#5B8FBF]/20 border border-[#5B8FBF]/40 hover:bg-[#5B8FBF]/30 px-2 py-1 text-[11px] font-bold text-[#5B8FBF] transition cursor-pointer"
                            >
                              Proforma →
                            </button>
                          </>
                        ) : ord.status === 'pago' ? (
                          <span className="px-2 py-0.5 rounded bg-purple-500/20 border border-purple-500/30 text-purple-300 font-bold text-[11px]">
                            ✓ Na Fila de Operações
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold text-[11px]">
                            {ord.status === 'em_transito'
                              ? 'Em Transporte'
                              : ord.status === 'faturado'
                              ? 'Faturado AGT'
                              : 'Concluído'}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: NOVA / EDITAR ROTA CONTRATUAL */}
      {showRouteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl border border-[#26333F] bg-[#111827] p-6 shadow-2xl space-y-4 font-sans">
            <div className="flex items-center justify-between border-b border-[#26333F] pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <RouteIcon className="h-5 w-5 text-amber-400" />
                {editingRoute ? `Editar Rota ${editingRoute.routeCode}` : 'Cadastrar Nova Rota Contratual'}
              </h3>
              <button
                type="button"
                onClick={() => setShowRouteModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRoute} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Código da Rota</label>
                  <input
                    type="text"
                    value={routeForm.routeCode}
                    onChange={(e) => setRouteForm({ ...routeForm, routeCode: e.target.value })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-slate-400 block mb-1">Cliente Associado</label>
                  <select
                    value={routeForm.clientTaxId}
                    onChange={(e) => {
                      const cli = registeredClients.find((c) => c.taxId === e.target.value);
                      setRouteForm({
                        ...routeForm,
                        clientTaxId: e.target.value,
                        clientName: cli ? cli.name : routeForm.clientName,
                      });
                    }}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono"
                  >
                    {registeredClients.map((c) => (
                      <option key={c.id} value={c.taxId}>
                        {c.name} (NIF {c.taxId})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Origem</label>
                  <input
                    type="text"
                    value={routeForm.originCity}
                    onChange={(e) => setRouteForm({ ...routeForm, originCity: e.target.value })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Destino</label>
                  <input
                    type="text"
                    value={routeForm.destinationCity}
                    onChange={(e) => setRouteForm({ ...routeForm, destinationCity: e.target.value })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Distância (km)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={routeForm.distanceKm}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setRouteForm({ ...routeForm, distanceKm: Number.isFinite(val) ? Math.max(1, val) : 1 });
                    }}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Frete Base (Kz)</label>
                  <input
                    type="number"
                    min={0}
                    step="25000"
                    required
                    value={routeForm.defaultFreightAoa}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setRouteForm({
                        ...routeForm,
                        defaultFreightAoa: Number.isFinite(val) ? Math.max(0, val) : 0,
                      });
                    }}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-emerald-300 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Prémio Mot. (Kz)</label>
                  <input
                    type="number"
                    min={0}
                    step="5000"
                    value={routeForm.internalDriverBonusAoa}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setRouteForm({
                        ...routeForm,
                        internalDriverBonusAoa: Number.isFinite(val) ? Math.max(0, val) : 0,
                      });
                    }}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-purple-300 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Meta L/100km</label>
                  <input
                    type="number"
                    min={10}
                    step="0.5"
                    required
                    value={routeForm.expectedConsumptionL100km}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setRouteForm({
                        ...routeForm,
                        expectedConsumptionL100km: Number.isFinite(val) ? Math.max(10, val) : 10,
                      });
                    }}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-amber-300 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center rounded-lg border border-[#26333F] bg-[#182430] p-3">
                <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={routeForm.supportsSecondContainer20ft}
                    onChange={(e) =>
                      setRouteForm({ ...routeForm, supportsSecondContainer20ft: e.target.checked })
                    }
                  />
                  <span>Permite 2.º Contentor de 20&apos;</span>
                </label>
                {routeForm.supportsSecondContainer20ft && (
                  <div>
                    <label className="text-slate-400 block mb-1">Adicional 2.º Contentor (Kz)</label>
                    <input
                      type="number"
                      min={0}
                      step="25000"
                      value={routeForm.secondContainerSurchargeAoa}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setRouteForm({
                          ...routeForm,
                          secondContainerSurchargeAoa: Number.isFinite(val) ? Math.max(0, val) : 0,
                        });
                      }}
                      className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-1.5 text-sky-300 font-mono"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="text-amber-300 font-bold block mb-1">
                  Motivo / Justificação da Alteração (Registo de Auditoria)
                </label>
                <input
                  type="text"
                  value={routeReason}
                  onChange={(e) => setRouteReason(e.target.value)}
                  placeholder="Ex: Renegociação anual com cliente / ajuste combustível..."
                  className="w-full rounded border border-amber-500/30 bg-[#0B1119] px-3 py-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRouteModal(false)}
                  className="rounded-lg border border-[#26333F] bg-[#182430] px-4 py-2 text-slate-300 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingRoute}
                  className="rounded-lg bg-[#5B8FBF] hover:bg-[#4A7CA9] px-5 py-2 text-white font-bold disabled:opacity-50 cursor-pointer"
                >
                  {savingRoute ? 'A guardar...' : 'Guardar Rota'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDITAR PEDIDO / COTAÇÃO REGISTADA (COM AUDITORIA ANTI-FRAUDE) */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl border border-amber-500/40 bg-[#111827] p-6 shadow-2xl space-y-4 font-sans">
            <div className="flex items-center justify-between border-b border-[#26333F] pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Edit2 className="h-4 w-4 text-amber-400" />
                  Editar Pedido Comercial — {editingOrder.trackingCode}
                </h3>
                <p className="text-[11px] text-amber-300/90 mt-0.5">
                  Todas as alterações de frete, descontos ou estado ficam registadas de forma imutável na Auditoria Executiva.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveOrderEdit} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-slate-400 block mb-1">Cliente</label>
                  <input
                    type="text"
                    required
                    value={orderEditForm.clientName}
                    onChange={(e) => setOrderEditForm({ ...orderEditForm, clientName: e.target.value })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">NIF Cliente</label>
                  <input
                    type="text"
                    required
                    value={orderEditForm.clientTaxId}
                    onChange={(e) => setOrderEditForm({ ...orderEditForm, clientTaxId: e.target.value })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Origem</label>
                  <input
                    type="text"
                    value={orderEditForm.originCity}
                    onChange={(e) => setOrderEditForm({ ...orderEditForm, originCity: e.target.value })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Destino</label>
                  <input
                    type="text"
                    value={orderEditForm.destinationCity}
                    onChange={(e) => setOrderEditForm({ ...orderEditForm, destinationCity: e.target.value })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Distância (km)</label>
                  <input
                    type="number"
                    min={1}
                    value={orderEditForm.distanceKm}
                    onChange={(e) => setOrderEditForm({ ...orderEditForm, distanceKm: Number(e.target.value) || 1 })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Peso (Ton)</label>
                  <input
                    type="number"
                    min={0.5}
                    step="0.5"
                    value={orderEditForm.cargoWeightTon}
                    onChange={(e) => setOrderEditForm({ ...orderEditForm, cargoWeightTon: Number(e.target.value) || 0.5 })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg border border-[#26333F] bg-[#182430] p-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">Frete Base (Kz)</label>
                  <input
                    type="number"
                    min={0}
                    step="10000"
                    value={orderEditForm.freightBaseValue}
                    onChange={(e) => setOrderEditForm({ ...orderEditForm, freightBaseValue: Number(e.target.value) || 0 })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-2.5 py-1.5 text-emerald-300 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">Sobretaxa Comb. (Kz)</label>
                  <input
                    type="number"
                    min={0}
                    step="5000"
                    value={orderEditForm.fuelSurcharge}
                    onChange={(e) => setOrderEditForm({ ...orderEditForm, fuelSurcharge: Number(e.target.value) || 0 })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-2.5 py-1.5 text-amber-300 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">Portagens/Taxas (Kz)</label>
                  <input
                    type="number"
                    min={0}
                    step="2500"
                    value={orderEditForm.tollEstimate}
                    onChange={(e) => setOrderEditForm({ ...orderEditForm, tollEstimate: Number(e.target.value) || 0 })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-2.5 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">2.º Contentor (Kz)</label>
                  <input
                    type="number"
                    min={0}
                    step="25000"
                    value={orderEditForm.secondContainerFeeAoa}
                    onChange={(e) => setOrderEditForm({ ...orderEditForm, secondContainerFeeAoa: Number(e.target.value) || 0 })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-2.5 py-1.5 text-sky-300 font-mono"
                  />
                </div>
                <div>
                  <label className="text-rose-300 font-bold block mb-1">Desconto (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    step="0.5"
                    value={orderEditForm.discountPercent}
                    onChange={(e) => {
                      const pct = Math.max(0, Math.min(60, Number(e.target.value) || 0));
                      const gross =
                        (Number(orderEditForm.freightBaseValue) || 0) +
                        (Number(orderEditForm.fuelSurcharge) || 0) +
                        (Number(orderEditForm.tollEstimate) || 0) +
                        (Number(orderEditForm.secondContainerFeeAoa) || 0);
                      setOrderEditForm({
                        ...orderEditForm,
                        discountPercent: pct,
                        discountAmountAoa: Math.round(gross * (pct / 100)),
                      });
                    }}
                    className="w-full rounded border border-rose-500/40 bg-[#0B1119] px-2.5 py-1.5 text-rose-300 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-rose-300 font-bold block mb-1">Desconto Direto (Kz)</label>
                  <input
                    type="number"
                    min={0}
                    step="5000"
                    value={orderEditForm.discountAmountAoa}
                    onChange={(e) => setOrderEditForm({ ...orderEditForm, discountAmountAoa: Number(e.target.value) || 0 })}
                    className="w-full rounded border border-rose-500/40 bg-[#0B1119] px-2.5 py-1.5 text-rose-300 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">Prémio Motorista (Kz)</label>
                  <input
                    type="number"
                    min={0}
                    step="5000"
                    value={orderEditForm.driverBonusAoa}
                    onChange={(e) => setOrderEditForm({ ...orderEditForm, driverBonusAoa: Number(e.target.value) || 0 })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-2.5 py-1.5 text-purple-300 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">Estado do Pedido</label>
                  <select
                    value={orderEditForm.status}
                    onChange={(e) => setOrderEditForm({ ...orderEditForm, status: e.target.value as OrderStatus })}
                    className="w-full rounded border border-[#26333F] bg-[#0B1119] px-2.5 py-1.5 text-white font-mono"
                  >
                    <option value="cotacao">cotacao</option>
                    <option value="proforma_emitida">proforma_emitida</option>
                    <option value="pago">pago</option>
                    <option value="em_transito">em_transito</option>
                    <option value="entregue">entregue</option>
                    <option value="faturado">faturado</option>
                  </select>
                </div>
              </div>

              <div className="rounded-lg border border-[#26333F] bg-[#0B1119] p-3 flex items-center justify-between font-mono">
                <span className="text-slate-400">Novo Total Calculado do Frete:</span>
                <strong className="text-base text-emerald-400">
                  {Math.max(
                    0,
                    Math.round(
                      (Number(orderEditForm.freightBaseValue) || 0) +
                        (Number(orderEditForm.fuelSurcharge) || 0) +
                        (Number(orderEditForm.tollEstimate) || 0) +
                        (Number(orderEditForm.secondContainerFeeAoa) || 0) -
                        (Number(orderEditForm.discountAmountAoa) || 0)
                    )
                  ).toLocaleString('pt-AO')}{' '}
                  Kz
                </strong>
              </div>

              <div>
                <label className="text-amber-300 font-bold block mb-1">
                  Motivo / Justificação da Edição (Obrigatório — Registo de Auditoria)
                </label>
                <input
                  type="text"
                  required
                  value={orderEditForm.reason}
                  onChange={(e) => setOrderEditForm({ ...orderEditForm, reason: e.target.value })}
                  placeholder="Ex: Desconto negociado para fidelização / correção de distância ou sobretaxa de gasóleo..."
                  className="w-full rounded border border-amber-500/40 bg-[#0B1119] px-3 py-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="rounded-lg border border-[#26333F] bg-[#182430] px-4 py-2 text-slate-300 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingOrderEdit}
                  className="rounded-lg bg-amber-500 hover:bg-amber-400 px-5 py-2 text-slate-950 font-bold disabled:opacity-50 cursor-pointer"
                >
                  {savingOrderEdit ? 'A gravar...' : 'Guardar Alterações & Auditar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

