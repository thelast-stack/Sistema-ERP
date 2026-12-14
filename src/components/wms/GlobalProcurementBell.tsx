import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  Info,
  PackageCheck,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../../services/firebase';
import {
  wmsApiClient,
  type WmsNotificationDto,
} from '../../services/wms/wmsApiClient';
import { formatShortDate } from '../workbench/wms/PurchaseRequestTracker';

export interface GlobalProcurementBellProps {
  onNavigateModule: (moduleId: string, subTab?: string) => void;
}

export const GlobalProcurementBell: React.FC<GlobalProcurementBellProps> = ({
  onNavigateModule,
}) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [notifications, setNotifications] = useState<WmsNotificationDto[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  const fetchNotifications = async () => {
    try {
      const data = await wmsApiClient.getNotifications();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
      setErrorMsg(null);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Não foi possível actualizar as notificações de compras.');
    }
  };

  useEffect(() => {
    fetchNotifications();
    const timer = window.setInterval(fetchNotifications, 15000);
    const onUpdated = () => fetchNotifications();
    window.addEventListener('nexxus:procurement-updated', onUpdated);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('nexxus:procurement-updated', onUpdated);
    };
  }, [user]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);


  const hasUnreadArrival = notifications.some(
    (n) => !n.isRead && n.severity === 'SUCCESS'
  );
  const hasUnreadUrgent = notifications.some(
    (n) => !n.isRead && n.severity === 'URGENT'
  );

  const mapDeptToModule = (dept: string): [string, string?] | null => {
    switch (dept) {
      case 'ARMAZEM':
        return ['armazem', 'operacoes_etapa3'];
      case 'COMERCIAL':
        return ['comercial'];
      case 'OFICINA':
        return ['manutencao'];
      case 'FROTA':
        return ['frota'];
      case 'RH':
        return ['rh'];
      case 'OPERACOES':
        return ['planeamento'];
      default:
        return null;
    }
  };

  const getCurrentActorDept = (): string | null => {
    try {
      const raw = sessionStorage.getItem('nexxus_auth_user_v1');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { role?: string; department?: string };
      const key = `${parsed.role || ''} ${parsed.department || ''}`.toUpperCase();
      if (key.includes('OFICINA') || key.includes('MANUT')) return 'OFICINA';
      if (key.includes('FROTA')) return 'FROTA';
      if (key.includes('RH') || key.includes('RECURSOS')) return 'RH';
      if (key.includes('ARMAZEM') || key.includes('WMS')) return 'ARMAZEM';
      if (key.includes('COMERCIAL')) return 'COMERCIAL';
      if (key.includes('OPERAC') || key.includes('PLANEAM')) return 'OPERACOES';
    } catch (err) {
      console.warn('Aviso ao ler sessão de departamento em GlobalProcurementBell:', err);
      return null;
    }
    return null;
  };

  const handleNotificationClick = async (n: WmsNotificationDto) => {
    if (!n.isRead) {
      try {
        await wmsApiClient.markNotificationRead(n.id);
        setNotifications((prev) =>
          prev.map((item) => (item.id === n.id ? { ...item, isRead: true } : item))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch (err: any) {
        setErrorMsg(err?.message || 'Erro ao marcar notificação como lida.');
      }
    }
    setOpen(false);

    const titleLower = n.title.toLowerCase();
    const actorDept = getCurrentActorDept();

    // 1. Chegou ao Armazém / Ciclo Concluído -> encaminhar para o departamento do operador ou fila do armazém
    if (titleLower.includes('chegou ao armazém') || titleLower.includes('ciclo concluído')) {
      if (actorDept && n.targetDepartments.includes(actorDept)) {
        const dest = mapDeptToModule(actorDept);
        if (dest) {
          onNavigateModule(dest[0], dest[1]);
          return;
        }
      }
      if (titleLower.includes('chegou ao armazém')) {
        onNavigateModule('armazem', 'operacoes_etapa3');
        return;
      }
    }

    // 2. Pago & Enviado / A Caminho do Armazém -> Doca do Armazém (Etapa 3)
    if (titleLower.includes('armazém') && n.targetDepartments.includes('ARMAZEM')) {
      onNavigateModule('armazem', 'operacoes_etapa3');
      return;
    }

    // 3. Novo pedido ou recusa -> destino por prioridade de departamentos alvo
    if (titleLower.includes('novo pedido') && n.targetDepartments.includes('COMERCIAL')) {
      onNavigateModule('comercial');
      return;
    }

    for (const dept of n.targetDepartments) {
      const dest = mapDeptToModule(dept);
      if (dest) {
        onNavigateModule(dest[0], dest[1]);
        return;
      }
    }

    onNavigateModule('comercial');
  };

  const handleReadAll = async () => {
    try {
      await wmsApiClient.markAllNotificationsRead();
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setErrorMsg(null);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Não foi possível marcar todas as notificações como lidas.');
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          fetchNotifications();
        }}
        title="Avisos de Compras, Pagamentos e Chegadas ao Armazém"
        className={`relative flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition cursor-pointer shadow-sm ${
          hasUnreadArrival
            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
            : hasUnreadUrgent
            ? 'border-rose-500/50 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
            : 'border-[#222731] bg-[#14171E] text-slate-300 hover:bg-[#1B202A] hover:text-white'
        }`}
      >
        <Bell className="h-4 w-4" />
        <span className="hidden lg:inline font-bold">Avisos</span>
        {unreadCount > 0 && (
          <span
            className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[10px] font-black ${
              hasUnreadArrival
                ? 'bg-emerald-400 text-slate-950'
                : hasUnreadUrgent
                ? 'bg-rose-500 text-white'
                : 'bg-cyan-400 text-slate-950'
            }`}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-[390px] max-w-[92vw] overflow-hidden rounded-2xl border border-[#263445] bg-[#101720] shadow-2xl z-50">
          <div className="flex items-center justify-between border-b border-[#1E2A38] bg-[#141D29] px-4 py-3">
            <div>
              <h4 className="text-xs font-bold text-white">
                Avisos de Compras &amp; Chegadas ao Armazém
              </h4>
              <p className="text-[11px] text-slate-400">
                {unreadCount} não lida(s) · Fluxo interdepartamental em tempo real
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleReadAll}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-cyan-400 hover:bg-[#1D2B3D] cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Marcar lidas
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="flex items-center justify-between gap-2 border-b border-rose-500/30 bg-rose-500/10 px-4 py-2 text-[11px] text-rose-200">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={fetchNotifications}
                className="shrink-0 font-bold text-rose-100 underline cursor-pointer"
              >
                Tentar novamente
              </button>
            </div>
          )}

          <div className="max-h-[420px] divide-y divide-[#1A2431] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Sem notificações de compras ou chegadas no momento.
              </div>
            ) : (
              notifications.map((n) => {
                const icon =
                  n.severity === 'SUCCESS' ? (
                    <PackageCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : n.severity === 'URGENT' ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                  ) : n.severity === 'WARNING' ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                  ) : (
                    <Info className="h-4 w-4 shrink-0 text-cyan-400" />
                  );

                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleNotificationClick(n)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#16202D] cursor-pointer ${
                      !n.isRead
                        ? n.severity === 'SUCCESS'
                          ? 'bg-emerald-500/10'
                          : n.severity === 'URGENT'
                          ? 'bg-rose-500/10'
                          : 'bg-cyan-500/5'
                        : 'bg-[#101720]'
                    }`}
                  >
                    <div className="mt-0.5">{icon}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-white">
                          {n.title}
                        </p>
                        {!n.isRead && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                        {n.message}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-slate-500">
                        {n.targetDepartments.join(' · ')} · {formatShortDate(n.createdAt)}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
