/**
 * NEXXUS — Configuração da Empresa & Arranque "Dia 1" (Modo Produção vs Demonstração)
 * Permite ao comprador configurar Razão Social, Nome Comercial, NIF, Morada, IBAN,
 * Série Fiscal AGT e Logotipo, persistindo em localStorage + Firestore (`companyConfig/primary`)
 * com registo imutável no Audit Log.
 */

import { doc, getDoc, setDoc } from 'firebase/firestore';
import { dbFirestore } from './firebase';
import { db } from './storage';
import { auditLogService, computeFieldDiffs, resolveCurrentSessionActor } from './auditLogService';
import { AgtCompanyProfile, NexxusUser } from '../types';

export type OperationalDataMode = 'DEMO' | 'PRODUCTION';

export interface CompanyProfileConfig {
  companyName: string;
  tradeName: string;
  nif: string;
  address: string;
  city: string;
  province: string;
  phone: string;
  email: string;
  bankName: string;
  iban: string;
  agtSeriesPrefix: string;
  agtSoftwareCert: string;
  commercialRegistry: string;
  logoDataUrl?: string;
  mode: OperationalDataMode;
  configuredAt: string;
  updatedBy: string;
}

const STORAGE_KEY = 'NEXXUS_COMPANY_CONFIG_V1';
const COLLECTION_NAME = 'companyConfig';
const DOC_ID = 'primary';

export const DEFAULT_COMPANY_CONFIG: CompanyProfileConfig = {
  companyName: 'NEXXUS LOGÍSTICA & TRANSPORTES ANGOLA, S.A.',
  tradeName: 'NEXXUS·LOGÍSTICA',
  nif: '5417088921',
  address: 'Via Expressa Fidel Castro, Km 14, Viana',
  city: 'Luanda',
  province: 'Luanda',
  phone: '+244 923 400 800',
  email: 'geral@nexxustransportes.ao',
  bankName: 'BAI — Banco Angolano de Investimentos',
  iban: 'AO06 0040 0000 1234 5678 9012 3',
  agtSeriesPrefix: 'NX2026',
  agtSoftwareCert: '048/AGT/2026',
  commercialRegistry: 'Conservatória do Registo Comercial de Luanda n.º 4819-22',
  logoDataUrl: '',
  mode: 'DEMO',
  configuredAt: new Date().toISOString(),
  updatedBy: 'Sistema Inicial',
};

const FIELD_LABELS: Record<string, string> = {
  companyName: 'Razão Social',
  tradeName: 'Nome Comercial',
  nif: 'NIF Angolano',
  address: 'Morada / Sede',
  city: 'Cidade',
  province: 'Província',
  phone: 'Telefone',
  email: 'E-mail Institucional',
  bankName: 'Banco Principal',
  iban: 'IBAN (Pagamentos)',
  agtSeriesPrefix: 'Prefixo Série AGT',
  agtSoftwareCert: 'Certificação Software AGT',
  commercialRegistry: 'Registo Comercial',
  mode: 'Modo de Operação',
};

class CompanyConfigService {
  private config: CompanyProfileConfig = { ...DEFAULT_COMPANY_CONFIG };
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadFromStorage();
    this.syncFromCloud().catch((err) => {
      console.debug('CompanyConfigService cloud sync notice:', err);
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
        console.warn('CompanyConfigService listener error:', err);
      }
    });
  }

  private loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          this.config = { ...DEFAULT_COMPANY_CONFIG, ...parsed };
          return;
        }
      }
    } catch {
      // Fallback to defaults
    }
    this.config = { ...DEFAULT_COMPANY_CONFIG };
    this.saveToStorage();
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
    } catch (err) {
      console.warn('CompanyConfigService localStorage warning:', err);
    }
  }

  private async syncFromCloud() {
    try {
      const ref = doc(dbFirestore, COLLECTION_NAME, DOC_ID);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const remote = snap.data() as Partial<CompanyProfileConfig>;
        this.config = { ...DEFAULT_COMPANY_CONFIG, ...this.config, ...remote };
        this.saveToStorage();
        this.notify();
      } else {
        await setDoc(ref, JSON.parse(JSON.stringify(this.config)), { merge: true });
      }
    } catch (err) {
      console.debug('CompanyConfigService Firestore read fallback:', err);
    }
  }

  private persistToCloud() {
    const ref = doc(dbFirestore, COLLECTION_NAME, DOC_ID);
    setDoc(ref, JSON.parse(JSON.stringify(this.config)), { merge: true }).catch((err) => {
      console.warn('CompanyConfigService Firestore write notice:', err);
    });
  }

  public getConfig(): CompanyProfileConfig {
    return { ...this.config };
  }

  public getAgtCompanyProfile(): AgtCompanyProfile {
    const c = this.config;
    return {
      companyName: c.companyName || DEFAULT_COMPANY_CONFIG.companyName,
      tradeName: c.tradeName || DEFAULT_COMPANY_CONFIG.tradeName,
      taxRegistrationNumber: c.nif || DEFAULT_COMPANY_CONFIG.nif,
      address: {
        street: c.address || DEFAULT_COMPANY_CONFIG.address,
        city: c.city || DEFAULT_COMPANY_CONFIG.city,
        province: c.province || DEFAULT_COMPANY_CONFIG.province,
        country: 'AO',
      },
      commercialRegistry: c.commercialRegistry || DEFAULT_COMPANY_CONFIG.commercialRegistry,
      shareCapitalAoa: 250000000,
      vatRegime: 'GERAL',
      agtSoftwareCertNumber: c.agtSoftwareCert || DEFAULT_COMPANY_CONFIG.agtSoftwareCert,
      agtSoftwareCertKey: 'RSA-SHA256-NEXXUS-AGT-PROD-2026',
      bnaExchangeRateEurToAoa: 945.5,
      bnaExchangeRateUsdToAoa: 890.2,
    };
  }

  public updateConfig(
    updates: Partial<CompanyProfileConfig>,
    reason?: string,
    actor?: Partial<NexxusUser> | null
  ): CompanyProfileConfig {
    const before = { ...this.config };
    const resolvedActor = resolveCurrentSessionActor(actor);

    const next: CompanyProfileConfig = {
      ...this.config,
      ...updates,
      configuredAt: new Date().toISOString(),
      updatedBy: resolvedActor.name,
    };

    const changes = computeFieldDiffs(before, next, FIELD_LABELS);
    if (updates.logoDataUrl !== undefined && updates.logoDataUrl !== before.logoDataUrl) {
      changes.push({
        field: 'logoDataUrl',
        fieldLabel: 'Logotipo Corporativo',
        oldValue: before.logoDataUrl ? 'Logotipo anterior' : 'Sem logotipo',
        newValue: updates.logoDataUrl ? 'Novo logotipo carregado' : 'Logotipo removido',
      });
    }

    this.config = next;
    this.saveToStorage();
    this.persistToCloud();
    this.notify();

    if (changes.length > 0) {
      auditLogService.recordChange({
        module: 'GOVERNANCA',
        action: 'EDIT',
        entityType: 'CompanyConfig',
        entityId: DOC_ID,
        entityLabel: `Identidade & Dados Fiscais (${next.tradeName})`,
        changes,
        reason: reason?.trim() || 'Atualização de dados fiscais e identidade da empresa.',
        actor,
      });
    }

    return this.getConfig();
  }

  /**
   * Arranque "Dia 1" (Modo Produção): limpa registos fictícios de demonstração
   * mantendo a configuração da empresa, o Audit Log imutável e a sessão do Administrador.
   */
  public startCleanProductionMode(
    options: { keepFleetAndDrivers?: boolean; clearWarehouseDemo?: boolean },
    reason: string,
    actor?: Partial<NexxusUser> | null
  ): CompanyProfileConfig {
    const prevMode = this.config.mode;
    const resolvedActor = resolveCurrentSessionActor(actor);

    db.startCleanProductionBase({ keepFleetAndDrivers: options.keepFleetAndDrivers });

    if (options.clearWarehouseDemo) {
      try {
        localStorage.removeItem('NEXXUS_WMS_ITEMS_V1');
        localStorage.removeItem('NEXXUS_WMS_MOVEMENTS_V1');
      } catch {
        // Ignore storage error
      }
    }

    this.config = {
      ...this.config,
      mode: 'PRODUCTION',
      configuredAt: new Date().toISOString(),
      updatedBy: resolvedActor.name,
    };
    this.saveToStorage();
    this.persistToCloud();
    this.notify();

    auditLogService.recordChange({
      module: 'GOVERNANCA',
      action: 'STATUS_CHANGE',
      entityType: 'SystemMode',
      entityId: 'day1-production-init',
      entityLabel: `Arranque Dia 1 — Base Limpa (${this.config.tradeName})`,
      changes: [
        {
          field: 'mode',
          fieldLabel: 'Modo Operacional',
          oldValue: prevMode,
          newValue: 'PRODUCTION',
        },
        {
          field: 'keepFleetAndDrivers',
          fieldLabel: 'Frota/Motoristas Demo',
          oldValue: 'Ativos',
          newValue: options.keepFleetAndDrivers ? 'Mantidos para edição' : 'Limpos (Base 100% vazia)',
        },
      ],
      reason: reason.trim() || 'Inicialização de produção (Dia 1) após configuração da empresa.',
      severity: 'CRITICAL',
      actor,
    });

    return this.getConfig();
  }

  public restoreDemoData(actor?: Partial<NexxusUser> | null): CompanyProfileConfig {
    const prevMode = this.config.mode;
    const resolvedActor = resolveCurrentSessionActor(actor);

    db.resetToFactorySeeds();

    this.config = {
      ...this.config,
      mode: 'DEMO',
      configuredAt: new Date().toISOString(),
      updatedBy: resolvedActor.name,
    };
    this.saveToStorage();
    this.persistToCloud();
    this.notify();

    auditLogService.recordChange({
      module: 'GOVERNANCA',
      action: 'STATUS_CHANGE',
      entityType: 'SystemMode',
      entityId: 'demo-restore',
      entityLabel: 'Restauro de Dados de Demonstração (Angola)',
      changes: [
        {
          field: 'mode',
          fieldLabel: 'Modo Operacional',
          oldValue: prevMode,
          newValue: 'DEMO',
        },
      ],
      reason: 'Reposição de dados de demonstração para apresentação comercial ou formação.',
      severity: 'SENSITIVE',
      actor,
    });

    return this.getConfig();
  }
}

export const companyConfigService = new CompanyConfigService();
