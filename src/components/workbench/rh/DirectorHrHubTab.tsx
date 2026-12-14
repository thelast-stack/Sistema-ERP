import React, { useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Edit2,
  GraduationCap,
  Plus,
  ShieldAlert,
  Target,
  Trash2,
  TrendingUp,
  Users,
  AlertTriangle,
} from 'lucide-react';
import {
  HrJobOpening,
  HrPerformanceReview,
  HrTrainingRecord,
  NexxusUser,
} from '../../../types';
import { hrDirectorService } from '../../../services/hrDirectorService';

interface DirectorHrHubTabProps {
  employees: NexxusUser[];
  currentUser?: NexxusUser | null;
  onEditEmployee: (emp: NexxusUser) => void;
  showToast: (msg: string) => void;
}

export const DirectorHrHubTab: React.FC<DirectorHrHubTabProps> = ({
  employees,
  currentUser,
  onEditEmployee,
  showToast,
}) => {
  const [subTab, setSubTab] = useState<'panorama' | 'recrutamento' | 'desempenho' | 'formacao'>('panorama');
  const [jobs, setJobs] = useState<HrJobOpening[]>(() => hrDirectorService.getJobs());
  const [reviews, setReviews] = useState<HrPerformanceReview[]>(() => hrDirectorService.getReviews());
  const [trainings, setTrainings] = useState<HrTrainingRecord[]>(() => hrDirectorService.getTrainings());

  useEffect(() => {
    return hrDirectorService.subscribe(() => {
      setJobs(hrDirectorService.getJobs());
      setReviews(hrDirectorService.getReviews());
      setTrainings(hrDirectorService.getTrainings());
    });
  }, []);

  // Job Modal State
  const [showJobModal, setShowJobModal] = useState(false);
  const [editingJob, setEditingJob] = useState<HrJobOpening | null>(null);
  const [jobForm, setJobForm] = useState({
    title: '',
    department: 'Motoristas & Transporte',
    location: 'Luanda / Base Viana',
    contractType: 'TERMO_CERTO' as 'INDETERMINADO' | 'TERMO_CERTO' | 'ESTAGIO',
    salaryMinAoa: 400000,
    salaryMaxAoa: 550000,
    vacanciesCount: 1,
    applicantsCount: 0,
    priority: 'ALTA' as 'NORMAL' | 'ALTA' | 'URGENTE',
    status: 'ABERTA' as HrJobOpening['status'],
    hiringManager: currentUser?.name || 'Direção de RH',
    notes: '',
    reason: '',
  });

  // Review Modal State
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [editingReview, setEditingReview] = useState<HrPerformanceReview | null>(null);
  const [reviewForm, setReviewForm] = useState({
    employeeId: employees[0]?.id || '',
    period: '2026-S2',
    reviewerName: currentUser?.name || 'Direção de RH',
    punctualityScore: 90,
    productivityScore: 90,
    safetyComplianceScore: 90,
    recommendation: 'MANTER' as HrPerformanceReview['recommendation'],
    strengths: '',
    improvementPlan: '',
    reason: '',
  });

  // Training Modal State
  const [showTrainingModal, setShowTrainingModal] = useState(false);
  const [editingTraining, setEditingTraining] = useState<HrTrainingRecord | null>(null);
  const [trainingForm, setTrainingForm] = useState({
    employeeId: employees[0]?.id || '',
    courseTitle: '',
    category: 'CAM_CONDUCAO' as HrTrainingRecord['category'],
    provider: 'INATRO / Academia Rodoviária',
    completionDate: new Date().toISOString().slice(0, 10),
    expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    costAoa: 120000,
    status: 'AGENDADA' as HrTrainingRecord['status'],
    certificateCode: '',
    reason: '',
  });

  // Executive HR KPIs
  const activeEmployees = employees.filter((e) => e.status === 'ativo');
  const totalBasePayroll = activeEmployees.reduce((acc, e) => acc + (e.baseSalary || 0), 0);
  const totalAllowances = activeEmployees.reduce(
    (acc, e) => acc + (e.mealAllowanceAoa || 0) + (e.transportAllowanceAoa || 0) + (e.otherAllowancesAoa || 0),
    0
  );
  const totalInssEmployer = Math.round(totalBasePayroll * 0.08);
  const totalMonthlyHrCost = totalBasePayroll + totalAllowances + totalInssEmployer;
  const openJobs = jobs.filter((j) => j.status !== 'FECHADA');
  const openVacanciesCount = openJobs.reduce((acc, j) => acc + j.vacanciesCount, 0);
  const avgPerformance =
    reviews.length > 0
      ? Math.round(reviews.reduce((acc, r) => acc + r.overallScore, 0) / reviews.length)
      : 88;
  const trainingAlerts = trainings.filter((t) => t.status === 'A_EXPIRAR' || t.status === 'EXPIRADA');

  // Headcount by department
  const deptMap: Record<string, { count: number; payroll: number }> = {};
  activeEmployees.forEach((emp) => {
    const dept = emp.department || 'Outros';
    if (!deptMap[dept]) deptMap[dept] = { count: 0, payroll: 0 };
    deptMap[dept].count += 1;
    deptMap[dept].payroll += emp.baseSalary || 0;
  });
  const deptBreakdown = Object.entries(deptMap).sort((a, b) => b[1].payroll - a[1].payroll);

  // Compliance radar (expiring contracts / medical / CAM within 60 days)
  const nowMs = Date.now();
  const sixtyDaysMs = 60 * 24 * 60 * 60 * 1000;
  const complianceAlerts: { employee: NexxusUser; type: string; detail: string; urgent: boolean }[] = [];
  activeEmployees.forEach((emp) => {
    if (emp.contractEndDate) {
      const diff = new Date(emp.contractEndDate).getTime() - nowMs;
      if (diff <= sixtyDaysMs) {
        complianceAlerts.push({
          employee: emp,
          type: 'Contrato a Termo',
          detail: `Expira em ${emp.contractEndDate}`,
          urgent: diff < 0,
        });
      }
    }
    if (emp.medicalExamExpiryDate) {
      const diff = new Date(emp.medicalExamExpiryDate).getTime() - nowMs;
      if (diff <= sixtyDaysMs || emp.medicalExamStatus !== 'APTO') {
        complianceAlerts.push({
          employee: emp,
          type: 'Medicina do Trabalho',
          detail: `${emp.medicalExamStatus || 'PENDENTE'} · Validade ${emp.medicalExamExpiryDate}`,
          urgent: diff < 0 || emp.medicalExamStatus === 'INAPTO',
        });
      }
    }
    if (emp.driverDetails?.camExpiryDate) {
      const diff = new Date(emp.driverDetails.camExpiryDate).getTime() - nowMs;
      if (diff <= sixtyDaysMs) {
        complianceAlerts.push({
          employee: emp,
          type: 'Certificado CAM Motorista',
          detail: `Validade ${emp.driverDetails.camExpiryDate}`,
          urgent: diff < 0,
        });
      }
    }
  });

  // Handlers
  const openNewJob = () => {
    setEditingJob(null);
    setJobForm({
      title: '',
      department: 'Motoristas & Transporte',
      location: 'Luanda / Base Viana',
      contractType: 'TERMO_CERTO',
      salaryMinAoa: 400000,
      salaryMaxAoa: 550000,
      vacanciesCount: 1,
      applicantsCount: 0,
      priority: 'ALTA',
      status: 'ABERTA',
      hiringManager: currentUser?.name || 'Direção de RH',
      notes: '',
      reason: '',
    });
    setShowJobModal(true);
  };

  const openEditJob = (job: HrJobOpening) => {
    setEditingJob(job);
    setJobForm({
      title: job.title,
      department: job.department,
      location: job.location,
      contractType: job.contractType,
      salaryMinAoa: job.salaryMinAoa,
      salaryMaxAoa: job.salaryMaxAoa,
      vacanciesCount: job.vacanciesCount,
      applicantsCount: job.applicantsCount,
      priority: job.priority,
      status: job.status,
      hiringManager: job.hiringManager,
      notes: job.notes || '',
      reason: '',
    });
    setShowJobModal(true);
  };

  const handleSaveJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobForm.title.trim()) return;
    hrDirectorService.saveJob(
      {
        id: editingJob?.id,
        title: jobForm.title.trim(),
        department: jobForm.department,
        location: jobForm.location,
        contractType: jobForm.contractType,
        salaryMinAoa: Number(jobForm.salaryMinAoa) || 0,
        salaryMaxAoa: Number(jobForm.salaryMaxAoa) || 0,
        vacanciesCount: Math.max(1, Number(jobForm.vacanciesCount) || 1),
        applicantsCount: Math.max(0, Number(jobForm.applicantsCount) || 0),
        priority: jobForm.priority,
        status: jobForm.status,
        hiringManager: jobForm.hiringManager,
        notes: jobForm.notes,
      },
      jobForm.reason.trim() || undefined,
      currentUser
    );
    setShowJobModal(false);
    showToast(`Vaga "${jobForm.title}" guardada e auditada com sucesso.`);
  };

  const openNewReview = () => {
    setEditingReview(null);
    setReviewForm({
      employeeId: employees[0]?.id || '',
      period: '2026-S2',
      reviewerName: currentUser?.name || 'Direção de RH',
      punctualityScore: 90,
      productivityScore: 90,
      safetyComplianceScore: 90,
      recommendation: 'MANTER',
      strengths: '',
      improvementPlan: '',
      reason: '',
    });
    setShowReviewModal(true);
  };

  const openEditReview = (rev: HrPerformanceReview) => {
    setEditingReview(rev);
    setReviewForm({
      employeeId: rev.employeeId,
      period: rev.period,
      reviewerName: rev.reviewerName,
      punctualityScore: rev.punctualityScore,
      productivityScore: rev.productivityScore,
      safetyComplianceScore: rev.safetyComplianceScore,
      recommendation: rev.recommendation,
      strengths: rev.strengths,
      improvementPlan: rev.improvementPlan,
      reason: '',
    });
    setShowReviewModal(true);
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((x) => x.id === reviewForm.employeeId);
    if (!emp) return;
    hrDirectorService.saveReview(
      {
        id: editingReview?.id,
        employeeId: emp.id,
        employeeName: emp.name,
        employeeNumber: emp.employeeNumber,
        department: emp.department,
        period: reviewForm.period,
        reviewerName: reviewForm.reviewerName,
        overallScore: Math.round(
          (Number(reviewForm.punctualityScore) + Number(reviewForm.productivityScore) + Number(reviewForm.safetyComplianceScore)) / 3
        ),
        punctualityScore: Number(reviewForm.punctualityScore),
        productivityScore: Number(reviewForm.productivityScore),
        safetyComplianceScore: Number(reviewForm.safetyComplianceScore),
        recommendation: reviewForm.recommendation,
        strengths: reviewForm.strengths,
        improvementPlan: reviewForm.improvementPlan,
      },
      reviewForm.reason.trim() || undefined,
      currentUser
    );
    setShowReviewModal(false);
    showToast(`Avaliação de desempenho de ${emp.name} guardada e auditada!`);
  };

  const openNewTraining = () => {
    setEditingTraining(null);
    setTrainingForm({
      employeeId: employees[0]?.id || '',
      courseTitle: '',
      category: 'CAM_CONDUCAO',
      provider: 'INATRO / Academia Rodoviária',
      completionDate: new Date().toISOString().slice(0, 10),
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      costAoa: 120000,
      status: 'AGENDADA',
      certificateCode: '',
      reason: '',
    });
    setShowTrainingModal(true);
  };

  const openEditTraining = (trn: HrTrainingRecord) => {
    setEditingTraining(trn);
    setTrainingForm({
      employeeId: trn.employeeId,
      courseTitle: trn.courseTitle,
      category: trn.category,
      provider: trn.provider,
      completionDate: trn.completionDate,
      expiryDate: trn.expiryDate || '',
      costAoa: trn.costAoa,
      status: trn.status,
      certificateCode: trn.certificateCode || '',
      reason: '',
    });
    setShowTrainingModal(true);
  };

  const handleSaveTraining = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((x) => x.id === trainingForm.employeeId);
    if (!emp || !trainingForm.courseTitle.trim()) return;
    hrDirectorService.saveTraining(
      {
        id: editingTraining?.id,
        employeeId: emp.id,
        employeeName: emp.name,
        employeeNumber: emp.employeeNumber,
        courseTitle: trainingForm.courseTitle.trim(),
        category: trainingForm.category,
        provider: trainingForm.provider,
        completionDate: trainingForm.completionDate,
        expiryDate: trainingForm.expiryDate || undefined,
        costAoa: Number(trainingForm.costAoa) || 0,
        status: trainingForm.status,
        certificateCode: trainingForm.certificateCode || undefined,
      },
      trainingForm.reason.trim() || undefined,
      currentUser
    );
    setShowTrainingModal(false);
    showToast(`Formação "${trainingForm.courseTitle}" registada e auditada.`);
  };

  return (
    <div className="space-y-5 font-sans text-xs">
      {/* KPI Executive Bar for HR Director */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono">
        <div className="rounded-xl border border-[#222731] bg-[#151820] p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase">
            <span>Custo Total Capital Humano / Mês</span>
            <TrendingUp className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-lg font-bold text-amber-300">
            {Math.round(totalMonthlyHrCost).toLocaleString('pt-AO')} Kz
          </div>
          <div className="text-[10px] text-slate-400">
            Base + Subsídios + 8% INSS Patronal ({totalInssEmployer.toLocaleString('pt-AO')} Kz)
          </div>
        </div>

        <div className="rounded-xl border border-[#222731] bg-[#151820] p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase">
            <span>Recrutamento &amp; Vagas Abertas</span>
            <Briefcase className="h-4 w-4 text-sky-400" />
          </div>
          <div className="text-lg font-bold text-sky-300">
            {openVacanciesCount} vagas ({openJobs.length} processos)
          </div>
          <div className="text-[10px] text-slate-400">
            {openJobs.reduce((a, j) => a + j.applicantsCount, 0)} candidatos em pipeline ativo
          </div>
        </div>

        <div className="rounded-xl border border-[#222731] bg-[#151820] p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase">
            <span>Desempenho Médio (KPIs)</span>
            <Award className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-lg font-bold text-emerald-400">{avgPerformance} / 100</div>
          <div className="text-[10px] text-slate-400">
            {reviews.filter((r) => r.recommendation === 'PROMOCAO' || r.recommendation === 'BONUS').length} colaboradores recomendados p/ mérito
          </div>
        </div>

        <div className="rounded-xl border border-[#222731] bg-[#151820] p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase">
            <span>Radar Conformidade &amp; Certificados</span>
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          </div>
          <div className="text-lg font-bold text-rose-400">
            {complianceAlerts.length + trainingAlerts.length} alertas
          </div>
          <div className="text-[10px] text-slate-400">
            Contratos, Medicina OMT, CAM &amp; Formações
          </div>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#222731] pb-3 font-mono">
        {[
          { id: 'panorama' as const, label: 'Panorama & Orçamento por Dept.', icon: Users },
          { id: 'recrutamento' as const, label: `Recrutamento & Vagas (${jobs.length})`, icon: Briefcase },
          { id: 'desempenho' as const, label: `Avaliação Desempenho (${reviews.length})`, icon: Target },
          { id: 'formacao' as const, label: `Formação & Certificados (${trainings.length})`, icon: GraduationCap },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                subTab === t.id
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-[#161A22] border border-[#232936] text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: PANORAMA */}
      {subTab === 'panorama' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-xl border border-[#222731] bg-[#151820] p-4 space-y-3">
            <h4 className="font-bold text-white text-sm font-mono flex items-center gap-2">
              <Users className="h-4 w-4 text-amber-400" />
              Distribuição de Efetivo &amp; Massa Salarial por Departamento
            </h4>
            <div className="space-y-3">
              {deptBreakdown.map(([dept, info]) => {
                const pct = totalBasePayroll > 0 ? Math.round((info.payroll / totalBasePayroll) * 100) : 0;
                return (
                  <div key={dept} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-200 font-semibold">{dept}</span>
                      <span className="text-slate-400">
                        <strong className="text-white">{info.count}</strong> colab. ·{' '}
                        <strong className="text-amber-300">{info.payroll.toLocaleString('pt-AO')} Kz</strong> ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#0B1119] overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[#222731] bg-[#151820] p-4 space-y-3">
            <h4 className="font-bold text-white text-sm font-mono flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-400" />
              Radar de Ações Prioritárias (Contratos, Medicina &amp; CAM)
            </h4>
            {complianceAlerts.length === 0 ? (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>100% do quadro em conformidade documental nos próximos 60 dias.</span>
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {complianceAlerts.map((al, idx) => (
                  <div
                    key={`${al.employee.id}-${idx}`}
                    className={`rounded-lg border p-3 flex items-center justify-between gap-2 ${
                      al.urgent
                        ? 'border-rose-500/40 bg-rose-950/20'
                        : 'border-amber-500/35 bg-amber-950/15'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white">{al.employee.name}</div>
                      <div className="text-[11px] text-slate-300 font-mono">
                        {al.type} — {al.detail}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditEmployee(al.employee)}
                      className="px-2.5 py-1 rounded bg-[#1E2430] hover:bg-amber-500 hover:text-slate-950 border border-[#2C3444] text-amber-300 font-mono font-bold text-[10px] cursor-pointer shrink-0"
                    >
                      Atualizar Ficha
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: RECRUTAMENTO */}
      {subTab === 'recrutamento' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-white text-sm font-mono">Pipeline de Recrutamento &amp; Abertura de Vagas</h4>
            <button
              type="button"
              onClick={openNewJob}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 px-3.5 py-2 text-xs font-mono font-bold text-slate-950 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Nova Vaga</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {jobs.map((job) => (
              <div key={job.id} className="rounded-xl border border-[#222731] bg-[#151820] p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-amber-400 font-bold">{job.department}</span>
                    <h5 className="font-bold text-white text-sm">{job.title}</h5>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                      job.priority === 'URGENTE'
                        ? 'bg-rose-500/20 text-rose-300'
                        : job.priority === 'ALTA'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-sky-500/20 text-sky-300'
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-slate-300 space-y-1 bg-[#0E1116] rounded-lg p-2.5 border border-[#222731]">
                  <div>Faixa Salarial: <strong className="text-emerald-400">{job.salaryMinAoa.toLocaleString('pt-AO')} – {job.salaryMaxAoa.toLocaleString('pt-AO')} Kz</strong></div>
                  <div>Vagas: <strong className="text-white">{job.vacanciesCount}</strong> · Candidatos: <strong className="text-sky-300">{job.applicantsCount}</strong></div>
                  <div>Local: {job.location}</div>
                </div>
                {job.notes && <p className="text-[11px] text-slate-400">{job.notes}</p>}
                <div className="flex justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => openEditJob(job)}
                    className="px-2.5 py-1 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Edit2 className="h-3 w-3" /> Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      hrDirectorService.deleteJob(job.id, 'Encerramento/remoção de vaga pelo RH', currentUser);
                      showToast(`Vaga "${job.title}" removida e auditada.`);
                    }}
                    className="p-1.5 rounded bg-rose-950/40 border border-rose-500/30 text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 3: AVALIAÇÃO DE DESEMPENHO */}
      {subTab === 'desempenho' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-white text-sm font-mono">Avaliações de Desempenho &amp; Mérito (KPIs)</h4>
            <button
              type="button"
              onClick={openNewReview}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 px-3.5 py-2 text-xs font-mono font-bold text-slate-950 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Nova Avaliação</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#222731] bg-[#151820]">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[#222731] bg-[#10131A] text-slate-400 text-[10.5px]">
                  <th className="p-3">Colaborador</th>
                  <th className="p-3">Período</th>
                  <th className="p-3 text-center">Assiduidade</th>
                  <th className="p-3 text-center">Produtividade</th>
                  <th className="p-3 text-center">Segurança</th>
                  <th className="p-3 text-center">Global</th>
                  <th className="p-3">Recomendação</th>
                  <th className="p-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222731]">
                {reviews.map((rev) => (
                  <tr key={rev.id} className="hover:bg-[#1A1F2A]">
                    <td className="p-3 font-sans">
                      <div className="font-bold text-white">{rev.employeeName}</div>
                      <div className="text-[10px] font-mono text-slate-400">{rev.employeeNumber} · {rev.department}</div>
                    </td>
                    <td className="p-3 text-slate-300">{rev.period}</td>
                    <td className="p-3 text-center text-slate-200">{rev.punctualityScore}%</td>
                    <td className="p-3 text-center text-slate-200">{rev.productivityScore}%</td>
                    <td className="p-3 text-center text-slate-200">{rev.safetyComplianceScore}%</td>
                    <td className="p-3 text-center font-bold text-emerald-400 text-sm">{rev.overallScore}/100</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                        {rev.recommendation}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEditReview(rev)}
                        className="px-2.5 py-1 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="h-3 w-3" /> Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 4: FORMAÇÃO & CERTIFICAÇÕES */}
      {subTab === 'formacao' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-white text-sm font-mono">Plano de Formação &amp; Certificações Obrigatórias (CAM, ADR, HST, CMMS)</h4>
            <button
              type="button"
              onClick={openNewTraining}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 px-3.5 py-2 text-xs font-mono font-bold text-slate-950 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Registar Formação</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#222731] bg-[#151820]">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[#222731] bg-[#10131A] text-slate-400 text-[10.5px]">
                  <th className="p-3">Colaborador</th>
                  <th className="p-3">Curso / Certificação</th>
                  <th className="p-3">Entidade</th>
                  <th className="p-3">Validade</th>
                  <th className="p-3 text-right">Investimento</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222731]">
                {trainings.map((trn) => (
                  <tr key={trn.id} className="hover:bg-[#1A1F2A]">
                    <td className="p-3 font-sans">
                      <div className="font-bold text-white">{trn.employeeName}</div>
                      <div className="text-[10px] font-mono text-slate-400">{trn.employeeNumber}</div>
                    </td>
                    <td className="p-3 font-sans">
                      <div className="font-semibold text-slate-200">{trn.courseTitle}</div>
                      <div className="text-[10px] font-mono text-slate-400">{trn.category} {trn.certificateCode ? `· ${trn.certificateCode}` : ''}</div>
                    </td>
                    <td className="p-3 font-sans text-slate-300">{trn.provider}</td>
                    <td className="p-3 text-amber-300">{trn.expiryDate || 'Sem validade'}</td>
                    <td className="p-3 text-right text-slate-200">{trn.costAoa.toLocaleString('pt-AO')} Kz</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          trn.status === 'CONCLUIDA'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : trn.status === 'A_EXPIRAR' || trn.status === 'EXPIRADA'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-sky-500/20 text-sky-300'
                        }`}
                      >
                        {trn.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEditTraining(trn)}
                        className="px-2.5 py-1 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="h-3 w-3" /> Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL VAGA */}
      {showJobModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-2xl border border-[#222731] bg-[#12151B] p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[#222731] pb-3">
              <h3 className="text-sm font-bold text-white font-mono">
                {editingJob ? 'Editar Vaga de Recrutamento' : 'Abrir Nova Vaga de Recrutamento'}
              </h3>
              <button type="button" onClick={() => setShowJobModal(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSaveJob} className="space-y-3">
              <div>
                <label className="text-slate-400 block mb-1">Título da Posição</label>
                <input
                  type="text"
                  required
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                  className="w-full rounded border border-[#222731] bg-[#0B0D10] px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Departamento</label>
                  <input
                    type="text"
                    value={jobForm.department}
                    onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Estado do Processo</label>
                  <select
                    value={jobForm.status}
                    onChange={(e) => setJobForm({ ...jobForm, status: e.target.value as HrJobOpening['status'] })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-3 py-2 text-white font-mono"
                  >
                    <option value="ABERTA">ABERTA</option>
                    <option value="TRIAGEM">TRIAGEM</option>
                    <option value="ENTREVISTAS">ENTREVISTAS</option>
                    <option value="PROPOSTA">PROPOSTA</option>
                    <option value="FECHADA">FECHADA</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Salário Mín (Kz)</label>
                  <input
                    type="number"
                    value={jobForm.salaryMinAoa}
                    onChange={(e) => setJobForm({ ...jobForm, salaryMinAoa: Number(e.target.value) || 0 })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-2 py-1.5 text-emerald-300 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Salário Máx (Kz)</label>
                  <input
                    type="number"
                    value={jobForm.salaryMaxAoa}
                    onChange={(e) => setJobForm({ ...jobForm, salaryMaxAoa: Number(e.target.value) || 0 })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-2 py-1.5 text-emerald-300 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Vagas</label>
                  <input
                    type="number"
                    min={1}
                    value={jobForm.vacanciesCount}
                    onChange={(e) => setJobForm({ ...jobForm, vacanciesCount: Number(e.target.value) || 1 })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-2 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Candidatos</label>
                  <input
                    type="number"
                    min={0}
                    value={jobForm.applicantsCount}
                    onChange={(e) => setJobForm({ ...jobForm, applicantsCount: Number(e.target.value) || 0 })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-2 py-1.5 text-sky-300 font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="text-amber-300 block mb-1 font-bold">Motivo / Notas (Auditoria)</label>
                <input
                  type="text"
                  value={jobForm.reason}
                  onChange={(e) => setJobForm({ ...jobForm, reason: e.target.value })}
                  placeholder="Ex: Expansão de frota / revisão salarial da vaga..."
                  className="w-full rounded border border-amber-500/30 bg-[#0B0D10] px-3 py-2 text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowJobModal(false)} className="px-4 py-2 rounded-lg border border-[#222731] text-slate-300 cursor-pointer">Cancelar</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold cursor-pointer">Guardar &amp; Auditar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL AVALIAÇÃO */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-2xl border border-[#222731] bg-[#12151B] p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[#222731] pb-3">
              <h3 className="text-sm font-bold text-white font-mono">
                {editingReview ? 'Editar Avaliação de Desempenho' : 'Registar Avaliação de Desempenho'}
              </h3>
              <button type="button" onClick={() => setShowReviewModal(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSaveReview} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Colaborador</label>
                  <select
                    value={reviewForm.employeeId}
                    onChange={(e) => setReviewForm({ ...reviewForm, employeeId: e.target.value })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-3 py-2 text-white font-mono"
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.employeeNumber} · {emp.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Período</label>
                  <input
                    type="text"
                    value={reviewForm.period}
                    onChange={(e) => setReviewForm({ ...reviewForm, period: e.target.value })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Assiduidade (0-100)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={reviewForm.punctualityScore}
                    onChange={(e) => setReviewForm({ ...reviewForm, punctualityScore: Number(e.target.value) || 0 })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-2 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Produtividade (0-100)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={reviewForm.productivityScore}
                    onChange={(e) => setReviewForm({ ...reviewForm, productivityScore: Number(e.target.value) || 0 })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-2 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Segurança (0-100)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={reviewForm.safetyComplianceScore}
                    onChange={(e) => setReviewForm({ ...reviewForm, safetyComplianceScore: Number(e.target.value) || 0 })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-2 py-1.5 text-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Recomendação da Direção de RH</label>
                <select
                  value={reviewForm.recommendation}
                  onChange={(e) => setReviewForm({ ...reviewForm, recommendation: e.target.value as HrPerformanceReview['recommendation'] })}
                  className="w-full rounded border border-[#222731] bg-[#0B0D10] px-3 py-2 text-amber-300 font-mono"
                >
                  <option value="PROMOCAO">PROMOCAO</option>
                  <option value="BONUS">BONUS</option>
                  <option value="MANTER">MANTER</option>
                  <option value="FORMACAO">FORMACAO</option>
                  <option value="PLANO_MELHORIA">PLANO_MELHORIA</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Pontos Fortes / Observações</label>
                <input
                  type="text"
                  value={reviewForm.strengths}
                  onChange={(e) => setReviewForm({ ...reviewForm, strengths: e.target.value })}
                  className="w-full rounded border border-[#222731] bg-[#0B0D10] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-amber-300 block mb-1 font-bold">Justificação (Auditoria)</label>
                <input
                  type="text"
                  value={reviewForm.reason}
                  onChange={(e) => setReviewForm({ ...reviewForm, reason: e.target.value })}
                  placeholder="Ex: Revisão semestral de desempenho..."
                  className="w-full rounded border border-amber-500/30 bg-[#0B0D10] px-3 py-2 text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowReviewModal(false)} className="px-4 py-2 rounded-lg border border-[#222731] text-slate-300 cursor-pointer">Cancelar</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold cursor-pointer">Guardar &amp; Auditar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL FORMAÇÃO */}
      {showTrainingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-2xl border border-[#222731] bg-[#12151B] p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[#222731] pb-3">
              <h3 className="text-sm font-bold text-white font-mono">
                {editingTraining ? 'Editar Formação / Certificação' : 'Registar Formação / Certificação'}
              </h3>
              <button type="button" onClick={() => setShowTrainingModal(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSaveTraining} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Colaborador</label>
                  <select
                    value={trainingForm.employeeId}
                    onChange={(e) => setTrainingForm({ ...trainingForm, employeeId: e.target.value })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-3 py-2 text-white font-mono"
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.employeeNumber} · {emp.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Categoria</label>
                  <select
                    value={trainingForm.category}
                    onChange={(e) => setTrainingForm({ ...trainingForm, category: e.target.value as HrTrainingRecord['category'] })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-3 py-2 text-white font-mono"
                  >
                    <option value="CAM_CONDUCAO">CAM / Condução Defensiva</option>
                    <option value="ADR_PERIGOSAS">ADR Mercadorias Perigosas</option>
                    <option value="SEGURANCA_HST">Segurança &amp; HST</option>
                    <option value="TECNICA_CMMS">Técnica Oficina / CMMS</option>
                    <option value="GESTAO_COMERCIAL">Gestão / LGT / AGT</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Designação do Curso / Certificado</label>
                <input
                  type="text"
                  required
                  value={trainingForm.courseTitle}
                  onChange={(e) => setTrainingForm({ ...trainingForm, courseTitle: e.target.value })}
                  className="w-full rounded border border-[#222731] bg-[#0B0D10] px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Validade</label>
                  <input
                    type="date"
                    value={trainingForm.expiryDate}
                    onChange={(e) => setTrainingForm({ ...trainingForm, expiryDate: e.target.value })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-2 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Custo (Kz)</label>
                  <input
                    type="number"
                    min={0}
                    value={trainingForm.costAoa}
                    onChange={(e) => setTrainingForm({ ...trainingForm, costAoa: Number(e.target.value) || 0 })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-2 py-1.5 text-amber-300 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Estado</label>
                  <select
                    value={trainingForm.status}
                    onChange={(e) => setTrainingForm({ ...trainingForm, status: e.target.value as HrTrainingRecord['status'] })}
                    className="w-full rounded border border-[#222731] bg-[#0B0D10] px-2 py-1.5 text-white font-mono"
                  >
                    <option value="AGENDADA">AGENDADA</option>
                    <option value="CONCLUIDA">CONCLUIDA</option>
                    <option value="A_EXPIRAR">A_EXPIRAR</option>
                    <option value="EXPIRADA">EXPIRADA</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-amber-300 block mb-1 font-bold">Justificação (Auditoria)</label>
                <input
                  type="text"
                  value={trainingForm.reason}
                  onChange={(e) => setTrainingForm({ ...trainingForm, reason: e.target.value })}
                  placeholder="Ex: Renovação obrigatória CAM / certificação técnica..."
                  className="w-full rounded border border-amber-500/30 bg-[#0B0D10] px-3 py-2 text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowTrainingModal(false)} className="px-4 py-2 rounded-lg border border-[#222731] text-slate-300 cursor-pointer">Cancelar</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold cursor-pointer">Guardar &amp; Auditar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
