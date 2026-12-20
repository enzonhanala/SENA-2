import React, { useState } from 'react';
import { UserPlus, Trash2, ShieldCheck, Activity, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { TeamPermissions, TeamRole } from '../types/erp';
import { getInitials } from '../utils/format';

const PERMISSION_LABELS: { key: keyof TeamPermissions; label: string }[] = [
  { key: 'visaoGeral', label: 'Visão geral' },
  { key: 'calculadora', label: 'Calculadora' },
  { key: 'fluxo', label: 'Fluxo de caixa' },
  { key: 'funcionarios', label: 'Funcionários' },
  { key: 'relatorios', label: 'Relatórios' },
  { key: 'equipa', label: 'Gerir equipa' },
];

export const EquipaView: React.FC = () => {
  const { state, addTeamMember, toggleTeamPermission, deleteTeamMember } = useBakery();

  const [showInvite, setShowInvite] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<TeamRole>('Caixa');

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    addTeamMember({
      name: name.trim(),
      email: email.trim(),
      role,
      permissions: {
        visaoGeral: true,
        calculadora: role === 'Gerente' || role === 'Proprietário',
        fluxo: true,
        funcionarios: role === 'Gerente' || role === 'Proprietário',
        relatorios: role === 'Contabilista' || role === 'Proprietário',
        equipa: role === 'Proprietário',
      },
    });
    setName('');
    setEmail('');
    setShowInvite(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-secondary">
            ACESSOS E PERMISSÕES
          </span>
          <h1 className="font-headline font-bold text-[26px] sm:text-[28px] leading-[34px] tracking-[-0.4px] text-light-on-surface">
            Equipa
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowInvite((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-light-secondary text-light-on-secondary hover:bg-light-primary-container font-label text-[13px] font-semibold shadow-sm transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          {showInvite ? <X className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
          {showInvite ? 'Fechar' : 'Convidar membro'}
        </button>
      </header>

      {showInvite && (
        <form
          onSubmit={handleInvite}
          className="p-gutter-lg rounded-[16px] bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3"
        >
          <h2 className="font-title font-semibold text-[15px] text-light-primary">
            Enviar convite de acesso
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome completo"
              className="rounded-[12px] border border-light-outline-variant bg-white px-3.5 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@exemplo.co.mz"
              className="rounded-[12px] border border-light-outline-variant bg-white px-3.5 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as TeamRole)}
              className="rounded-[12px] border border-light-outline-variant bg-white px-3.5 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
            >
              <option value="Gerente">Gerente</option>
              <option value="Caixa">Caixa</option>
              <option value="Contabilista">Contabilista</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowInvite(false)}
              className="px-4 py-2 rounded-full border border-light-outline-variant bg-white text-[13px] font-semibold text-light-on-surface-variant"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-light-primary-container text-white text-[13px] font-semibold"
            >
              Enviar convite
            </button>
          </div>
        </form>
      )}

      {/* Permissions Matrix */}
      <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-gutter-md">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-light-secondary" />
          <h2 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
            UTILIZADORES E PERMISSÕES
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-light-outline-variant text-[11px] font-semibold uppercase tracking-[0.5px] text-light-on-surface-variant">
                <th className="py-2.5 pr-4">Membro</th>
                <th className="py-2.5 px-2">Função</th>
                {PERMISSION_LABELS.map((p) => (
                  <th key={p.key} className="py-2.5 px-2 text-center">
                    {p.label}
                  </th>
                ))}
                <th className="py-2.5 pl-2 text-right">Remover</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-[13.5px]">
              {state.team.map((m) => (
                <tr key={m.id}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-light-primary-container text-white flex items-center justify-center font-label text-[12px] font-semibold shrink-0">
                        {getInitials(m.name)}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-title font-semibold text-light-on-surface truncate">
                          {m.name}
                        </span>
                        <span className="text-[12px] text-light-on-surface-variant truncate">
                          {m.email} · {m.status === 'Ativo' ? m.lastAccess : 'Convite pendente'}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 font-medium text-light-primary whitespace-nowrap">
                    {m.role}
                  </td>
                  {PERMISSION_LABELS.map((p) => {
                    const checked = m.permissions[p.key];
                    const disabled = m.role === 'Proprietário';
                    return (
                      <td key={p.key} className="py-3 px-2 text-center">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled}
                          onChange={() => toggleTeamPermission(m.id, p.key)}
                          aria-label={`${p.label} para ${m.name}`}
                          className="w-4 h-4 accent-[#0052D3] rounded cursor-pointer disabled:opacity-50"
                        />
                      </td>
                    );
                  })}
                  <td className="py-3 pl-2 text-right">
                    {m.role !== 'Proprietário' && (
                      <button
                        type="button"
                        onClick={() => deleteTeamMember(m.id)}
                        aria-label={`Remover ${m.name}`}
                        className="p-1.5 rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      {/* Activity Log */}
      <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-light-secondary" />
          <h2 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
            ATIVIDADE RECENTE
          </h2>
        </div>

        <div className="divide-y divide-light-outline-variant">
          {state.activityLog.slice(0, 8).map((item) => (
            <div
              key={item.id}
              className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[13.5px]"
            >
              <span className="text-light-on-surface">
                <strong className="font-semibold text-light-primary">{item.actor}</strong>{' '}
                {item.action}
              </span>
              <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums shrink-0">
                {item.timestamp}
              </span>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
};
