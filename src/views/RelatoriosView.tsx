import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { MONTHLY_CHART_DATA } from '../data/seedData';
import { useBakery } from '../context/BakeryContext';
import { exportToCSV, formatMT, formatMTShort } from '../utils/format';

export const RelatoriosView: React.FC = () => {
  const { state, kpis, showToast } = useBakery();
  const [period, setPeriod] = useState<'7d' | 'mes' | '6m'>('mes');

  const stats = useMemo(() => {
    if (period === '7d') {
      const revenue = kpis.semana.entradas;
      const expenses = kpis.semana.saidas;
      return {
        label: 'Últimos 7 dias',
        revenue,
        expenses,
        net: revenue - expenses,
        marginPct: revenue > 0 ? ((revenue - expenses) / revenue) * 100 : 0,
      };
    }
    if (period === '6m') {
      const revenue = MONTHLY_CHART_DATA.reduce((a, b) => a + b.entradas, 0);
      const expenses = MONTHLY_CHART_DATA.reduce((a, b) => a + b.saidas, 0);
      return {
        label: 'Últimos 6 meses',
        revenue,
        expenses,
        net: revenue - expenses,
        marginPct: revenue > 0 ? ((revenue - expenses) / revenue) * 100 : 0,
      };
    }
    const revenue = kpis.monthRevenue;
    const expenses = 21800;
    return {
      label: 'Dezembro 2026',
      revenue,
      expenses,
      net: revenue - expenses,
      marginPct: revenue > 0 ? ((revenue - expenses) / revenue) * 100 : 0,
    };
  }, [period, kpis]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, { type: 'entrada' | 'saida'; total: number }>();
    state.movements.forEach((m) => {
      const prev = map.get(m.category);
      if (prev) prev.total += m.amount;
      else map.set(m.category, { type: m.type, total: m.amount });
    });
    const list = Array.from(map.entries()).map(([category, info]) => ({
      category,
      ...info,
    }));
    return list.sort((a, b) => b.total - a.total);
  }, [state.movements]);

  const maxCat = Math.max(...categoryBreakdown.map((c) => c.total), 1);

  const handleExport = () => {
    exportToCSV(
      `sena-padaria-relatorio-${period}.csv`,
      ['Categoria', 'Tipo', 'Total (MT)'],
      categoryBreakdown.map((c) => [
        c.category,
        c.type === 'entrada' ? 'Entrada' : 'Saída',
        c.total,
      ])
    );
    showToast('Relatório exportado em CSV', 'success');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-secondary">
            ANÁLISE FINANCEIRA
          </span>
          <h1 className="font-headline font-bold text-[26px] sm:text-[28px] leading-[34px] tracking-[-0.4px] text-light-on-surface">
            Relatórios
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <div className="inline-flex p-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant">
            {(
              [
                { id: '7d', label: '7 dias' },
                { id: 'mes', label: 'Este mês' },
                { id: '6m', label: '6 meses' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`px-3.5 py-1 rounded-full font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  period === opt.id
                    ? 'bg-light-primary-container text-white'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline-variant bg-white text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors"
          >
            <Printer className="w-4 h-4" />
            Imprimir
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-secondary text-white text-[13px] font-semibold hover:bg-light-primary-container transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
        </div>
      </header>

      {/* P&L Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.5px] text-light-on-surface-variant">
            RECEITA BRUTA
          </span>
          <span className="font-headline font-bold text-[22px] text-brand-emerald tabular-nums">
            {formatMT(stats.revenue)}
          </span>
          <span className="text-[12px] text-light-on-surface-variant">{stats.label}</span>
        </article>

        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.5px] text-light-on-surface-variant">
            DESPESAS
          </span>
          <span className="font-headline font-bold text-[22px] text-light-error tabular-nums">
            {formatMT(stats.expenses)}
          </span>
          <span className="text-[12px] text-light-on-surface-variant">Matéria-prima e operação</span>
        </article>

        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.5px] text-light-on-surface-variant">
            RESULTADO LÍQUIDO
          </span>
          <span className="font-headline font-bold text-[22px] text-light-primary tabular-nums">
            {formatMT(stats.net)}
          </span>
          <span className="text-[12px] text-light-on-surface-variant">Antes de impostos</span>
        </article>

        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-1">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.5px] text-light-on-surface-variant">
            MARGEM OPERACIONAL
          </span>
          <span className="font-headline font-bold text-[22px] text-light-secondary tabular-nums">
            {stats.marginPct.toFixed(1).replace('.', ',')}%
          </span>
          <span className="text-[12px] text-light-on-surface-variant">
            Folha est.: {formatMTShort(kpis.totalPayroll)}/mês
          </span>
        </article>
      </section>

      {/* Monthly Breakdown Table & Category Bars */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-stretch">
        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-4">
          <h2 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
            DISTRIBUIÇÃO POR CATEGORIA
          </h2>
          <div className="flex flex-col gap-3.5">
            {categoryBreakdown.map((item) => {
              const pct = Math.max(8, Math.round((item.total / maxCat) * 100));
              const isIn = item.type === 'entrada';
              return (
                <div key={item.category} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[13.5px]">
                    <span className="font-title font-semibold text-light-on-surface">
                      {item.category}
                    </span>
                    <span
                      className={`font-mono text-[12.5px] font-medium tabular-nums ${
                        isIn ? 'text-brand-emerald' : 'text-light-error'
                      }`}
                    >
                      {isIn ? '+ ' : '– '}
                      {formatMT(item.total)}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-light-surface-container-low overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isIn ? 'bg-light-secondary' : 'bg-brand-red'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-4">
          <h2 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
            EVOLUÇÃO MENSAL (ÚLTIMOS 6 MESES)
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13.5px]">
              <thead>
                <tr className="border-b border-light-outline-variant text-[11px] uppercase tracking-[0.5px] text-light-on-surface-variant">
                  <th className="py-2">Mês</th>
                  <th className="py-2 text-right">Entradas</th>
                  <th className="py-2 text-right">Saídas</th>
                  <th className="py-2 text-right">Saldo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {MONTHLY_CHART_DATA.map((pt) => (
                  <tr key={pt.month}>
                    <td className="py-2.5 font-semibold capitalize text-light-on-surface">
                      {pt.shortLabel}
                    </td>
                    <td className="py-2.5 text-right font-mono text-brand-emerald tabular-nums">
                      {formatMTShort(pt.entradas)}
                    </td>
                    <td className="py-2.5 text-right font-mono text-light-error tabular-nums">
                      {formatMTShort(pt.saidas)}
                    </td>
                    <td className="py-2.5 text-right font-mono font-semibold text-light-primary tabular-nums">
                      {formatMTShort(pt.entradas - pt.saidas)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </div>
  );
};
