import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Search,
  Download,
  Filter,
  User,
  Clock,
  ArrowRight,
  Lock,
  Database,
  AlertTriangle,
  FileSpreadsheet,
} from 'lucide-react';
import { AuditModule, AuditSeverity, GlobalAuditLogEntry } from '../../types';
import { auditLogService } from '../../services/auditLogService';

interface AuditLogPanelProps {
  showToast?: (msg: string) => void;
}

const MODULE_LABELS: Record<AuditModule, string> = {
  COMERCIAL: 'Comercial & Pedidos',
  TARIFAS: 'Tarifas & Preços',
  PROFORMA_AGT: 'Proformas & Fiscal AGT',
  RH: 'Recursos Humanos',
  FOLHA_SALARIAL: 'Folha Salarial',
  CMMS: 'Oficina CMMS',
  ARMAZEM_WMS: 'Armazém & WMS',
  FROTA: 'Frota & Ativos',
  GOVERNANCA: 'Governação & Core',
};

const ACTION_LABELS: Record<GlobalAuditLogEntry['action'], string> = {
  CREATE: 'CRIAÇÃO',
  EDIT: 'EDIÇÃO',
  DELETE: 'ELIMINAÇÃO',
  APPROVE: 'APROVAÇÃO',
  STATUS_CHANGE: 'MUDANÇA ESTADO',
};

export const AuditLogPanel: React.FC<AuditLogPanelProps> = ({ showToast }) => {
  const [logs, setLogs] = useState<GlobalAuditLogEntry[]>(() => auditLogService.getAll());
  const [moduleFilter, setModuleFilter] = useState<AuditModule | 'TODOS'>('TODOS');
  const [severityFilter, setSeverityFilter] = useState<AuditSeverity | 'TODAS'>('TODAS');
  const [actorFilter, setActorFilter] = useState<string>('TODOS');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setLogs(auditLogService.getAll());
    const unsub = auditLogService.subscribe(() => {
      setLogs(auditLogService.getAll());
    });
    return unsub;
  }, []);

  const uniqueActors = useMemo(() => {
    const map = new Map<string, string>();
    logs.forEach((l) => {
      if (l.actor?.name) {
        map.set(l.actor.id || l.actor.name, `${l.actor.name} (${l.actor.employeeNumber || 'NX'})`);
      }
    });
    return Array.from(map.entries());
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return logs.filter((entry) => {
      if (moduleFilter !== 'TODOS' && entry.module !== moduleFilter) return false;
      if (severityFilter !== 'TODAS' && entry.severity !== severityFilter) return false;
      if (actorFilter !== 'TODOS' && (entry.actor?.id || entry.actor?.name) !== actorFilter) return false;

      if (!q) return true;
      const inHeader =
        entry.entityLabel.toLowerCase().includes(q) ||
        entry.entityType.toLowerCase().includes(q) ||
        entry.module.toLowerCase().includes(q) ||
        (entry.reason || '').toLowerCase().includes(q) ||
        entry.actor.name.toLowerCase().includes(q) ||
        entry.actor.employeeNumber.toLowerCase().includes(q);
      if (inHeader) return true;
      return entry.changes.some(
        (c) =>
          c.fieldLabel.toLowerCase().includes(q) ||
          c.oldValue.toLowerCase().includes(q) ||
          c.newValue.toLowerCase().includes(q)
      );
    });
  }, [logs, moduleFilter, severityFilter, actorFilter, searchQuery]);

  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    return {
      total: logs.length,
      critical: logs.filter((l) => l.severity === 'CRITICAL').length,
      sensitive: logs.filter((l) => l.severity === 'SENSITIVE').length,
      today: logs.filter((l) => l.timestamp?.startsWith(todayStr)).length,
      actors: uniqueActors.length,
    };
  }, [logs, uniqueActors]);

  const handleExportCsv = () => {
    const csv = auditLogService.exportCsv(filteredLogs);
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NEXXUS-Auditoria-AntiFraude-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast?.(`✓ Exportados ${filteredLogs.length} registos de auditoria em CSV.`);
  };

  const getSeverityBadge = (sev: AuditSeverity) => {
    if (sev === 'CRITICAL') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 font-mono text-[10px] font-bold uppercase">
          <AlertTriangle className="h-3 w-3" /> Crítico
        </span>
      );
    }
    if (sev === 'SENSITIVE') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono text-[10px] font-bold uppercase">
          <ShieldAlert className="h-3 w-3" /> Sensível
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/35 font-mono text-[10px] font-bold uppercase">
        <ShieldCheck className="h-3 w-3" /> Normal
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Banner Imutabilidade Anti-Fraude */}
      <div className="rounded-xl border border-amber-500/35 bg-[#141720] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-white">
                Registo Forense &amp; Auditoria Imutável (Anti-Fraude)
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono text-[10px] font-bold">
                <Database className="h-3 w-3" /> Firestore `auditLogs` + Backup Local
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Todas as edições de tarifas, descontos, pedidos comerciais, salários, IBANs, ordens de trabalho CMMS e stock/preços de armazém são gravadas automaticamente em modo <strong className="text-slate-200">somente leitura (append-only)</strong> com autor, data/hora exata, valores anteriores → novos e justificação.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs transition cursor-pointer shrink-0 shadow-lg"
        >
          <Download className="h-4 w-4" />
          <span>Exportar CSV ({filteredLogs.length})</span>
        </button>
      </div>

      {/* KPIs de Auditoria */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono text-xs">
        <div className="rounded-xl border border-[#222731] bg-[#151820] p-3.5 text-center">
          <span className="text-[10px] text-slate-400 uppercase block">Total de Registos</span>
          <strong className="text-xl text-white mt-1 block">{stats.total}</strong>
        </div>
        <div className="rounded-xl border border-rose-500/35 bg-rose-950/20 p-3.5 text-center">
          <span className="text-[10px] text-rose-300 uppercase block">Alertas Críticos</span>
          <strong className="text-xl text-rose-400 mt-1 block">{stats.critical}</strong>
        </div>
        <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-3.5 text-center">
          <span className="text-[10px] text-amber-300 uppercase block">Alterações Sensíveis</span>
          <strong className="text-xl text-amber-400 mt-1 block">{stats.sensitive}</strong>
        </div>
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-3.5 text-center">
          <span className="text-[10px] text-emerald-300 uppercase block">Registos Hoje</span>
          <strong className="text-xl text-emerald-400 mt-1 block">{stats.today}</strong>
        </div>
        <div className="rounded-xl border border-[#222731] bg-[#151820] p-3.5 text-center">
          <span className="text-[10px] text-slate-400 uppercase block">Utilizadores Auditados</span>
          <strong className="text-xl text-sky-400 mt-1 block">{stats.actors}</strong>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="rounded-xl border border-[#222731] bg-[#12151B] p-4 flex flex-col lg:flex-row items-stretch lg:items-center gap-3 text-xs font-mono">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar por utilizador, campo, valor anterior/novo, entidade ou motivo..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0B0D10] border border-[#262E3D] text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 font-sans"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-slate-400 hidden sm:inline" />
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value as AuditModule | 'TODOS')}
            className="px-3 py-2 rounded-lg bg-[#0B0D10] border border-[#262E3D] text-slate-200"
          >
            <option value="TODOS">Todos os Módulos</option>
            {(Object.keys(MODULE_LABELS) as AuditModule[]).map((m) => (
              <option key={m} value={m}>
                {MODULE_LABELS[m]}
              </option>
            ))}
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as AuditSeverity | 'TODAS')}
            className="px-3 py-2 rounded-lg bg-[#0B0D10] border border-[#262E3D] text-slate-200"
          >
            <option value="TODAS">Todas Severidades</option>
            <option value="CRITICAL">Apenas Críticos</option>
            <option value="SENSITIVE">Apenas Sensíveis</option>
            <option value="NORMAL">Apenas Normais</option>
          </select>

          <select
            value={actorFilter}
            onChange={(e) => setActorFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#0B0D10] border border-[#262E3D] text-slate-200 max-w-[220px]"
          >
            <option value="TODOS">Todos os Utilizadores</option>
            {uniqueActors.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>

          {(moduleFilter !== 'TODOS' || severityFilter !== 'TODAS' || actorFilter !== 'TODOS' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setModuleFilter('TODOS');
                setSeverityFilter('TODAS');
                setActorFilter('TODOS');
                setSearchQuery('');
              }}
              className="px-3 py-2 rounded-lg bg-[#1A202C] hover:bg-[#232B3A] text-slate-300 cursor-pointer"
            >
              Limpar
            </button>
          )}
        </div>
      </div>

      {/* Linha do Tempo Forense de Alterações */}
      <div className="space-y-3">
        {filteredLogs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#262E3D] bg-[#12151B] p-10 text-center text-slate-400 text-xs space-y-2">
            <FileSpreadsheet className="h-8 w-8 mx-auto text-slate-600" />
            <p>Nenhum registo de auditoria encontrado para os filtros aplicados.</p>
          </div>
        ) : (
          filteredLogs.map((entry) => (
            <div
              key={entry.id}
              className={`rounded-xl border p-4 space-y-3 transition ${
                entry.severity === 'CRITICAL'
                  ? 'border-rose-500/40 bg-[#171117]'
                  : entry.severity === 'SENSITIVE'
                  ? 'border-amber-500/35 bg-[#15151B]'
                  : 'border-[#222731] bg-[#12151B]'
              }`}
            >
              {/* Cabeçalho do Registo */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  {getSeverityBadge(entry.severity)}
                  <span className="px-2 py-0.5 rounded bg-[#1B2230] border border-[#2C3649] text-slate-200 font-mono text-[10px] font-bold">
                    {MODULE_LABELS[entry.module] || entry.module}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-800/80 text-slate-300 font-mono text-[10px]">
                    {ACTION_LABELS[entry.action] || entry.action}
                  </span>
                  <strong className="text-white text-xs font-sans">{entry.entityLabel}</strong>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 shrink-0">
                  <Clock className="h-3.5 w-3.5 text-slate-500" />
                  <span>{new Date(entry.timestamp).toLocaleString('pt-AO')}</span>
                </div>
              </div>

              {/* Quem alterou */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <div className="flex flex-wrap items-center gap-2 text-slate-300">
                  <User className="h-3.5 w-3.5 text-amber-400" />
                  <strong className="text-white font-sans">{entry.actor.name}</strong>
                  <span className="px-1.5 py-0.5 rounded bg-[#0B0D10] border border-[#262E3D] text-amber-300 text-[10px]">
                    {entry.actor.employeeNumber}
                  </span>
                  <span className="text-slate-400 font-sans">
                    {entry.actor.roleTitle} · {entry.actor.department}
                  </span>
                </div>
                <span className="text-[10px] text-slate-500">ID: {entry.id}</span>
              </div>

              {/* Diffs Campo a Campo (Antes → Depois) */}
              {entry.changes && entry.changes.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {entry.changes.map((chg, idx) => (
                    <div
                      key={`${entry.id}-chg-${idx}`}
                      className="rounded-lg border border-[#232A38] bg-[#0C0F14] px-3 py-2 text-xs font-mono flex flex-col gap-1"
                    >
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                        {chg.fieldLabel}
                      </span>
                      <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-300 line-through decoration-rose-400/70 break-all">
                          {chg.oldValue}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold break-all">
                          {chg.newValue}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Justificação / Motivo */}
              {entry.reason && (
                <div className="rounded-lg bg-[#0E1219] border border-[#212936] px-3 py-2 text-xs text-slate-300 font-sans">
                  <span className="text-[10px] font-mono uppercase text-amber-400 font-bold mr-2">
                    Motivo Registado:
                  </span>
                  <span>{entry.reason}</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
