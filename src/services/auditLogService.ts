/**
 * NEXXUS Global Audit Log & Anti-Fraud Service
 * Registo imutável (append-only) de todas as alterações críticas e operacionais:
 * - O que mudou (campo, valor anterior → novo valor)
 * - Quem alterou (ID, nome, cargo, departamento)
 * - Quando alterou (timestamp ISO)
 * - Motivo / Justificação e nível de risco (NORMAL | SENSITIVE | CRITICAL)
 * Persistido em localStorage + Firestore (coleção `auditLogs`) para auditoria no Dashboard Executivo.
 */

import {
  AuditLogChange,
  AuditModule,
  AuditSeverity,
  GlobalAuditLogEntry,
  NexxusUser,
} from '../types';
import { AUTH_STORAGE_KEY } from '../data/usersData';
import { dbFirestore } from './firebase';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';

const AUDIT_STORAGE_KEY = 'NEXXUS_GLOBAL_AUDIT_LOG_V1';
const COLLECTION_NAME = 'auditLogs';
const MAX_LOCAL_LOGS = 500;

const SENSITIVE_FIELD_HINTS = [
  'price',
  'preco',
  'freight',
  'frete',
  'rate',
  'tarifa',
  'discount',
  'desconto',
  'salary',
  'salario',
  'iban',
  'bank',
  'cost',
  'custo',
  'stock',
  'amount',
  'total',
  'bonus',
  'premio',
  'allowance',
  'subsidio',
  'net',
  'gross',
  'pin',
  'role',
  'access',
];

function formatAuditValue(val: unknown): string {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Sim' : 'Não';
  if (typeof val === 'number') {
    return Number.isInteger(val)
      ? val.toLocaleString('pt-AO')
      : val.toLocaleString('pt-AO', { maximumFractionDigits: 2 });
  }
  if (Array.isArray(val)) {
    return val.length === 0 ? '[]' : val.map((v) => (typeof v === 'object' ? JSON.stringify(v) : String(v))).join(', ');
  }
  if (typeof val === 'object') {
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }
  return String(val);
}

export function resolveCurrentSessionActor(explicitActor?: Partial<NexxusUser> | null): GlobalAuditLogEntry['actor'] {
  if (explicitActor && explicitActor.name) {
    return {
      id: explicitActor.id || 'session-user',
      employeeNumber: explicitActor.employeeNumber || 'NX-USER',
      name: explicitActor.name,
      role: explicitActor.role || 'operador',
      roleTitle: explicitActor.roleTitle || 'Operador ERP',
      department: explicitActor.department || 'Operações',
    };
  }
  try {
    const raw = sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        id: parsed.id || 'session-user',
        employeeNumber: parsed.employeeNumber || 'NX-USER',
        name: parsed.name || 'Utilizador Autenticado',
        role: parsed.role || 'operador',
        roleTitle: parsed.roleTitle || 'Utilizador ERP',
        department: parsed.department || 'Geral',
      };
    }
  } catch {
    // Ignore sessionStorage errors
  }
  return {
    id: 'system-operator',
    employeeNumber: 'SYS-000',
    name: 'Operador em Sessão',
    role: 'operador',
    roleTitle: 'Utilizador ERP',
    department: 'NEXXUS ERP',
  };
}

export function computeFieldDiffs<T extends Record<string, any>>(
  before: Partial<T> | null | undefined,
  after: Partial<T>,
  fieldLabels: Record<string, string>
): AuditLogChange[] {
  const changes: AuditLogChange[] = [];
  const prev = before || {};

  for (const [field, fieldLabel] of Object.entries(fieldLabels)) {
    if (!(field in after)) continue;
    const oldRaw = (prev as any)[field];
    const newRaw = (after as any)[field];
    const oldFmt = formatAuditValue(oldRaw);
    const newFmt = formatAuditValue(newRaw);
    if (oldFmt !== newFmt) {
      changes.push({
        field,
        fieldLabel,
        oldValue: oldFmt,
        newValue: newFmt,
      });
    }
  }
  return changes;
}

function classifySeverity(
  module: AuditModule,
  action: GlobalAuditLogEntry['action'],
  changes: AuditLogChange[]
): AuditSeverity {
  if (action === 'DELETE') return 'CRITICAL';

  const hasFinancialOrSalaryField = changes.some((c) => {
    const k = `${c.field} ${c.fieldLabel}`.toLowerCase();
    return (
      k.includes('salary') ||
      k.includes('salário') ||
      k.includes('salario') ||
      k.includes('iban') ||
      k.includes('desconto') ||
      k.includes('discount') ||
      k.includes('liquido') ||
      k.includes('líquido') ||
      k.includes('pin') ||
      k.includes('acesso') ||
      k.includes('pmp') ||
      k.includes('custo') ||
      k.includes('frete') ||
      k.includes('tarifa') ||
      k.includes('total')
    );
  });

  if (
    hasFinancialOrSalaryField &&
    (module === 'TARIFAS' || module === 'FOLHA_SALARIAL' || module === 'COMERCIAL' || module === 'ARMAZEM_WMS' || module === 'CMMS')
  ) {
    return changes.some((c) => {
      const k = `${c.field} ${c.fieldLabel}`.toLowerCase();
      return k.includes('iban') || k.includes('salario') || k.includes('salário') || k.includes('desconto') || k.includes('discount') || k.includes('stock');
    })
      ? 'CRITICAL'
      : 'SENSITIVE';
  }

  const hasAnySensitive = changes.some((c) => {
    const k = c.field.toLowerCase();
    return SENSITIVE_FIELD_HINTS.some((hint) => k.includes(hint));
  });

  return hasAnySensitive ? 'SENSITIVE' : 'NORMAL';
}

const INITIAL_AUDIT_LOGS: GlobalAuditLogEntry[] = [
  {
    id: 'aud-seed-001',
    timestamp: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    module: 'TARIFAS',
    action: 'EDIT',
    entityType: 'PricingConfig',
    entityId: 'pricing_matrix',
    entityLabel: 'Matriz Global de Tarifas & Combustível',
    changes: [
      { field: 'baseRatePerKm', fieldLabel: 'Tarifa Base (Kz/km)', oldValue: '1 800', newValue: '1 850' },
      { field: 'fuelSurchargeRate', fieldLabel: 'Sobretaxa Combustível (Kz/km)', oldValue: '520', newValue: '550' },
    ],
    reason: 'Ajuste periódico devido à variação do preço de mercado do gasóleo e peças.',
    severity: 'SENSITIVE',
    actor: {
      id: 'user-dir-eliseu',
      employeeNumber: 'NX-001',
      name: 'Eliseu Makai',
      role: 'diretor_geral',
      roleTitle: 'Diretor Geral Executivo',
      department: 'Direção Executiva',
    },
  },
];

class AuditLogService {
  private logs: GlobalAuditLogEntry[] = [];
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadFromStorage();
    this.initFirestoreSync().catch((err) => {
      console.debug('AuditLogService Firestore sync notice:', err);
    });
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((cb) => {
      try {
        cb();
      } catch (err) {
        console.warn('AuditLogService listener error:', err);
      }
    });
  }

  private loadFromStorage() {
    try {
      const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.logs = parsed;
          return;
        }
      }
    } catch {
      // Ignore storage error
    }
    this.logs = [...INITIAL_AUDIT_LOGS];
    this.saveToStorage();
  }

  private saveToStorage() {
    try {
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(this.logs.slice(0, MAX_LOCAL_LOGS)));
    } catch (err) {
      console.warn('AuditLogService localStorage warning:', err);
    }
  }

  private async initFirestoreSync() {
    try {
      const q = query(
        collection(dbFirestore, COLLECTION_NAME),
        orderBy('timestamp', 'desc'),
        limit(200)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const remoteLogs = snap.docs.map((d) => d.data() as GlobalAuditLogEntry);
        const mergedMap = new Map<string, GlobalAuditLogEntry>();
        [...remoteLogs, ...this.logs].forEach((entry) => {
          if (entry && entry.id) mergedMap.set(entry.id, entry);
        });
        this.logs = Array.from(mergedMap.values())
          .sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''))
          .slice(0, MAX_LOCAL_LOGS);
        this.saveToStorage();
        this.notify();
      } else if (this.logs.length > 0) {
        // Persist seed log once so Firestore collection is initialized
        const first = this.logs[0];
        await setDoc(doc(dbFirestore, COLLECTION_NAME, first.id), JSON.parse(JSON.stringify(first)), { merge: true });
      }
    } catch (err) {
      console.debug('AuditLogService cloud read fallback:', err);
    }
  }

  public getAll(): GlobalAuditLogEntry[] {
    return [...this.logs];
  }

  /**
   * Regista uma alteração de forma imutável (local + Firestore).
   * Se `changes` estiver vazio em modo EDIT, não grava ruído.
   */
  public recordChange(params: {
    module: AuditModule;
    action: GlobalAuditLogEntry['action'];
    entityType: string;
    entityId: string;
    entityLabel: string;
    changes: AuditLogChange[];
    reason?: string;
    severity?: AuditSeverity;
    actor?: Partial<NexxusUser> | null;
  }): GlobalAuditLogEntry | null {
    if (params.action === 'EDIT' && params.changes.length === 0) {
      return null;
    }

    const entry: GlobalAuditLogEntry = {
      id: `aud-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      module: params.module,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      entityLabel: params.entityLabel,
      changes: params.changes,
      reason: params.reason?.trim() || undefined,
      severity: params.severity || classifySeverity(params.module, params.action, params.changes),
      actor: resolveCurrentSessionActor(params.actor),
    };

    this.logs.unshift(entry);
    if (this.logs.length > MAX_LOCAL_LOGS) {
      this.logs = this.logs.slice(0, MAX_LOCAL_LOGS);
    }
    this.saveToStorage();
    this.notify();

    // Persistência imediata no Firestore (append-only)
    setDoc(
      doc(dbFirestore, COLLECTION_NAME, entry.id),
      JSON.parse(JSON.stringify(entry)),
      { merge: true }
    ).catch((err) => {
      console.warn('Aviso ao gravar registo de auditoria no Firestore:', err);
    });

    return entry;
  }

  public exportCsv(entries: GlobalAuditLogEntry[]): string {
    const header = [
      'ID',
      'Data/Hora',
      'Severidade',
      'Modulo',
      'Acao',
      'Entidade',
      'Registo',
      'Utilizador',
      'ID Funcionario',
      'Cargo',
      'Alteracoes (Antes -> Depois)',
      'Motivo',
    ].join(';');

    const rows = entries.map((e) => {
      const diffText = e.changes
        .map((c) => `${c.fieldLabel}: ${c.oldValue} -> ${c.newValue}`)
        .join(' | ');
      const esc = (s: string) => `"${String(s || '').replace(/"/g, '""')}"`;
      return [
        esc(e.id),
        esc(new Date(e.timestamp).toLocaleString('pt-AO')),
        esc(e.severity),
        esc(e.module),
        esc(e.action),
        esc(e.entityType),
        esc(e.entityLabel),
        esc(e.actor.name),
        esc(e.actor.employeeNumber),
        esc(e.actor.roleTitle),
        esc(diffText),
        esc(e.reason || ''),
      ].join(';');
    });

    return [header, ...rows].join('\n');
  }
}

export const auditLogService = new AuditLogService();
