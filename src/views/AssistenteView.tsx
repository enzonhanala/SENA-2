import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  TrendingUp,
  AlertTriangle,
  Sliders,
  ArrowUpRight,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { formatMT } from '../utils/format';

export const AssistenteView: React.FC = () => {
  const {
    state,
    kpis,
    setActiveSection,
    toggleChecklistItem,
    addChecklistItem,
    deleteChecklistItem,
  } = useBakery();

  const [flourDeltaPct, setFlourDeltaPct] = useState(10);
  const [newTask, setNewTask] = useState('');
  const [newTaskCat, setNewTaskCat] = useState<'Produção' | 'Caixa' | 'Stock'>('Produção');

  const insights = useMemo(() => {
    const lowMargin = state.products.filter((p) => p.targetMargin < 40);
    const bestMargin = [...state.products].sort((a, b) => b.targetMargin - a.targetMargin)[0];
    const targetProgress = Math.min(
      100,
      Math.round((kpis.hoje.entradas / Math.max(state.settings.dailyTarget, 1)) * 100)
    );
    const remaining = Math.max(0, state.settings.dailyTarget - kpis.hoje.entradas);

    return {
      lowMargin,
      bestMargin,
      targetProgress,
      remaining,
      payrollRatio:
        kpis.monthRevenue > 0
          ? Math.round((kpis.totalPayroll / kpis.monthRevenue) * 100)
          : 0,
    };
  }, [state.products, state.settings.dailyTarget, kpis]);

  const simulation = useMemo(() => {
    const bread = state.products.find((p) => p.name.toLowerCase().includes('pão francês')) ?? state.products[0];
    if (!bread) return null;
    const baseCost = bread.unitCost;
    const flourWeightShare = 0.52;
    const newUnitCost = baseCost * (1 + (flourDeltaPct / 100) * flourWeightShare);
    const currentMarginPct = ((bread.unitPrice - baseCost) / Math.max(bread.unitPrice, 0.01)) * 100;
    const newMarginPct = ((bread.unitPrice - newUnitCost) / Math.max(bread.unitPrice, 0.01)) * 100;
    const suggestedPrice = newUnitCost / (1 - bread.targetMargin / 100);
    return {
      productName: bread.name,
      baseCost,
      newUnitCost,
      currentMarginPct,
      newMarginPct,
      suggestedPrice,
    };
  }, [state.products, flourDeltaPct]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    addChecklistItem(newTask, newTaskCat);
    setNewTask('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <header className="flex flex-col gap-0.5">
        <span className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-secondary">
          APOIO À DECISÃO
        </span>
        <h1 className="font-headline font-bold text-[26px] sm:text-[28px] leading-[34px] tracking-[-0.4px] text-light-on-surface">
          Assistente de gestão
        </h1>
      </header>

      {/* Daily Goal Card */}
      <section className="rounded-[20px] bg-gradient-to-br from-brand-navy via-light-primary-container to-brand-navy-deep text-white p-gutter-xl shadow-md flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-inverse-primary">
              META DIÁRIA DE VENDAS
            </span>
            <p className="font-headline font-bold text-[28px] text-brand-emerald-bright tabular-nums">
              {formatMT(kpis.hoje.entradas)}{' '}
              <span className="text-[16px] font-medium text-light-inverse-primary">
                / {formatMT(state.settings.dailyTarget)}
              </span>
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-[13px] font-semibold tabular-nums">
            {insights.targetProgress}% atingido
          </span>
        </div>

        <div className="w-full h-3 rounded-full bg-light-primary overflow-hidden">
          <div
            className="h-full rounded-full bg-brand-emerald-bright transition-all duration-300"
            style={{ width: `${insights.targetProgress}%` }}
          />
        </div>

        <p className="text-[13.5px] text-light-inverse-on-surface">
          {insights.remaining > 0
            ? `Faltam ${formatMT(insights.remaining)} para atingir o objetivo definido para hoje. Aproveita o lanche das 16h–18h.`
            : 'Parabéns! A meta diária de vendas foi superada.'}
        </p>
      </section>

      {/* Diagnostic Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center gap-2 text-brand-emerald">
            <TrendingUp className="w-5 h-5" />
            <h2 className="font-label text-[12px] font-semibold uppercase tracking-[0.5px]">
              MELHOR MARGEM
            </h2>
          </div>
          <p className="font-body text-[14px] text-light-on-surface">
            <strong>{insights.bestMargin?.name ?? '—'}</strong> lidera em rentabilidade com{' '}
            <strong className="tabular-nums">{insights.bestMargin?.targetMargin ?? 0}%</strong> de margem.
          </p>
          <button
            type="button"
            onClick={() => setActiveSection('calculadora')}
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-light-secondary hover:text-light-primary self-start"
          >
            Ver ficha técnica <ArrowUpRight className="w-4 h-4" />
          </button>
        </article>

        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center gap-2 text-light-error">
            <AlertTriangle className="w-5 h-5" />
            <h2 className="font-label text-[12px] font-semibold uppercase tracking-[0.5px]">
              REVISÃO DE PREÇO
            </h2>
          </div>
          <p className="font-body text-[14px] text-light-on-surface">
            {insights.lowMargin.length > 0
              ? `${insights.lowMargin.length} produto(s) têm margem abaixo de 40% (ex.: ${insights.lowMargin[0].name}).`
              : 'Todos os teus produtos estão com margem igual ou superior a 40%.'}
          </p>
          <button
            type="button"
            onClick={() => setActiveSection('calculadora')}
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-light-secondary hover:text-light-primary self-start"
          >
            Ajustar preços <ArrowUpRight className="w-4 h-4" />
          </button>
        </article>

        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center gap-2 text-light-secondary">
            <Sliders className="w-5 h-5" />
            <h2 className="font-label text-[12px] font-semibold uppercase tracking-[0.5px]">
              PESO DA FOLHA
            </h2>
          </div>
          <p className="font-body text-[14px] text-light-on-surface">
            Salários ativos representam cerca de{' '}
            <strong className="tabular-nums">{insights.payrollRatio}%</strong> da faturação mensal registada.
          </p>
          <button
            type="button"
            onClick={() => setActiveSection('funcionarios')}
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-light-secondary hover:text-light-primary self-start"
          >
            Gerir turnos <ArrowUpRight className="w-4 h-4" />
          </button>
        </article>
      </section>

      {/* Simulator & Daily Checklist */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-stretch">
        {/* Flour Price Impact Simulator */}
        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-5">
          <div>
            <h2 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
              SIMULADOR DE CUSTOS
            </h2>
            <p className="font-title font-semibold text-[16px] text-light-on-surface mt-1">
              E se a farinha de trigo variar de preço?
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-light-on-surface-variant">Variação do preço da farinha</span>
              <span className="font-mono font-semibold text-light-primary tabular-nums">
                {flourDeltaPct > 0 ? `+${flourDeltaPct}%` : `${flourDeltaPct}%`}
              </span>
            </div>
            <input
              type="range"
              min={-20}
              max={40}
              value={flourDeltaPct}
              onChange={(e) => setFlourDeltaPct(Number(e.target.value))}
              className="w-full accent-[#0052D3]"
            />
            <div className="flex justify-between text-[11px] text-light-on-surface-variant tabular-nums">
              <span>-20%</span>
              <span>0%</span>
              <span>+40%</span>
            </div>
          </div>

          {simulation && (
            <div className="rounded-[14px] bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2.5 text-[13.5px]">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Produto base</span>
                <span className="font-semibold text-light-primary">{simulation.productName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Custo unitário projetado</span>
                <span className="font-mono tabular-nums">
                  {formatMT(simulation.baseCost)} → <strong>{formatMT(simulation.newUnitCost)}</strong>
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Margem sem reajuste</span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    simulation.newMarginPct < 40 ? 'text-light-error' : 'text-brand-emerald'
                  }`}
                >
                  {simulation.currentMarginPct.toFixed(1)}% → {simulation.newMarginPct.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-light-outline-variant">
                <span className="font-medium text-light-primary">Novo preço sugerido</span>
                <span className="font-headline font-bold text-light-secondary tabular-nums">
                  {formatMT(simulation.suggestedPrice)}
                </span>
              </div>
            </div>
          )}
        </article>

        {/* Operational Checklist */}
        <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
                LISTA DO DIA
              </h2>
              <p className="font-title font-semibold text-[16px] text-light-on-surface mt-1">
                Prioridades da padaria
              </p>
            </div>
            <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
              {state.checklist.filter((c) => c.done).length}/{state.checklist.length} feitas
            </span>
          </div>

          <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Adicionar tarefa do turno..."
              className="flex-1 rounded-[12px] border border-light-outline-variant bg-light-surface px-3.5 py-2 text-[13.5px] focus:border-light-secondary focus:outline-none"
            />
            <select
              value={newTaskCat}
              onChange={(e) => setNewTaskCat(e.target.value as 'Produção' | 'Caixa' | 'Stock')}
              className="rounded-[12px] border border-light-outline-variant bg-light-surface px-2.5 py-2 text-[13px]"
            >
              <option value="Produção">Produção</option>
              <option value="Caixa">Caixa</option>
              <option value="Stock">Stock</option>
            </select>
            <button
              type="submit"
              aria-label="Adicionar tarefa"
              className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-[12px] bg-light-secondary text-white text-[13px] font-semibold hover:bg-light-primary-container transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="divide-y divide-light-outline-variant">
            {state.checklist.map((item) => (
              <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleChecklistItem(item.id)}
                  className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                >
                  {item.done ? (
                    <CheckSquare className="w-4 h-4 text-brand-emerald shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-light-on-surface-variant shrink-0" />
                  )}
                  <span
                    className={`text-[13.5px] truncate ${
                      item.done
                        ? 'line-through text-light-on-surface-variant'
                        : 'text-light-on-surface'
                    }`}
                  >
                    {item.text}
                  </span>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-medium text-light-on-surface-variant">
                    {item.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteChecklistItem(item.id)}
                    aria-label="Remover tarefa"
                    className="p-1 rounded-full text-light-on-surface-variant hover:text-light-error"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
};
