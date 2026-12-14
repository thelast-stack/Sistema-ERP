/**
 * NEXXUS HR Director Strategic Service
 * Gestão Estratégica de Recursos Humanos para o Gabinete do Diretor de RH:
 * - Recrutamento & Seleção (Pipeline de Vagas + Orçamento Salarial)
 * - Avaliação de Desempenho (KPIs, Pontuação, Recomendações de Promoção/Bónus)
 * - Formação & Certificações Obrigatórias (CAM, ADR, HST, CMMS, Gestão)
 * Todas as criações e edições são persistidas em localStorage + Firestore e registadas no Audit Log.
 */

import {
  HrJobOpening,
  HrPerformanceReview,
  HrTrainingRecord,
  NexxusUser,
} from '../types';
import { dbFirestore } from './firebase';
import { collection, doc, getDocs, setDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { auditLogService, computeFieldDiffs } from './auditLogService';
import { employeeService } from './employeeService';

const KEY_JOBS = 'NEXXUS_HR_JOBS_V1';
const KEY_REVIEWS = 'NEXXUS_HR_REVIEWS_V1';
const KEY_TRAININGS = 'NEXXUS_HR_TRAININGS_V1';

const INITIAL_JOBS: HrJobOpening[] = [
  {
    id: 'job-001',
    title: 'Motorista Pesados Longo Curso (C+E · ADR)',
    department: 'Motoristas & Transporte',
    location: 'Luanda / Corredor Lobito-Saurimo',
    contractType: 'TERMO_CERTO',
    salaryMinAoa: 420000,
    salaryMaxAoa: 520000,
    vacanciesCount: 3,
    applicantsCount: 14,
    priority: 'URGENTE',
    status: 'ENTREVISTAS',
    openedAt: '2026-10-12',
    hiringManager: 'Carlos Bento (Operações)',
    notes: 'Obrigatório CAM válido, experiência em cisternas ADR e condução defensiva.',
  },
  {
    id: 'job-002',
    title: 'Mecânico Eletricista Pesados (Diagnóstico OBD/CANbus)',
    department: 'Oficina & Manutenção Pesados',
    location: 'Base Oficina Viana — Luanda',
    contractType: 'INDETERMINADO',
    salaryMinAoa: 480000,
    salaryMaxAoa: 620000,
    vacanciesCount: 1,
    applicantsCount: 6,
    priority: 'ALTA',
    status: 'PROPOSTA',
    openedAt: '2026-10-20',
    hiringManager: 'Eng. Mário Silva (CMMS)',
    notes: 'Domínio de sistemas Volvo Tech Tool e Scania SDP3.',
  },
  {
    id: 'job-003',
    title: 'Analista de Controlo de Gestão & Faturação AGT',
    department: 'Comercial & Vendas',
    location: 'Sede Talatona — Luanda',
    contractType: 'INDETERMINADO',
    salaryMinAoa: 550000,
    salaryMaxAoa: 680000,
    vacanciesCount: 1,
    applicantsCount: 19,
    priority: 'NORMAL',
    status: 'ABERTA',
    openedAt: '2026-11-01',
    hiringManager: 'Bruno Fernandes (Comercial)',
    notes: 'Experiência em SAF-T Angola, retenções na fonte e contas correntes corporativas.',
  },
];

const INITIAL_REVIEWS: HrPerformanceReview[] = [
  {
    id: 'rev-001',
    employeeId: 'user-mot-tiago',
    employeeName: 'Tiago Manuel Ferreira',
    employeeNumber: 'MOT-001',
    department: 'Motoristas & Transporte',
    period: '2026-S2',
    reviewerName: 'Carlos Bento',
    overallScore: 93,
    punctualityScore: 96,
    productivityScore: 92,
    safetyComplianceScore: 91,
    recommendation: 'BONUS',
    strengths: 'Zero sinistros nos últimos 12 meses, excelente economia de combustível na EN100.',
    improvementPlan: 'Reforçar registo imediato de POD fotográfico no terminal móvel.',
    reviewedAt: '2026-11-02',
  },
  {
    id: 'rev-002',
    employeeId: 'user-tech-carlos-pires',
    employeeName: 'Carlos Pires',
    employeeNumber: 'MEC-002',
    department: 'Oficina & Manutenção Pesados',
    period: '2026-S2',
    reviewerName: 'Eng. Mário Silva',
    overallScore: 95,
    punctualityScore: 94,
    productivityScore: 97,
    safetyComplianceScore: 94,
    recommendation: 'PROMOCAO',
    strengths: 'Reduziu em 28% o tempo médio de reparação (MTTR) de sistemas pneumáticos EBS/APU.',
    improvementPlan: 'Formação em liderança técnica de equipa para assumir turno noturno.',
    reviewedAt: '2026-11-04',
  },
  {
    id: 'rev-003',
    employeeId: 'user-com-bruno',
    employeeName: 'Bruno Fernandes',
    employeeNumber: 'COM-001',
    department: 'Comercial & Vendas',
    period: '2026-S2',
    reviewerName: 'Eliseu Makai',
    overallScore: 89,
    punctualityScore: 92,
    productivityScore: 88,
    safetyComplianceScore: 87,
    recommendation: 'MANTER',
    strengths: 'Boa taxa de conversão de contratos anuais com Sonangol e Refriango.',
    improvementPlan: 'Reduzir prazo médio de recebimento (PMR) em clientes de conta corrente.',
    reviewedAt: '2026-11-05',
  },
];

const INITIAL_TRAININGS: HrTrainingRecord[] = [
  {
    id: 'trn-001',
    employeeId: 'user-mot-tiago',
    employeeName: 'Tiago Manuel Ferreira',
    employeeNumber: 'MOT-001',
    courseTitle: 'Renovação CAM + Condução Defensiva & Mercadorias Perigosas (ADR)',
    category: 'CAM_CONDUCAO',
    provider: 'INATRO / Academia Rodoviária de Angola',
    completionDate: '2025-11-20',
    expiryDate: '2026-11-20',
    costAoa: 185000,
    status: 'A_EXPIRAR',
    certificateCode: 'CAM-AO-2025-8841',
  },
  {
    id: 'trn-002',
    employeeId: 'user-mario',
    employeeName: 'Eng. Mário Silva',
    employeeNumber: 'MEC-001',
    courseTitle: 'Diagnóstico Avançado Volvo FH Euro 5/6 & Gestão CMMS',
    category: 'TECNICA_CMMS',
    provider: 'AutoSueco Training Center Luanda',
    completionDate: '2026-03-15',
    expiryDate: '2028-03-15',
    costAoa: 420000,
    status: 'CONCLUIDA',
    certificateCode: 'AS-CMMS-2026-014',
  },
  {
    id: 'trn-003',
    employeeId: 'user-rh-nair',
    employeeName: 'Dra. Nair Cassoma',
    employeeNumber: 'RH-001',
    courseTitle: 'Atualização Lei Geral do Trabalho (LGT 12/23) & IRT Grupo A',
    category: 'GESTAO_COMERCIAL',
    provider: 'Instituto de Estudos Laborais de Luanda',
    completionDate: '2026-05-10',
    expiryDate: '2027-05-10',
    costAoa: 145000,
    status: 'CONCLUIDA',
    certificateCode: 'LGT-1223-2026-091',
  },
  {
    id: 'trn-004',
    employeeId: 'user-aux-antonio',
    employeeName: 'António Kapita',
    employeeNumber: 'AUX-001',
    courseTitle: 'Higiene, Segurança no Trabalho (HST) & Movimentação de Cargas Pesadas',
    category: 'SEGURANCA_HST',
    provider: 'Centro HST Viana',
    completionDate: '2026-11-25',
    expiryDate: '2027-11-25',
    costAoa: 65000,
    status: 'AGENDADA',
  },
];

class HrDirectorService {
  private jobs: HrJobOpening[] = [];
  private reviews: HrPerformanceReview[] = [];
  private trainings: HrTrainingRecord[] = [];
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadFromStorage();
    this.initFirestoreSync().catch((err) => console.debug('HrDirectorService cloud notice:', err));
  }

  public subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private notify() {
    this.listeners.forEach((cb) => {
      try { cb(); } catch (err) { console.warn('HrDirectorService listener error:', err); }
    });
  }

  private loadFromStorage() {
    try {
      const rawJobs = localStorage.getItem(KEY_JOBS);
      this.jobs = rawJobs ? JSON.parse(rawJobs) : [...INITIAL_JOBS];
      const rawRev = localStorage.getItem(KEY_REVIEWS);
      this.reviews = rawRev ? JSON.parse(rawRev) : [...INITIAL_REVIEWS];
      const rawTrn = localStorage.getItem(KEY_TRAININGS);
      this.trainings = rawTrn ? JSON.parse(rawTrn) : [...INITIAL_TRAININGS];
    } catch {
      this.jobs = [...INITIAL_JOBS];
      this.reviews = [...INITIAL_REVIEWS];
      this.trainings = [...INITIAL_TRAININGS];
    }
    this.saveAllLocal();
  }

  private saveAllLocal() {
    try {
      localStorage.setItem(KEY_JOBS, JSON.stringify(this.jobs));
      localStorage.setItem(KEY_REVIEWS, JSON.stringify(this.reviews));
      localStorage.setItem(KEY_TRAININGS, JSON.stringify(this.trainings));
    } catch {
      // Ignore storage quota errors
    }
  }

  private async initFirestoreSync() {
    const syncCollection = async <T extends { id: string }>(colName: string, current: T[], assign: (items: T[]) => void) => {
      try {
        const snap = await getDocs(collection(dbFirestore, colName));
        if (snap.empty && current.length > 0) {
          const batch = writeBatch(dbFirestore);
          current.forEach((item) => {
            batch.set(doc(dbFirestore, colName, item.id), JSON.parse(JSON.stringify(item)), { merge: true });
          });
          await batch.commit();
        } else if (!snap.empty) {
          assign(snap.docs.map((d) => d.data() as T));
        }
      } catch (err) {
        console.debug(`HrDirectorService ${colName} sync fallback:`, err);
      }
    };

    await syncCollection('hrJobOpenings', this.jobs, (items) => { this.jobs = items; });
    await syncCollection('hrPerformanceReviews', this.reviews, (items) => { this.reviews = items; });
    await syncCollection('hrTrainings', this.trainings, (items) => { this.trainings = items; });
    this.saveAllLocal();
    this.notify();
  }

  // ---------------- RECRUTAMENTO & VAGAS ----------------
  public getJobs(): HrJobOpening[] {
    return [...this.jobs];
  }

  public saveJob(
    entry: Omit<HrJobOpening, 'id' | 'openedAt'> & { id?: string; openedAt?: string },
    reason?: string,
    actor?: Partial<NexxusUser> | null
  ): HrJobOpening {
    const isUpdate = Boolean(entry.id);
    const existing = isUpdate ? this.jobs.find((j) => j.id === entry.id) : undefined;
    const record: HrJobOpening = {
      ...entry,
      id: entry.id || `job-${Date.now()}`,
      openedAt: existing?.openedAt || entry.openedAt || new Date().toISOString().slice(0, 10),
    };

    if (isUpdate) {
      const idx = this.jobs.findIndex((j) => j.id === record.id);
      if (idx >= 0) this.jobs[idx] = record;
      else this.jobs.unshift(record);
    } else {
      this.jobs.unshift(record);
    }

    this.saveAllLocal();
    this.notify();
    setDoc(doc(dbFirestore, 'hrJobOpenings', record.id), JSON.parse(JSON.stringify(record)), { merge: true }).catch(() => {});

    const diffs = computeFieldDiffs(existing, record, {
      title: 'Título da Vaga',
      department: 'Departamento',
      contractType: 'Regime Contratual',
      salaryMinAoa: 'Salário Mínimo (Kz)',
      salaryMaxAoa: 'Salário Máximo (Kz)',
      vacanciesCount: 'N.º de Vagas',
      applicantsCount: 'Candidatos',
      priority: 'Prioridade',
      status: 'Estado do Processo',
    });

    auditLogService.recordChange({
      module: 'RH',
      action: isUpdate ? 'EDIT' : 'CREATE',
      entityType: 'HrJobOpening',
      entityId: record.id,
      entityLabel: `Vaga: ${record.title}`,
      changes: diffs,
      reason: reason || (isUpdate ? 'Atualização de vaga de recrutamento' : 'Abertura de nova vaga em RH'),
      actor,
    });

    return record;
  }

  public deleteJob(id: string, reason?: string, actor?: Partial<NexxusUser> | null): void {
    const existing = this.jobs.find((j) => j.id === id);
    this.jobs = this.jobs.filter((j) => j.id !== id);
    this.saveAllLocal();
    this.notify();
    deleteDoc(doc(dbFirestore, 'hrJobOpenings', id)).catch(() => {});

    if (existing) {
      auditLogService.recordChange({
        module: 'RH',
        action: 'DELETE',
        entityType: 'HrJobOpening',
        entityId: existing.id,
        entityLabel: `Vaga: ${existing.title}`,
        changes: [{ field: 'status', fieldLabel: 'Vaga Eliminada', oldValue: existing.status, newValue: 'ELIMINADA' }],
        reason: reason || 'Remoção de vaga do pipeline de recrutamento',
        severity: 'CRITICAL',
        actor,
      });
    }
  }

  // ---------------- AVALIAÇÃO DE DESEMPENHO ----------------
  public getReviews(): HrPerformanceReview[] {
    return [...this.reviews];
  }

  public saveReview(
    entry: Omit<HrPerformanceReview, 'id' | 'reviewedAt'> & { id?: string; reviewedAt?: string },
    reason?: string,
    actor?: Partial<NexxusUser> | null
  ): HrPerformanceReview {
    const isUpdate = Boolean(entry.id);
    const existing = isUpdate ? this.reviews.find((r) => r.id === entry.id) : undefined;
    const overallScore = Math.round(
      (Number(entry.punctualityScore) + Number(entry.productivityScore) + Number(entry.safetyComplianceScore)) / 3
    );

    const record: HrPerformanceReview = {
      ...entry,
      id: entry.id || `rev-${Date.now()}`,
      overallScore,
      reviewedAt: entry.reviewedAt || new Date().toISOString().slice(0, 10),
    };

    if (isUpdate) {
      const idx = this.reviews.findIndex((r) => r.id === record.id);
      if (idx >= 0) this.reviews[idx] = record;
      else this.reviews.unshift(record);
    } else {
      this.reviews.unshift(record);
    }

    this.saveAllLocal();
    this.notify();
    setDoc(doc(dbFirestore, 'hrPerformanceReviews', record.id), JSON.parse(JSON.stringify(record)), { merge: true }).catch(() => {});

    // Propaga pontuação mais recente à ficha do colaborador
    try {
      const emp = employeeService.getById(record.employeeId);
      if (emp && emp.performanceScore !== overallScore) {
        employeeService.updateEmployee(emp.id, { performanceScore: overallScore }, `Avaliação de Desempenho ${record.period}`, actor);
      }
    } catch {
      // Ignore if employee not found
    }

    const diffs = computeFieldDiffs(existing, record, {
      period: 'Período',
      overallScore: 'Nota Global (0-100)',
      punctualityScore: 'Assiduidade/Pontualidade',
      productivityScore: 'Produtividade',
      safetyComplianceScore: 'Segurança/Conformidade',
      recommendation: 'Recomendação RH',
      improvementPlan: 'Plano de Melhoria',
    });

    auditLogService.recordChange({
      module: 'RH',
      action: isUpdate ? 'EDIT' : 'CREATE',
      entityType: 'HrPerformanceReview',
      entityId: record.id,
      entityLabel: `Avaliação ${record.employeeName} (${record.period})`,
      changes: diffs,
      reason: reason || 'Registo/edição de avaliação de desempenho em RH',
      actor,
    });

    return record;
  }

  // ---------------- FORMAÇÃO & CERTIFICAÇÕES ----------------
  public getTrainings(): HrTrainingRecord[] {
    return [...this.trainings];
  }

  public saveTraining(
    entry: Omit<HrTrainingRecord, 'id'> & { id?: string },
    reason?: string,
    actor?: Partial<NexxusUser> | null
  ): HrTrainingRecord {
    const isUpdate = Boolean(entry.id);
    const existing = isUpdate ? this.trainings.find((t) => t.id === entry.id) : undefined;
    const record: HrTrainingRecord = {
      ...entry,
      id: entry.id || `trn-${Date.now()}`,
    };

    if (isUpdate) {
      const idx = this.trainings.findIndex((t) => t.id === record.id);
      if (idx >= 0) this.trainings[idx] = record;
      else this.trainings.unshift(record);
    } else {
      this.trainings.unshift(record);
    }

    this.saveAllLocal();
    this.notify();
    setDoc(doc(dbFirestore, 'hrTrainings', record.id), JSON.parse(JSON.stringify(record)), { merge: true }).catch(() => {});

    const diffs = computeFieldDiffs(existing, record, {
      courseTitle: 'Curso / Certificação',
      category: 'Categoria',
      provider: 'Entidade Formadora',
      completionDate: 'Data Realização',
      expiryDate: 'Validade',
      costAoa: 'Custo Formação (Kz)',
      status: 'Estado',
      certificateCode: 'Código Certificado',
    });

    auditLogService.recordChange({
      module: 'RH',
      action: isUpdate ? 'EDIT' : 'CREATE',
      entityType: 'HrTrainingRecord',
      entityId: record.id,
      entityLabel: `Formação ${record.employeeName} — ${record.courseTitle}`,
      changes: diffs,
      reason: reason || 'Registo/atualização de formação e certificação obrigatória',
      actor,
    });

    return record;
  }
}

export const hrDirectorService = new HrDirectorService();
