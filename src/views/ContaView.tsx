import React, { useState } from 'react';
import { Save, RotateCcw, Download } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { getInitials } from '../utils/format';

export const ContaView: React.FC = () => {
  const { state, updateSettings, resetAllData, showToast } = useBakery();

  const [ownerName, setOwnerName] = useState(state.settings.ownerName);
  const [businessName, setBusinessName] = useState(state.settings.businessName);
  const [businessType, setBusinessType] = useState(state.settings.businessType);
  const [location, setLocation] = useState(state.settings.location);
  const [phone, setPhone] = useState(state.settings.phone);
  const [email, setEmail] = useState(state.settings.email);
  const [dailyTarget, setDailyTarget] = useState(String(state.settings.dailyTarget));
  const [lowCashAlert, setLowCashAlert] = useState(String(state.settings.lowCashAlert));
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      ownerName: ownerName.trim() || 'Enzo Nhanala',
      businessName: businessName.trim() || 'SENA Padaria',
      businessType: businessType.trim() || 'Padaria',
      location: location.trim(),
      phone: phone.trim(),
      email: email.trim(),
      dailyTarget: Math.max(100, Number(dailyTarget) || 22000),
      lowCashAlert: Math.max(0, Number(lowCashAlert) || 5000),
    });
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sena-padaria-backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Cópia de segurança transferida', 'success');
  };

  return (
    <div className="flex flex-col gap-gutter-lg max-w-4xl">
      {/* Header */}
      <header className="flex flex-col gap-0.5">
        <span className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-secondary">
          PREFERÊNCIAS
        </span>
        <h1 className="font-headline font-bold text-[26px] sm:text-[28px] leading-[34px] tracking-[-0.4px] text-light-on-surface">
          Conta
        </h1>
      </header>

      {/* Profile Header Card */}
      <section className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-light-primary-container text-white flex items-center justify-center font-headline font-bold text-[22px] shrink-0">
            {getInitials(ownerName)}
          </div>
          <div>
            <h2 className="font-headline font-bold text-[20px] text-light-on-surface">
              {ownerName}
            </h2>
            <p className="text-[13.5px] text-light-on-surface-variant">
              {businessName} · {location}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDownloadBackup}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors"
        >
          <Download className="w-4 h-4" />
          Exportar backup JSON
        </button>
      </section>

      {/* Settings Form */}
      <form
        onSubmit={handleSave}
        className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-5"
      >
        <h2 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
          DADOS DO ESTABELECIMENTO E PROPRIETÁRIO
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Nome do proprietário
            </label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Nome da empresa
            </label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Tipo de negócio
            </label>
            <input
              type="text"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className="rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Localização
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Telefone
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              E-mail
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Meta diária de vendas (MT)
            </label>
            <input
              type="number"
              min="0"
              value={dailyTarget}
              onChange={(e) => setDailyTarget(e.target.value)}
              className="rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2 font-mono text-[14px] tabular-nums focus:border-light-secondary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Alerta de caixa baixo (MT)
            </label>
            <input
              type="number"
              min="0"
              value={lowCashAlert}
              onChange={(e) => setLowCashAlert(e.target.value)}
              className="rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2 font-mono text-[14px] tabular-nums focus:border-light-secondary focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end pt-2 border-t border-light-outline-variant">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-secondary text-white font-label text-[13px] font-semibold hover:bg-light-primary-container transition-colors shadow-sm"
          >
            <Save className="w-4 h-4" />
            Guardar alterações
          </button>
        </div>
      </form>

      {/* Reset Demo Data */}
      <section className="p-gutter-lg rounded-[16px] bg-light-surface-container-low border border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-title font-semibold text-[15px] text-light-primary">
            Restaurar dados iniciais
          </h3>
          <p className="text-[13px] text-light-on-surface-variant">
            Repõe os movimentos, produtos, equipa e métricas originais da SENA Padaria.
          </p>
        </div>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-light-outline-variant bg-white text-light-error hover:bg-light-error-container/50 font-label text-[13px] font-semibold transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Restaurar
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 rounded-full border border-light-outline-variant bg-white text-[12.5px] font-semibold text-light-on-surface-variant"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                resetAllData();
                setConfirmReset(false);
              }}
              className="px-4 py-1.5 rounded-full bg-light-error text-white text-[12.5px] font-semibold"
            >
              Confirmar
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
