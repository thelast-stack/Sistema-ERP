import React, { useState, useMemo, useEffect } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  Truck,
  UserCheck,
  FileText,
  Wrench,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Bell,
  Sparkles,
  RefreshCw,
  X,
  Maximize2,
  ExternalLink,
  Filter,
  Send,
  Users,
  Hash,
  Smartphone,
  ClipboardCheck,
  Radio,
  Package,
  ArrowDownLeft,
  ArrowUpRight,
  ClipboardList,
} from 'lucide-react';
import {
  TransportOrder,
  Vehicle,
  Driver,
  Invoice,
  PreTripChecklist,
  Incident,
  MaintenanceRecord,
  NexxusUser,
} from '../../types';
import { employeeService } from '../../services/employeeService';
import { messageService } from '../../services/messageService';
import { CHANNELS } from '../InternalMessenger';

export interface ActionItem {
  id: string;
  priority: 'ALTA' | 'NORMAL' | 'INFO';
  title: string;
  description: string;
  category: string;
  icon: React.ComponentType<{ className?: string }>;
  actionLabel: string;
  targetModuleId: string;
  targetSubTab?: string;
  count?: number;
}

interface ShiftActionCenterProps {
  orders: TransportOrder[];
  vehicles: Vehicle[];
  drivers: Driver[];
  invoices: Invoice[];
  checklists: PreTripChecklist[];
  incidents: Incident[];
  maintenances: MaintenanceRecord[];
  currentUser?: NexxusUser | null;
  onNavigateModule: (id: string, subTab?: string) => void;
  onRefresh?: () => void;
}

export const ShiftActionCenter: React.FC<ShiftActionCenterProps> = ({
  orders = [],
  vehicles = [],
  drivers = [],
  invoices = [],
  checklists = [],
  incidents = [],
  maintenances = [],
  currentUser,
  onNavigateModule,
  onRefresh,
}) => {
  // Estado de recolher / expandir (por padrão recolhido para não ocupar espaço de tela)
  const [isExpanded, setIsExpanded] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('nexxus_shift_center_expanded');
      return saved ? JSON.parse(saved) : false;
    } catch (err) {
      console.warn('Aviso ao ler estado do ShiftActionCenter no localStorage:', err);
      return false;
    }
  });

  // Estado do Pop-up Modal dedicado
  const [isPopUpOpen, setIsPopUpOpen] = useState<boolean>(false);
  const [filterPriority, setFilterPriority] = useState<'TODAS' | 'ALTA' | 'NORMAL'>('TODAS');

  // Estado de Encaminhamento / Notificação Direcionada (#5)
  const [forwardAction, setForwardAction] = useState<ActionItem | null>(null);
  const [forwardMode, setForwardMode] = useState<'employee' | 'channel'>('channel');
  const [forwardEmployeeId, setForwardEmployeeId] = useState<string>('');
  const [forwardChannelId, setForwardChannelId] = useState<string>('operacoes');
  const [forwardNote, setForwardNote] = useState<string>('');
  const [forwardUrgent, setForwardUrgent] = useState<boolean>(true);
  const [forwarding, setForwarding] = useState<boolean>(false);
  const [forwardError, setForwardError] = useState<string | null>(null);
  const [forwardedMap, setForwardedMap] = useState<Record<string, string>>({});

  const employees = useMemo(() => {
    const all = employeeService.getAll();
    return all.filter((e) => !currentUser || e.id !== currentUser.id);
  }, [currentUser]);

  const openForwardModal = (act: ActionItem) => {
    const defaultChannel =
      act.id === 'fadiga-motoristas'
        ? 'rh'
        : act.id === 'oficina-cmms'
        ? 'oficina'
        : act.id === 'faturas-contingencia'
        ? 'comercial'
        : act.id === 'checklists-pendentes'
        ? 'motoristas'
        : 'operacoes';
    setForwardAction(act);
    setForwardMode('channel');
    setForwardChannelId(defaultChannel);
    setForwardEmployeeId(employees[0]?.id || '');
    setForwardNote(`[ALERTA DO TURNO · ${act.category}]\n${act.title}\n${act.description}`);
    setForwardUrgent(act.priority === 'ALTA');
    setForwardError(null);
  };

  const handleConfirmForward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forwardAction || forwarding) return;
    if (!forwardNote.trim()) {
      setForwardError('Escreva uma nota ou instrução para o destinatário.');
      return;
    }

    setForwarding(true);
    setForwardError(null);

    try {
      const sender = currentUser || {
        id: 'emp-ope-01',
        name: 'Coordenação de Turno',
        role: 'operacoes' as const,
        roleTitle: 'Coordenador de Turno',
        department: 'Operações & Tráfego',
        employeeNumber: 'OPE-001',
        avatarInitials: 'CT',
      };

      const contextType: 'veiculo' | 'ordem_trabalho' | 'viagem' | 'rh' =
        forwardAction.id === 'fadiga-motoristas'
          ? 'rh'
          : forwardAction.id === 'oficina-cmms'
          ? 'ordem_trabalho'
          : forwardAction.id === 'checklists-pendentes' || forwardAction.id === 'sinistros-abertos'
          ? 'veiculo'
          : 'viagem';

      let targetLabel = '';
      if (forwardMode === 'employee') {
        const emp = employees.find((item) => item.id === forwardEmployeeId);
        if (!emp) {
          setForwardError('Seleccione um colaborador válido.');
          return;
        }
        await messageService.sendMessage({
          senderId: sender.id,
          senderName: sender.name,
          senderRole: sender.role,
          senderRoleTitle: sender.roleTitle,
          senderDepartment: sender.department,
          senderEmployeeNumber: sender.employeeNumber,
          senderAvatarInitials: sender.avatarInitials,
          recipientId: emp.id,
          recipientName: emp.name,
          recipientEmployeeNumber: emp.employeeNumber,
          content: forwardNote.trim(),
          priority: forwardUrgent ? 'urgente' : 'normal',
          contextRef: {
            type: contextType,
            id: forwardAction.id,
            label: forwardAction.title,
          },
        });
        targetLabel = emp.name;
      } else {
        const ch = CHANNELS.find((c) => c.id === forwardChannelId) || CHANNELS[0];
        await messageService.sendMessage({
          senderId: sender.id,
          senderName: sender.name,
          senderRole: sender.role,
          senderRoleTitle: sender.roleTitle,
          senderDepartment: sender.department,
          senderEmployeeNumber: sender.employeeNumber,
          senderAvatarInitials: sender.avatarInitials,
          channel: ch.id,
          content: forwardNote.trim(),
          priority: forwardUrgent ? 'urgente' : 'normal',
          contextRef: {
            type: contextType,
            id: forwardAction.id,
            label: forwardAction.title,
          },
        });
        targetLabel = `#${ch.label}`;
      }

      setForwardedMap((prev) => ({ ...prev, [forwardAction.id]: targetLabel }));
      setForwardAction(null);
    } catch (err: any) {
      setForwardError(err?.message || 'Não foi possível enviar a notificação.');
    } finally {
      setForwarding(false);
    }
  };

  // Fechar o pop-up com tecla Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (forwardAction) {
          setForwardAction(null);
        } else if (isPopUpOpen) {
          setIsPopUpOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPopUpOpen, forwardAction]);

  const handleToggleExpand = () => {
    setIsExpanded((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('nexxus_shift_center_expanded', JSON.stringify(next));
      } catch (err) {
        console.warn('Aviso ao guardar estado do ShiftActionCenter no localStorage:', err);
      }
      return next;
    });
  };

  // Computação de pendências em tempo real
  const actions = useMemo<ActionItem[]>(() => {
    const list: ActionItem[] = [];

    // 1. Cargas Aprovadas Comercial aguardando Despacho Operacional
    const pendingOrders = orders.filter((o) => o.status === 'pago');
    if (pendingOrders.length > 0) {
      list.push({
        id: 'cargas-pendentes',
        priority: 'ALTA',
        category: 'Operações & Logística',
        icon: Truck,
        title: `${pendingOrders.length} ${pendingOrders.length === 1 ? 'Carga aprovada aguarda' : 'Cargas aprovadas aguardam'} despacho`,
        description: `O setor comercial concluiu a negociação. Falta atribuir viatura e motorista para emissão do manifesto de transporte.`,
        actionLabel: 'Despachar no Planeamento',
        targetModuleId: 'planeamento',
        count: pendingOrders.length,
      });
    }

    // 2. Viaturas disponíveis sem Checklist aprovado
    const vehiclesNeedingChecklist = vehicles.filter((v) => v.status === 'disponivel' && !v.checklistApproved);
    if (vehiclesNeedingChecklist.length > 0) {
      list.push({
        id: 'checklists-pendentes',
        priority: 'ALTA',
        category: 'Inspeção & Segurança',
        icon: ShieldAlert,
        title: `${vehiclesNeedingChecklist.length} ${vehiclesNeedingChecklist.length === 1 ? 'Viatura aguarda' : 'Viaturas aguardam'} checklist pré-viagem`,
        description: `Camiões no pátio não podem ser despachados sem inspeção de travões, iluminação pneumática e fluidos aprovada.`,
        actionLabel: 'Aprovar Checklists',
        targetModuleId: 'checklist',
        count: vehiclesNeedingChecklist.length,
      });
    }

    // 3. Motoristas perto do limite de condução diária (≥ 8.5h ou em descanso)
    const driversFatigue = drivers.filter(
      (d) => (d.drivingHoursToday && d.drivingHoursToday >= 8.5) || d.status === 'bloqueado'
    );
    if (driversFatigue.length > 0) {
      list.push({
        id: 'fadiga-motoristas',
        priority: 'ALTA',
        category: 'Recursos Humanos & Tacógrafo',
        icon: UserCheck,
        title: `${driversFatigue.length} ${driversFatigue.length === 1 ? 'Motorista atingiu' : 'Motoristas atingiram'} limite de condução diária`,
        description: `Regulamento CE 561: condutores com 9h de volante devem cumprir 11h de repouso antes de nova escala.`,
        actionLabel: 'Registar Descanso no RH',
        targetModuleId: 'motoristas',
        targetSubTab: 'assiduidade',
        count: driversFatigue.length,
      });
    }

    // 4. Ordens de Manutenção CMMS abertas na oficina
    const openMaintenances = maintenances.filter(
      (m) => m.status === 'SOLICITADA' || m.status === 'EM_ANDAMENTO'
    );
    if (openMaintenances.length > 0) {
      list.push({
        id: 'oficina-cmms',
        priority: 'NORMAL',
        category: 'Oficina & Manutenção',
        icon: Wrench,
        title: `${openMaintenances.length} ${openMaintenances.length === 1 ? 'Ordem de Serviço ativa' : 'Ordens de Serviço ativas'} na oficina`,
        description: `Existem camiões imobilizados em reparação mecânica ou preventiva aguardando conclusão ou peças.`,
        actionLabel: 'Ver Oficina CMMS',
        targetModuleId: 'manutencao',
        count: openMaintenances.length,
      });
    }

    // 5. Facturas em contingência offline (aguardando envio AGT)
    const contingencyInvoices = invoices.filter((inv) => (inv as any).isContingency && !(inv as any).isTransmittedToAgt);
    if (contingencyInvoices.length > 0) {
      list.push({
        id: 'faturas-contingencia',
        priority: 'ALTA',
        category: 'Fiscalidade AGT',
        icon: FileText,
        title: `${contingencyInvoices.length} ${contingencyInvoices.length === 1 ? 'Factura em contingência' : 'Facturas em contingência'} pendente de envio`,
        description: `Documentos emitidos sem internet devem ser transmitidos à AGT no prazo legal máximo de 48 horas.`,
        actionLabel: 'Sincronizar com a AGT',
        targetModuleId: 'proforma',
        targetSubTab: 'contingency',
        count: contingencyInvoices.length,
      });
    }

    // 6. Sinistros ou avarias na via abertos
    const openIncidents = incidents.filter((inc) => inc.status === 'aberto');
    if (openIncidents.length > 0) {
      list.push({
        id: 'sinistros-abertos',
        priority: 'ALTA',
        category: 'HSE & Sinistros',
        icon: AlertTriangle,
        title: `${openIncidents.length} ${openIncidents.length === 1 ? 'Ocorrência rodoviária em aberto' : 'Ocorrências rodoviárias em aberto'}`,
        description: `Incidentes na estrada requerem assistência móvel, socorro mecânico ou abertura de processo de seguro.`,
        actionLabel: 'Acompanhar Ocorrências',
        targetModuleId: 'ocorrencias',
        count: openIncidents.length,
      });
    }

    // Filtra alertas para evitar ruído executivo em perfis de terreno (ex: Motorista na estrada)
    if (currentUser?.role === 'motorista') {
      return list.filter((item) =>
        ['checklists-pendentes', 'fadiga-motoristas', 'sinistros-abertos'].includes(item.id)
      );
    }

    return list;
  }, [orders, vehicles, drivers, invoices, checklists, incidents, maintenances, currentUser?.role]);

  // Atalhos simplificados de 1 clique para perfis de terreno (Telemóvel / 3G)
  const fieldProfileQuickDeck = useMemo(() => {
    if (!currentUser) return null;

    const titleAndDept = `${currentUser.roleTitle || ''} ${currentUser.department || ''}`.toLowerCase();
    const isWarehouseRole =
      titleAndDept.includes('armaz') ||
      titleAndDept.includes('wms') ||
      currentUser.defaultModule === 'armazem';

    if (currentUser.role === 'motorista') {
      const activeTrips = orders.filter((o) => o.status === 'em_transito' || o.status === 'em_curso').length;
      return {
        label: 'Modo Terreno · Motorista',
        subtitle: 'Acesso direto de 1 toque para viagem, inspeção e rádio com a base.',
        cards: [
          {
            id: 'drv-trips',
            title: 'Minhas Viagens & POD',
            meta: `${activeTrips} em curso`,
            icon: Smartphone,
            accent: 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20',
            onClick: () => onNavigateModule('app-motorista'),
          },
          {
            id: 'drv-check',
            title: 'Checklist Pré-Viagem',
            meta: 'Inspeção 360°',
            icon: ClipboardCheck,
            accent: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20',
            onClick: () => onNavigateModule('app-motorista'),
          },
          {
            id: 'drv-radio',
            title: 'Rádio / Reportar Avaria',
            meta: 'Falar com a Base',
            icon: Radio,
            accent: 'border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20',
            onClick: () => {
              window.dispatchEvent(
                new CustomEvent('nexxus-open-messenger', { detail: { channel: 'motoristas' } })
              );
            },
          },
        ],
      };
    }

    if (isWarehouseRole) {
      return {
        label: 'Modo Terreno · Fiel de Armazém',
        subtitle: 'Entradas de compras, saídas para a oficina e controlo rápido de stock.',
        cards: [
          {
            id: 'wh-in',
            title: 'Dar Entrada (Compras)',
            meta: 'Receção & Fatura',
            icon: ArrowDownLeft,
            accent: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20',
            onClick: () => onNavigateModule('armazem', 'entradas'),
          },
          {
            id: 'wh-out',
            title: 'Saída para OT CMMS',
            meta: 'Requisição Oficina',
            icon: ArrowUpRight,
            accent: 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20',
            onClick: () => onNavigateModule('armazem', 'saidas'),
          },
          {
            id: 'wh-cat',
            title: 'Stock & Rupturas',
            meta: 'Catálogo OEM',
            icon: Package,
            accent: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20',
            onClick: () => onNavigateModule('armazem', 'catalogo'),
          },
          {
            id: 'wh-inv',
            title: 'Inventário Físico',
            meta: 'Auditoria Stock',
            icon: ClipboardList,
            accent: 'border-purple-500/40 bg-purple-500/10 text-purple-300 hover:bg-purple-500/20',
            onClick: () => onNavigateModule('armazem', 'inventario'),
          },
        ],
      };
    }

    if (currentUser.role === 'chefe_oficina') {
      const openOts = maintenances.filter(
        (m) => m.status === 'SOLICITADA' || m.status === 'EM_ANDAMENTO'
      ).length;
      const vorVehicles = vehicles.filter((v) => v.status === 'manutencao').length;
      return {
        label: 'Modo Terreno · Chefe de Oficina',
        subtitle: 'Atalhos diretos para OTs mecânicas, requisição de peças e camiões VOR.',
        cards: [
          {
            id: 'wk-cmms',
            title: 'Ordens de Trabalho',
            meta: `${openOts} ativas`,
            icon: Wrench,
            accent: 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20',
            onClick: () => onNavigateModule('manutencao'),
          },
          {
            id: 'wk-parts',
            title: 'Requisitar Peças',
            meta: 'Armazém Central',
            icon: ArrowUpRight,
            accent: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20',
            onClick: () => onNavigateModule('armazem', 'saidas'),
          },
          {
            id: 'wk-vor',
            title: 'Viaturas VOR / Frota',
            meta: `${vorVehicles} em oficina`,
            icon: Truck,
            accent: 'border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20',
            onClick: () => onNavigateModule('frota'),
          },
          {
            id: 'wk-chk',
            title: 'Checklists & Pneus',
            meta: 'Inspeção Pátio',
            icon: ClipboardCheck,
            accent: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20',
            onClick: () => onNavigateModule('checklist'),
          },
        ],
      };
    }

    return null;
  }, [currentUser, orders, maintenances, vehicles, onNavigateModule]);

  const filteredActions = useMemo(() => {
    if (filterPriority === 'TODAS') return actions;
    return actions.filter((a) => a.priority === filterPriority);
  }, [actions, filterPriority]);

  const highPriorityCount = actions.filter((a) => a.priority === 'ALTA').length;

  const handleActionClick = (targetModuleId: string, targetSubTab?: string) => {
    setIsPopUpOpen(false);
    onNavigateModule(targetModuleId, targetSubTab);
  };

  return (
    <>
      {/* =========================================================================
          ATALHOS DE TERRENO (1 CLIQUE) PARA MOTORISTA, OFICINA & ARMAZÉM (MOBILE)
          ========================================================================= */}
      {fieldProfileQuickDeck && (
        <div className="mb-3 rounded-xl border border-[#242D3D] bg-[#101520] p-3.5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-400">
                {fieldProfileQuickDeck.label}
              </span>
              <p className="text-[11px] text-slate-400">{fieldProfileQuickDeck.subtitle}</p>
            </div>
          </div>
          <div
            className={`grid gap-2.5 ${
              fieldProfileQuickDeck.cards.length === 3
                ? 'grid-cols-1 sm:grid-cols-3'
                : 'grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {fieldProfileQuickDeck.cards.map((card) => {
              const CardIcon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={card.onClick}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition active:scale-[0.98] cursor-pointer ${card.accent}`}
                >
                  <div className="h-10 w-10 rounded-lg bg-black/25 flex items-center justify-center shrink-0">
                    <CardIcon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white leading-tight truncate">
                      {card.title}
                    </div>
                    <div className="text-[10.5px] font-mono opacity-85 mt-0.5 truncate">
                      {card.meta}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {/* =========================================================================
          BARRA COMPACTA / RECOLHÍVEL NA TELA PRINCIPAL (ECONOMIA DE ESPAÇO)
          ========================================================================= */}
      <div className="rounded-xl border border-[#2A3342] bg-[#121620] shadow-sm overflow-hidden font-mono text-xs">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#151A24] border-b border-[#1E2430]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsPopUpOpen(true)}
              className="flex items-center gap-2.5 text-left group cursor-pointer"
              title="Clique para abrir a Bandeja em Pop-up"
            >
              <div className="relative">
                <div className="h-7 w-7 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center group-hover:bg-amber-500/30 transition shadow-inner">
                  <Bell className="h-4 w-4" />
                </div>
                {actions.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 text-white font-bold text-[9px] px-1 shadow animate-pulse">
                    {actions.length}
                  </span>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-white text-xs uppercase tracking-wider font-sans group-hover:text-amber-300 transition">
                    Bandeja de Tarefas do Meu Turno
                  </span>
                  {actions.length > 0 ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {actions.length} {actions.length === 1 ? 'pendência' : 'pendências'}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Tudo em dia</span>
                    </span>
                  )}
                </div>

                {!isExpanded && actions.length > 0 && (
                  <p className="text-[11px] text-slate-400 font-sans truncate max-w-md lg:max-w-xl hidden md:block">
                    {actions[0]?.title} {actions.length > 1 && `(+${actions.length - 1} outras)`}
                  </p>
                )}
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E2532] transition cursor-pointer"
                title="Atualizar lista de tarefas"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            )}

            {/* Botão de Destaque: Abrir Pop-up */}
            <button
              type="button"
              onClick={() => setIsPopUpOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-sans font-bold text-xs transition cursor-pointer shadow-sm shadow-amber-500/20"
              title="Abrir tarefas em pop-up modal"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Abrir Pop-up</span>
            </button>

            {/* Botão de Recolher / Expandir a div inline */}
            <button
              type="button"
              onClick={handleToggleExpand}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1A202C] hover:bg-[#222A3A] text-slate-300 hover:text-white border border-[#2B3548] text-xs transition cursor-pointer"
              title={isExpanded ? 'Recolher bandeja' : 'Expandir bandeja'}
            >
              <span>{isExpanded ? 'Recolher' : 'Expandir'}</span>
              {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Inline Expanded View (quando o utilizador clica em Expandir) */}
        {isExpanded && (
          <div className="p-3 bg-[#10141D]">
            {actions.length === 0 ? (
              <div className="p-4 rounded-xl border border-emerald-500/30 bg-[#121B16] flex items-center gap-3 text-slate-300 font-sans text-xs">
                <div className="h-9 w-9 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-white text-[12px]">Excelente! Nenhuma pendência crítica no seu turno.</p>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    Todas as cargas autorizadas foram despachadas, os checklists de segurança estão válidos e não existem faturas ou motoristas bloqueados.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {actions.map((act) => {
                  const Icon = act.icon;
                  const isHigh = act.priority === 'ALTA';

                  return (
                    <div
                      key={act.id}
                      className={`rounded-xl border p-3 flex flex-col justify-between transition ${
                        isHigh
                          ? 'border-amber-500/40 bg-[#181C26] hover:border-amber-400'
                          : 'border-[#242C3C] bg-[#141822] hover:border-slate-500'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div
                              className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 border ${
                                isHigh
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                  : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" />
                            </div>
                            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                              {act.category}
                            </span>
                          </div>

                          <span
                            className={`text-[9.5px] px-1.5 py-0.5 rounded font-bold uppercase ${
                              isHigh
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                            }`}
                          >
                            {act.priority === 'ALTA' ? 'Ação Imediata' : 'Atenção'}
                          </span>
                        </div>

                        <h4 className="font-bold text-white text-[12px] font-sans mt-2 leading-snug">
                          {act.title}
                        </h4>
                        <p className="text-[11px] text-slate-400 font-sans mt-1 leading-relaxed">
                          {act.description}
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-[#1F2634] space-y-2">
                        {forwardedMap[act.id] && (
                          <div className="text-[10px] font-sans text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded px-2 py-1">
                            ✓ Encaminhado para <strong>{forwardedMap[act.id]}</strong>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleActionClick(act.targetModuleId, act.targetSubTab)}
                            className={`flex-1 py-1.5 px-3 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
                              isHigh
                                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-sans'
                                : 'bg-[#1C2332] hover:bg-[#252E42] text-slate-200 border border-[#2E374C]'
                            }`}
                          >
                            <span>{act.actionLabel}</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openForwardModal(act)}
                            title="Encaminhar alerta a colaborador ou grupo"
                            className="py-1.5 px-2.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 text-[11px] font-sans font-bold transition flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            <Send className="h-3 w-3" />
                            <span>Notificar</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* =========================================================================
          POP-UP MODAL DEDICADO DA BANDEJA DE TAREFAS (NÃO OCUPA ESPAÇO DE TELA)
          ========================================================================= */}
      {isPopUpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setIsPopUpOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl max-h-[88vh] rounded-2xl border border-amber-500/40 bg-[#0F131C] text-slate-200 shadow-2xl flex flex-col overflow-hidden font-sans my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E2534] bg-[#141A24]">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shadow-inner shrink-0">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-white uppercase tracking-wider">
                      Bandeja de Tarefas do Meu Turno
                    </h3>
                    {actions.length > 0 ? (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        {actions.length} {actions.length === 1 ? 'pendência' : 'pendências'}
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        ✓ Concluído
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Ações operacionais prioritárias para manter camiões, motoristas e faturação em operação contínua.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {onRefresh && (
                  <button
                    type="button"
                    onClick={onRefresh}
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E2532] transition cursor-pointer"
                    title="Atualizar lista de tarefas"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsPopUpOpen(false)}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E2532] transition cursor-pointer"
                  title="Fechar Pop-up"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="flex items-center justify-between px-6 py-2.5 bg-[#121620] border-b border-[#1E2534] text-xs font-mono">
              <div className="flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-slate-400 text-[11px]">Filtrar por:</span>
                <button
                  type="button"
                  onClick={() => setFilterPriority('TODAS')}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition cursor-pointer ${
                    filterPriority === 'TODAS'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-[#181F2C] text-slate-300 hover:bg-[#20293A]'
                  }`}
                >
                  Todas ({actions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterPriority('ALTA')}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition cursor-pointer ${
                    filterPriority === 'ALTA'
                      ? 'bg-rose-500 text-white'
                      : 'bg-[#181F2C] text-slate-300 hover:bg-[#20293A]'
                  }`}
                >
                  Alta Prioridade ({highPriorityCount})
                </button>
              </div>

              <span className="text-[11px] text-slate-500 hidden sm:inline">
                Pressione <kbd className="px-1.5 py-0.5 rounded bg-[#1B2230] border border-[#2B3548] text-slate-300">Esc</kbd> para fechar
              </span>
            </div>

            {/* Modal Body with Task Cards */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {filteredActions.length === 0 ? (
                <div className="p-8 text-center rounded-xl border border-emerald-500/30 bg-[#121B16] space-y-3">
                  <div className="h-12 w-12 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-inner">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white">Nenhuma pendência neste filtro!</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                      O seu turno está completamente regularizado. Todos os fluxos operacionais, vistorias e documentos estão em conformidade.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {filteredActions.map((act) => {
                    const Icon = act.icon;
                    const isHigh = act.priority === 'ALTA';

                    return (
                      <div
                        key={act.id}
                        className={`rounded-xl border p-4 flex flex-col justify-between transition shadow-sm ${
                          isHigh
                            ? 'border-amber-500/40 bg-[#161B25] hover:border-amber-400/80 shadow-amber-950/20'
                            : 'border-[#242C3C] bg-[#121620] hover:border-slate-500'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 border-b border-[#212938] pb-2.5">
                            <div className="flex items-center gap-2">
                              <div
                                className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border ${
                                  isHigh
                                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                    : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                                }`}
                              >
                                <Icon className="h-4 w-4" />
                              </div>
                              <span className="text-[11px] text-slate-300 font-mono font-bold uppercase tracking-wider">
                                {act.category}
                              </span>
                            </div>

                            <span
                              className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase ${
                                isHigh
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                  : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                              }`}
                            >
                              {act.priority === 'ALTA' ? 'Ação Imediata' : 'Atenção'}
                            </span>
                          </div>

                          <h4 className="font-bold text-white text-sm mt-3 leading-snug">
                            {act.title}
                          </h4>
                          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                            {act.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#212938] space-y-2">
                          {forwardedMap[act.id] && (
                            <div className="text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-2.5 py-1">
                              ✓ Alerta encaminhado para <strong>{forwardedMap[act.id]}</strong>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleActionClick(act.targetModuleId, act.targetSubTab)}
                              className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-md ${
                                isHigh
                                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold'
                                  : 'bg-[#1C2332] hover:bg-[#252E42] text-slate-200 border border-[#2E374C]'
                              }`}
                            >
                              <span>{act.actionLabel}</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openForwardModal(act)}
                              className="py-2 px-3 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0"
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>Encaminhar</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-[#1E2534] bg-[#121620] flex items-center justify-between text-xs text-slate-400">
              <span className="text-[11px]">
                As tarefas são sincronizadas em tempo real com o banco de dados Firestore.
              </span>
              <button
                type="button"
                onClick={() => setIsPopUpOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-[#1E2634] hover:bg-[#2A3546] text-white font-bold transition cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ENCAMINHAR / NOTIFICAR ALERTA PARA COLABORADOR OU CANAL
          ========================================================================= */}
      {forwardAction && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => !forwarding && setForwardAction(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-cyan-500/40 bg-[#0F131C] p-5 shadow-2xl space-y-4 font-sans text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#1E2534] pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400">
                  Encaminhar Alerta do Turno
                </span>
                <h3 className="text-sm font-bold text-white mt-0.5">{forwardAction.title}</h3>
              </div>
              <button
                type="button"
                disabled={forwarding}
                onClick={() => setForwardAction(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmForward} className="space-y-3">
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#141A24] p-1 border border-[#1E2534]">
                <button
                  type="button"
                  onClick={() => setForwardMode('channel')}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-md font-bold transition cursor-pointer ${
                    forwardMode === 'channel'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Hash className="h-3.5 w-3.5" />
                  <span>Grupo Operacional</span>
                </button>
                <button
                  type="button"
                  onClick={() => setForwardMode('employee')}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-md font-bold transition cursor-pointer ${
                    forwardMode === 'employee'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Colaborador Específico</span>
                </button>
              </div>

              {forwardMode === 'channel' ? (
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    Canal / Sector Destino *
                  </label>
                  <select
                    value={forwardChannelId}
                    onChange={(e) => setForwardChannelId(e.target.value)}
                    className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white"
                  >
                    {CHANNELS.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        #{ch.label} — {ch.badge}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    Colaborador Destinatário *
                  </label>
                  <select
                    value={forwardEmployeeId}
                    onChange={(e) => setForwardEmployeeId(e.target.value)}
                    className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] px-3 py-2 text-white"
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} — {emp.roleTitle} ({emp.department})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-slate-300 font-bold mb-1">
                  Mensagem / Instrução de Turno *
                </label>
                <textarea
                  rows={4}
                  required
                  value={forwardNote}
                  onChange={(e) => setForwardNote(e.target.value)}
                  className="w-full rounded-lg border border-[#26333F] bg-[#0B1119] p-2.5 text-white focus:border-cyan-500 outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-rose-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={forwardUrgent}
                  onChange={(e) => setForwardUrgent(e.target.checked)}
                />
                <span>Marcar notificação como URGENTE no comunicador interno</span>
              </label>

              {forwardError && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-rose-200">
                  {forwardError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-[#1E2534]">
                <button
                  type="button"
                  disabled={forwarding}
                  onClick={() => setForwardAction(null)}
                  className="rounded-lg border border-[#26333F] bg-[#182430] px-4 py-2 font-bold text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={forwarding}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 px-4 py-2 font-bold text-slate-950 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{forwarding ? 'A enviar...' : 'Enviar Notificação'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
