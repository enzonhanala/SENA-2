import React, { useMemo, useState } from 'react';
import {
  Plus,
  Download,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  Trash2,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { MovementCategory } from '../types/erp';
import { exportToCSV, formatMT, formatMTSigned } from '../utils/format';

export const FluxoCaixaView: React.FC = () => {
  const { state, kpis, openMovementModal, deleteMovement, showToast } = useBakery();

  const [typeFilter, setTypeFilter] = useState<'todos' | 'entrada' | 'saida'>('todos');
  const [catFilter, setCatFilter] = useState<'Todas' | MovementCategory>('Todas');
  const [search, setSearch] = useState('');

  const categories = useMemo(() => {
    const set = new Set<MovementCategory>();
    state.movements.forEach((m) => set.add(m.category));
    return Array.from(set);
  }, [state.movements]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.movements.filter((m) => {
      if (typeFilter !== 'todos' && m.type !== typeFilter) return false;
      if (catFilter !== 'Todas' && m.category !== catFilter) return false;
      if (
        q &&
        !m.title.toLowerCase().includes(q) &&
        !m.method.toLowerCase().includes(q) &&
        !m.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.movements, typeFilter, catFilter, search]);

  const summary = useMemo(() => {
    return filtered.reduce(
      (acc, m) => {
        if (m.type === 'entrada') acc.entradas += m.amount;
        else acc.saidas += m.amount;
        return acc;
      },
      { entradas: 0, saidas: 0 }
    );
  }, [filtered]);

  const handleExport = () => {
    exportToCSV(
      'sena-padaria-fluxo-caixa.csv',
      ['Data', 'Hora', 'Tipo', 'Descrição', 'Categoria', 'Método', 'Valor (MT)'],
      filtered.map((m) => [
        m.isoDate,
        m.time,
        m.type === 'entrada' ? 'Entrada' : 'Saída',
        m.title,
        m.category,
        m.method,
        m.type === 'entrada' ? m.amount : -m.amount,
      ])
    );
    showToast('Fluxo de caixa exportado em CSV', 'success');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-secondary">
            TESOURARIA
          </span>
          <h1 className="font-headline font-bold text-[26px] sm:text-[28px] leading-[34px] tracking-[-0.4px] text-light-on-surface">
            Fluxo de caixa
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-[13px] font-semibold transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={() => openMovementModal('entrada')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-secondary text-light-on-secondary hover:bg-light-primary-container font-label text-[13px] font-semibold shadow-sm transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Novo movimento
          </button>
        </div>
      </header>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.5px] text-light-on-surface-variant">
            SALDO ACTUAL TOTAL
          </span>
          <span className="font-headline font-bold text-[22px] text-light-primary tabular-nums">
            {formatMT(kpis.allTimeBalance)}
          </span>
          <span className="text-[12px] text-light-on-surface-variant">Acumulado global</span>
        </article>

        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.5px] text-light-on-surface-variant">
            ENTRADAS (FILTRO)
          </span>
          <span className="font-headline font-bold text-[22px] text-brand-emerald tabular-nums">
            + {formatMT(summary.entradas)}
          </span>
          <span className="text-[12px] text-light-on-surface-variant tabular-nums">
            {filtered.filter((m) => m.type === 'entrada').length} registo(s)
          </span>
        </article>

        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.5px] text-light-on-surface-variant">
            SAÍDAS (FILTRO)
          </span>
          <span className="font-headline font-bold text-[22px] text-light-error tabular-nums">
            – {formatMT(summary.saidas)}
          </span>
          <span className="text-[12px] text-light-on-surface-variant tabular-nums">
            {filtered.filter((m) => m.type === 'saida').length} registo(s)
          </span>
        </article>

        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.5px] text-light-on-surface-variant">
            LÍQUIDO DO FILTRO
          </span>
          <span
            className={`font-headline font-bold text-[22px] tabular-nums ${
              summary.entradas - summary.saidas >= 0 ? 'text-brand-emerald' : 'text-light-error'
            }`}
          >
            {summary.entradas - summary.saidas >= 0 ? '+ ' : '– '}
            {formatMT(summary.entradas - summary.saidas)}
          </span>
          <span className="text-[12px] text-light-on-surface-variant tabular-nums">
            {filtered.length} movimento(s)
          </span>
        </article>
      </section>

      {/* Filter & Ledger Card */}
      <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant">
              {(
                [
                  { id: 'todos', label: 'Todos' },
                  { id: 'entrada', label: 'Entradas' },
                  { id: 'saida', label: 'Saídas' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
                  className={`px-3.5 py-1 rounded-full font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                    typeFilter === tab.id
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as 'Todas' | MovementCategory)}
              aria-label="Filtrar por categoria"
              className="rounded-full border border-light-outline-variant bg-light-surface px-3.5 py-1.5 text-[12.5px] font-medium text-light-on-surface focus:border-light-secondary focus:outline-none"
            >
              <option value="Todas">Todas as categorias</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar descrição ou método..."
              className="pl-9 pr-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface text-[13px] w-full md:w-64 focus:border-light-secondary focus:outline-none"
            />
          </div>
        </div>

        <div className="divide-y divide-light-outline-variant">
          {filtered.length === 0 ? (
            <div className="py-10 text-center flex flex-col items-center gap-3">
              <p className="text-[14px] text-light-on-surface-variant">
                Nenhum movimento encontrado com os filtros atuais.
              </p>
              <button
                type="button"
                onClick={() => openMovementModal('entrada')}
                className="px-4 py-2 rounded-full bg-light-secondary text-white text-[13px] font-semibold"
              >
                Registar movimento
              </button>
            </div>
          ) : (
            filtered.map((m) => {
              const isIn = m.type === 'entrada';
              return (
                <div
                  key={m.id}
                  className="py-3.5 flex items-center justify-between gap-gutter-md hover:bg-light-surface-container-low/40 px-2 rounded-[10px] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        isIn
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-error-container text-light-on-error-container'
                      }`}
                    >
                      {isIn ? (
                        <ArrowDownLeft className="w-[18px] h-[18px]" />
                      ) : (
                        <ArrowUpRight className="w-[18px] h-[18px]" />
                      )}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-title font-semibold text-[15px] text-light-on-surface truncate">
                        {m.title}
                      </span>
                      <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums truncate">
                        {m.dateLabel} · {m.time} · {m.method} · {m.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`font-headline font-bold text-[15px] tabular-nums whitespace-nowrap ${
                        isIn ? 'text-brand-emerald' : 'text-light-error'
                      }`}
                    >
                      {formatMTSigned(m.amount, m.type, state.settings.currencySymbol)}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteMovement(m.id)}
                      aria-label={`Eliminar ${m.title}`}
                      className="p-1.5 rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </article>
    </div>
  );
};
