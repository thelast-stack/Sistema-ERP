import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FileText,
  ImagePlus,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  companyConfigService,
  CompanyProfileConfig,
} from '../../services/companyConfigService';
import { NexxusUser } from '../../types';

interface CompanySetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: NexxusUser | null;
  onDataModeChanged?: () => void;
}

const ANGOLA_PROVINCES = [
  'Luanda',
  'Benguela',
  'Huambo',
  'Huíla',
  'Cabinda',
  'Lunda Sul',
  'Lunda Norte',
  'Malanje',
  'Namibe',
  'Kwanza Sul',
  'Kwanza Norte',
  'Zaire',
  'Uíge',
  'Bié',
  'Moxico',
  'Cunene',
  'Cuando Cubango',
  'Bengo',
];

export const CompanySetupModal: React.FC<CompanySetupModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onDataModeChanged,
}) => {
  const [activeTab, setActiveTab] = useState<'identity' | 'day1'>('identity');
  const [form, setForm] = useState<CompanyProfileConfig>(() => companyConfigService.getConfig());
  const [editReason, setEditReason] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Day 1 Clean Production state
  const [keepFleetAndDrivers, setKeepFleetAndDrivers] = useState(false);
  const [clearWarehouseDemo, setClearWarehouseDemo] = useState(false);
  const [confirmCleanWord, setConfirmCleanWord] = useState('');
  const [cleanReason, setCleanReason] = useState('');
  const [confirmRestoreStep, setConfirmRestoreStep] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(companyConfigService.getConfig());
      setFeedback(null);
      setEditReason('');
      setConfirmCleanWord('');
      setCleanReason('');
      setConfirmRestoreStep(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      setFeedback({
        type: 'error',
        text: 'O logotipo deve ter no máximo 200 KB (PNG, JPG ou SVG) para sincronização rápida.',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
        setFeedback({ type: 'success', text: 'Pré-visualização do logotipo carregada. Clique em Guardar para aplicar.' });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.companyName.trim() || !form.nif.trim()) {
      setFeedback({ type: 'error', text: 'Razão Social e NIF são obrigatórios para conformidade AGT.' });
      return;
    }
    companyConfigService.updateConfig(
      {
        companyName: form.companyName.trim(),
        tradeName: form.tradeName.trim() || form.companyName.trim(),
        nif: form.nif.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        province: form.province,
        phone: form.phone.trim(),
        email: form.email.trim(),
        bankName: form.bankName.trim(),
        iban: form.iban.trim(),
        agtSeriesPrefix: form.agtSeriesPrefix.trim().toUpperCase() || 'NX2026',
        agtSoftwareCert: form.agtSoftwareCert.trim() || '048/AGT/2026',
        commercialRegistry: form.commercialRegistry.trim(),
        logoDataUrl: form.logoDataUrl || '',
      },
      editReason || 'Configuração da identidade corporativa e dados fiscais AGT.',
      currentUser
    );
    setFeedback({
      type: 'success',
      text: 'Identidade da empresa atualizada em tempo real (Menu, Faturas AGT, PDFs e Nuvem Firestore).',
    });
    setEditReason('');
  };

  const handleStartCleanProduction = () => {
    if (confirmCleanWord.trim().toUpperCase() !== 'LIMPAR') {
      setFeedback({ type: 'error', text: 'Escreva LIMPAR no campo de confirmação para iniciar a Base Limpa.' });
      return;
    }
    const updated = companyConfigService.startCleanProductionMode(
      {
        keepFleetAndDrivers,
        clearWarehouseDemo,
      },
      cleanReason || 'Arranque oficial em Modo Produção (Dia 1).',
      currentUser
    );
    setForm(updated);
    setConfirmCleanWord('');
    setCleanReason('');
    setFeedback({
      type: 'success',
      text: 'Modo Produção (Dia 1) ativado! Registos fictícios limpos e ação registada no Audit Log.',
    });
    if (onDataModeChanged) {
      onDataModeChanged();
    }
  };

  const handleRestoreDemo = () => {
    const updated = companyConfigService.restoreDemoData(currentUser);
    setForm(updated);
    setConfirmRestoreStep(false);
    setFeedback({
      type: 'success',
      text: 'Dados de Demonstração (Angola) repostos com sucesso.',
    });
    if (onDataModeChanged) {
      onDataModeChanged();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-3xl max-h-[92vh] overflow-hidden rounded-2xl border border-[#242B37] bg-[#0F131A] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1F2631] bg-[#0B0E14]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Configuração da Empresa &amp; Dia 1</h2>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                    form.mode === 'PRODUCTION'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  }`}
                >
                  {form.mode === 'PRODUCTION' ? 'MODO PRODUÇÃO' : 'MODO DEMONSTRAÇÃO'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Personalize a identidade fiscal AGT da sua transportadora e prepare o arranque oficial.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#191F2B] transition cursor-pointer"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 px-6 pt-3 border-b border-[#1F2631] bg-[#0D1017]">
          <button
            type="button"
            onClick={() => {
              setActiveTab('identity');
              setFeedback(null);
            }}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'identity'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Identidade, Logotipo &amp; Dados Fiscais AGT</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('day1');
              setFeedback(null);
            }}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
              activeTab === 'day1'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Arranque Dia 1 (Base Limpa) &amp; Demo</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {feedback && (
            <div
              className={`rounded-xl px-4 py-3 text-xs font-medium flex items-center gap-2 border ${
                feedback.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <ShieldAlert className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {activeTab === 'identity' ? (
            <form onSubmit={handleSaveIdentity} className="space-y-5">
              {/* Logo Upload Card */}
              <div className="rounded-xl border border-[#222936] bg-[#141923] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-xl border border-[#2B3342] bg-[#0C1017] flex items-center justify-center overflow-hidden shrink-0">
                    {form.logoDataUrl ? (
                      <img
                        src={form.logoDataUrl}
                        alt="Logotipo da Empresa"
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <ImagePlus className="h-6 w-6 text-slate-500" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Logotipo da Transportadora</div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Exibido no menu lateral e cabeçalhos. PNG, JPG ou SVG até 200 KB.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D2432] hover:bg-[#263042] border border-[#2E384B] text-xs font-bold text-slate-200 cursor-pointer transition">
                    <Upload className="h-3.5 w-3.5 text-amber-400" />
                    <span>Carregar Logo</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  {form.logoDataUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, logoDataUrl: '' }))}
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 cursor-pointer"
                      title="Remover logotipo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Fields Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    Razão Social (Faturação AGT) *
                  </label>
                  <input
                    type="text"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs text-white focus:border-amber-500 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    Nome Comercial (Marca no ERP) *
                  </label>
                  <input
                    type="text"
                    value={form.tradeName}
                    onChange={(e) => setForm({ ...form, tradeName: e.target.value })}
                    className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs text-white focus:border-amber-500 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    NIF Coletivo Angolano *
                  </label>
                  <input
                    type="text"
                    value={form.nif}
                    onChange={(e) => setForm({ ...form, nif: e.target.value })}
                    placeholder="5417088921"
                    className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs font-mono text-white focus:border-amber-500 outline-none"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    Morada / Sede Operacional
                  </label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs text-white focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    Cidade / Município
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs text-white focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    Província
                  </label>
                  <select
                    value={form.province}
                    onChange={(e) => setForm({ ...form, province: e.target.value })}
                    className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs text-white focus:border-amber-500 outline-none"
                  >
                    {ANGOLA_PROVINCES.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    Telefone Principal
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+244 923 000 000"
                    className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs font-mono text-white focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    E-mail Institucional / Faturação
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs text-white focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    Banco Principal (Recebimentos)
                  </label>
                  <input
                    type="text"
                    value={form.bankName}
                    onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                    className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs text-white focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    IBAN Angolano (Faturas &amp; Pró-formas)
                  </label>
                  <input
                    type="text"
                    value={form.iban}
                    onChange={(e) => setForm({ ...form, iban: e.target.value })}
                    placeholder="AO06 0040 ..."
                    className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs font-mono text-white focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    Prefixo Série Fiscal AGT
                  </label>
                  <input
                    type="text"
                    value={form.agtSeriesPrefix}
                    onChange={(e) => setForm({ ...form, agtSeriesPrefix: e.target.value })}
                    className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs font-mono uppercase text-white focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    Motivo da Alteração (Audit Log)
                  </label>
                  <input
                    type="text"
                    value={editReason}
                    onChange={(e) => setEditReason(e.target.value)}
                    placeholder="Ex: Onboarding da transportadora cliente"
                    className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs text-white focus:border-amber-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#1F2631]">
                <span className="text-[11px] text-slate-500 font-mono">
                  Última atualização: {new Date(form.configuredAt).toLocaleString('pt-AO')} ({form.updatedBy})
                </span>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer shadow-lg shadow-amber-500/20"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Guardar Identidade da Empresa</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Clean Production Base Card */}
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Iniciar Base Limpa (Modo Produção — Dia 1)
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Remove as ordens de transporte, faturas, manutenções, abastecimentos, ocorrências e folhas de
                      demonstração para que a sua empresa comece com dados 100% reais. A{' '}
                      <strong className="text-white">configuração da empresa</strong>, a sua{' '}
                      <strong className="text-white">sessão de Administrador</strong> e o{' '}
                      <strong className="text-white">Audit Log Anti-Fraude</strong> são preservados.
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pl-1">
                  <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!keepFleetAndDrivers}
                      onChange={(e) => setKeepFleetAndDrivers(!e.target.checked)}
                      className="rounded border-slate-600 bg-[#0B0E14] text-emerald-500"
                    />
                    <span>Limpar também viaturas e motoristas fictícios (recomendado para Dia 1)</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={clearWarehouseDemo}
                      onChange={(e) => setClearWarehouseDemo(e.target.checked)}
                      className="rounded border-slate-600 bg-[#0B0E14] text-emerald-500"
                    />
                    <span>Reiniciar catálogo de demonstração do Armazém local</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                      Escreva <span className="text-amber-400 font-bold">LIMPAR</span> para confirmar
                    </label>
                    <input
                      type="text"
                      value={confirmCleanWord}
                      onChange={(e) => setConfirmCleanWord(e.target.value)}
                      placeholder="LIMPAR"
                      className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs font-mono uppercase text-white focus:border-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                      Motivo / Registo de Auditoria
                    </label>
                    <input
                      type="text"
                      value={cleanReason}
                      onChange={(e) => setCleanReason(e.target.value)}
                      placeholder="Ex: Início de operação real da transportadora"
                      className="w-full rounded-lg border border-[#262E3D] bg-[#0B0E14] px-3 py-2 text-xs text-white focus:border-emerald-500 outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleStartCleanProduction}
                    disabled={confirmCleanWord.trim().toUpperCase() !== 'LIMPAR'}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs transition cursor-pointer disabled:cursor-not-allowed"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Iniciar Base Limpa (Modo Produção)</span>
                  </button>
                </div>
              </div>

              {/* Restore Demo Data Card */}
              <div className="rounded-xl border border-[#242B37] bg-[#141923] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <RotateCcw className="h-4 w-4 text-amber-400" />
                    <span>Restaurar Dados de Demonstração (Angola)</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Repõe cargas, corredores EN100/EN230, frota de exemplo e faturas fictícias para demonstrações comerciais ou formação interna.
                  </p>
                </div>
                <div className="shrink-0">
                  {!confirmRestoreStep ? (
                    <button
                      type="button"
                      onClick={() => setConfirmRestoreStep(true)}
                      className="px-4 py-2 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-bold text-xs transition cursor-pointer"
                    >
                      Restaurar Demo
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmRestoreStep(false)}
                        className="px-3 py-2 rounded-lg border border-[#2B3342] text-slate-300 text-xs hover:text-white cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={handleRestoreDemo}
                        className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                      >
                        Confirmar Reposição
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
