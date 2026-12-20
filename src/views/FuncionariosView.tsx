import React, { useMemo, useState } from 'react';
import { Plus, Phone, Trash2, UserCheck, UserX, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { StaffShift } from '../types/erp';
import { formatMT, getInitials, getTodayISODate } from '../utils/format';

export const FuncionariosView: React.FC = () => {
  const { state, kpis, addStaff, toggleStaffActive, deleteStaff } = useBakery();

  const [shiftFilter, setShiftFilter] = useState<'Todos' | StaffShift>('Todos');
  const [showAdd, setShowAdd] = useState(false);

  const [name, setName] = useState('');
  const [role, setRole] = useState('Padeiro');
  const [shift, setShift] = useState<StaffShift>('Manhã');
  const [phone, setPhone] = useState('');
  const [monthlySalary, setMonthlySalary] = useState('12000');

  const filtered = useMemo(() => {
    return state.staff.filter((s) => shiftFilter === 'Todos' || s.shift === shiftFilter);
  }, [state.staff, shiftFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addStaff({
      name: name.trim(),
      role: role.trim() || 'Colaborador',
      shift,
      phone: phone.trim() || '+258 84 000 0000',
      monthlySalary: Math.max(0, Number(monthlySalary) || 0),
      active: true,
      startDate: getTodayISODate(),
    });
    setName('');
    setPhone('');
    setShowAdd(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-secondary">
            RECURSOS HUMANOS
          </span>
          <h1 className="font-headline font-bold text-[26px] sm:text-[28px] leading-[34px] tracking-[-0.4px] text-light-on-surface">
            Funcionários
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-light-secondary text-light-on-secondary hover:bg-light-primary-container font-label text-[13px] font-semibold shadow-sm transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAdd ? 'Fechar formulário' : 'Novo funcionário'}
        </button>
      </header>

      {/* Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.5px] text-light-on-surface-variant">
            ACTIVOS AGORA
          </span>
          <span className="font-headline font-bold text-[24px] text-light-primary tabular-nums">
            {kpis.activeStaffCount}
          </span>
          <span className="text-[12px] text-light-on-surface-variant">
            de {state.staff.length} registado(s)
          </span>
        </article>

        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.5px] text-light-on-surface-variant">
            FOLHA SALARIAL MENSAL
          </span>
          <span className="font-headline font-bold text-[24px] text-light-primary tabular-nums">
            {formatMT(kpis.totalPayroll)}
          </span>
          <span className="text-[12px] text-light-on-surface-variant">
            Colaboradores ativos
          </span>
        </article>

        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.5px] text-light-on-surface-variant">
            TURNO PRINCIPAL
          </span>
          <span className="font-headline font-bold text-[24px] text-brand-emerald">
            {kpis.activeStaffShift}
          </span>
          <span className="text-[12px] text-light-on-surface-variant">
            Cobertura do pico 07h30–09h30
          </span>
        </article>
      </section>

      {/* Add Form */}
      {showAdd && (
        <form
          onSubmit={handleSubmit}
          className="p-gutter-lg rounded-[16px] bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-4"
        >
          <h2 className="font-title font-semibold text-[15px] text-light-primary">
            Registar colaborador
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome completo"
              className="rounded-[12px] border border-light-outline-variant bg-white px-3.5 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
            />
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Cargo (ex.: Padeiro)"
              className="rounded-[12px] border border-light-outline-variant bg-white px-3.5 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
            />
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value as StaffShift)}
              className="rounded-[12px] border border-light-outline-variant bg-white px-3.5 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
            >
              <option value="Manhã">Turno Manhã</option>
              <option value="Tarde">Turno Tarde</option>
              <option value="Noite">Turno Noite</option>
            </select>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+258 84..."
              className="rounded-[12px] border border-light-outline-variant bg-white px-3.5 py-2 text-[14px] focus:border-light-secondary focus:outline-none"
            />
            <input
              type="number"
              min="0"
              value={monthlySalary}
              onChange={(e) => setMonthlySalary(e.target.value)}
              placeholder="Salário mensal (MT)"
              className="rounded-[12px] border border-light-outline-variant bg-white px-3.5 py-2 font-mono text-[14px] tabular-nums focus:border-light-secondary focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 rounded-full border border-light-outline-variant bg-white text-[13px] font-semibold text-light-on-surface-variant"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-light-primary-container text-white text-[13px] font-semibold"
            >
              Guardar funcionário
            </button>
          </div>
        </form>
      )}

      {/* Directory */}
      <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
            QUADRO DE PESSOAL
          </h2>

          <div className="inline-flex p-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant">
            {(['Todos', 'Manhã', 'Tarde', 'Noite'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setShiftFilter(s)}
                className={`px-3 py-1 rounded-full font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  shiftFilter === s
                    ? 'bg-light-primary-container text-light-on-primary-container'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {filtered.map((member) => (
            <div
              key={member.id}
              className="p-4 rounded-[14px] border border-light-outline-variant bg-light-surface flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-light-primary-container text-white flex items-center justify-center font-label font-semibold text-[14px] shrink-0">
                    {getInitials(member.name)}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title font-semibold text-[15px] text-light-on-surface truncate">
                      {member.name}
                    </span>
                    <span className="text-[12.5px] text-light-on-surface-variant truncate">
                      {member.role} · Turno {member.shift}
                    </span>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold shrink-0 ${
                    member.active
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-light-surface-container text-light-on-surface-variant'
                  }`}
                >
                  {member.active ? 'Ativo' : 'Folga / Inativo'}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant text-[12.5px]">
                <div className="flex items-center gap-3 text-light-on-surface-variant">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Phone className="w-3.5 h-3.5" />
                    {member.phone}
                  </span>
                  <span className="font-mono font-semibold text-light-primary tabular-nums">
                    {formatMT(member.monthlySalary, { showDecimals: false })}/mês
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => toggleStaffActive(member.id)}
                    aria-label={member.active ? 'Marcar como inativo' : 'Ativar funcionário'}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-light-outline-variant bg-white text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors"
                  >
                    {member.active ? (
                      <>
                        <UserX className="w-3.5 h-3.5" /> Pausar
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-3.5 h-3.5" /> Ativar
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteStaff(member.id)}
                    aria-label={`Remover ${member.name}`}
                    className="p-1.5 rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
};
