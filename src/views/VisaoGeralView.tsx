import React, { useMemo, useRef, useState } from 'react';
import {
  Info,
  X,
  Plus,
  TrendingUp,
  Clock,
  Wallet,
  Package,
  ArrowDownLeft,
  ArrowUpRight,
  Lightbulb,
} from 'lucide-react';
import { AnalyticsCharts } from '../components/AnalyticsCharts';
import { useBakery } from '../context/BakeryContext';
import { formatMT, formatMTSigned, getInitials } from '../utils/format';

export const VisaoGeralView: React.FC = () => {
  const {
    state,
    kpis,
    setActiveSection,
    openMovementModal,
    dismissBanner,
  } = useBakery();

  const [period, setPeriod] = useState<'hoje' | 'semana'>('hoje');
  const [movFilter, setMovFilter] = useState<'todos' | 'entrada' | 'saida'>('todos');
  const hourlyRef = useRef<HTMLElement | null>(null);

  const activePeriodData = period === 'hoje' ? kpis.hoje : kpis.semana;

  const recentMovements = useMemo(() => {
    const filtered = state.movements.filter((m) =>
      movFilter === 'todos' ? true : m.type === movFilter
    );
    return filtered.slice(0, 4);
  }, [state.movements, movFilter]);

  const scrollToHourly = () => {
    hourlyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Top Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-secondary">
            PAINEL
          </span>
          <h1 className="font-headline font-bold text-[26px] sm:text-[28px] leading-[34px] tracking-[-0.4px] text-light-on-surface text-balance">
            Bem-vindo, {state.settings.ownerName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          {/* Sync Status */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
            <span
              role="status"
              aria-label="Sincronizado"
              className="inline-block w-2 h-2 rounded-full bg-brand-emerald"
            />
            <span className="font-body text-[12px] text-light-on-surface-variant">
              sincronizado
            </span>
          </div>

          {/* Quick Action CTA */}
          <button
            type="button"
            onClick={() => openMovementModal('entrada')}
            className="inline-flex items-center justify-center gap-gutter-sm px-4 py-2 rounded-full bg-light-secondary text-light-on-secondary hover:bg-light-primary-container active:scale-[0.98] transition-all duration-150 shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span className="font-label text-[13px] font-semibold">Novo movimento</span>
          </button>

          {/* User Avatar */}
          <button
            type="button"
            onClick={() => setActiveSection('conta')}
            aria-label="Abrir conta"
            className="w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label font-semibold text-[13px] flex items-center justify-center shadow-sm hover:border-light-secondary transition-colors shrink-0"
          >
            {getInitials(state.settings.ownerName)}
          </button>
        </div>
      </header>

      {/* Welcome / Quick Tip Banner */}
      {!state.bannerDismissed && (
        <section className="flex items-center justify-between gap-gutter-md px-gutter-md py-3 rounded-[16px] bg-light-surface-container-low border border-light-outline-variant">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <Info className="w-[18px] h-[18px] text-light-secondary shrink-0" />
            <p className="font-body text-[12.5px] text-light-on-surface">
              Começa pela{' '}
              <button
                type="button"
                onClick={() => setActiveSection('calculadora')}
                className="font-semibold text-light-primary hover:text-light-secondary underline decoration-light-secondary/30 underline-offset-2"
              >
                Calculadora de preço
              </button>{' '}
              ou regista um movimento no{' '}
              <button
                type="button"
                onClick={() => setActiveSection('fluxo')}
                className="font-semibold text-light-primary hover:text-light-secondary underline decoration-light-secondary/30 underline-offset-2"
              >
                Fluxo de caixa
              </button>
              .
            </p>
          </div>
          <button
            type="button"
            onClick={dismissBanner}
            aria-label="Fechar aviso"
            className="text-light-on-surface-variant hover:text-light-primary p-1 rounded-full transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* Hero Balance Card (Brand Navy) */}
      <section
        aria-label="Saldo de hoje"
        className="rounded-[20px] bg-gradient-to-br from-brand-navy via-light-primary-container to-brand-navy-deep text-light-on-primary-container p-gutter-xl shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-xl"
      >
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-inverse-primary">
              {period === 'hoje' ? 'SALDO DE HOJE' : 'SALDO DOS ÚLTIMOS 7 DIAS'}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="font-label text-[12px] font-semibold tabular-nums">
                +{activePeriodData.vsPct.toFixed(1).replace('.', ',')}% vs{' '}
                {period === 'hoje' ? 'ontem' : 'semana ant.'}
              </span>
            </span>
          </div>

          <div className="flex items-baseline gap-gutter-md flex-wrap">
            <h2 className="font-display font-bold text-[32px] sm:text-[40px] leading-[38px] sm:leading-[46px] tracking-[-0.75px] text-brand-emerald-bright tabular-nums">
              {formatMT(activePeriodData.balance, { symbol: state.settings.currencySymbol })}
            </h2>
          </div>

          <p className="font-body text-[14px] text-light-inverse-on-surface tabular-nums">
            {activePeriodData.vendasCount} vendas · {activePeriodData.saidasCount} saídas
          </p>
        </div>

        {/* Right Side: Period Toggle + Entradas / Saídas Split */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-gutter-md">
          <div
            className="inline-flex p-1 rounded-full bg-light-primary border border-light-secondary-container"
            role="group"
            aria-label="Período do saldo"
          >
            <button
              type="button"
              onClick={() => setPeriod('hoje')}
              className={`px-3.5 py-1 rounded-full font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                period === 'hoje'
                  ? 'bg-light-secondary text-light-on-secondary'
                  : 'text-light-inverse-primary hover:text-light-on-primary-container'
              }`}
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={() => setPeriod('semana')}
              className={`px-3.5 py-1 rounded-full font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                period === 'semana'
                  ? 'bg-light-secondary text-light-on-secondary'
                  : 'text-light-inverse-primary hover:text-light-on-primary-container'
              }`}
            >
              7 dias
            </button>
          </div>

          <div className="flex items-center gap-gutter-lg">
            <div className="flex flex-col">
              <span className="font-label text-[12px] font-semibold uppercase tracking-[0.5px] text-light-inverse-primary">
                Entradas
              </span>
              <span className="font-headline font-bold text-[18px] text-brand-emerald-bright tabular-nums whitespace-nowrap">
                {formatMTSigned(activePeriodData.entradas, 'entrada', state.settings.currencySymbol)}
              </span>
            </div>
            <div className="w-px h-8 bg-light-secondary-container" />
            <div className="flex flex-col">
              <span className="font-label text-[12px] font-semibold uppercase tracking-[0.5px] text-light-inverse-primary">
                Saídas
              </span>
              <span className="font-headline font-bold text-[18px] text-light-error-container tabular-nums whitespace-nowrap">
                {formatMTSigned(activePeriodData.saidas, 'saida', state.settings.currencySymbol)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Column Quick Insights Strip */}
      <section
        aria-label="Destaques rápidos"
        className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch"
      >
        <button
          type="button"
          onClick={() => setActiveSection('calculadora')}
          className="h-full p-gutter-md rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-secondary hover:-translate-y-0.5 shadow-sm transition-all duration-150 flex items-center justify-between gap-gutter-sm text-left"
        >
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-body text-[12px] text-light-on-surface-variant">
              Produto top
            </span>
            <span className="font-title font-semibold text-[15px] text-light-on-surface truncate">
              {kpis.topProduct ? kpis.topProduct.name.replace(/\s*\(.*?\)\s*/g, '') : 'Pão Francês'}
            </span>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-secondary font-label text-[12px] font-semibold tabular-nums whitespace-nowrap shrink-0">
            {kpis.topProduct?.monthlyUnitsSold ?? 148} un.
          </span>
        </button>

        <button
          type="button"
          onClick={scrollToHourly}
          className="h-full p-gutter-md rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-secondary hover:-translate-y-0.5 shadow-sm transition-all duration-150 flex items-center justify-between gap-gutter-sm text-left"
        >
          <div className="flex flex-col gap-0.5">
            <span className="font-body text-[12px] text-light-on-surface-variant">
              Hora mais forte
            </span>
            <span className="font-title font-semibold text-[15px] text-light-on-surface tabular-nums">
              08:00 – 09:00
            </span>
          </div>
          <Clock className="w-[18px] h-[18px] text-light-secondary shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('funcionarios')}
          className="h-full p-gutter-md rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-secondary hover:-translate-y-0.5 shadow-sm transition-all duration-150 flex items-center justify-between gap-gutter-sm text-left"
        >
          <div className="flex flex-col gap-0.5">
            <span className="font-body text-[12px] text-light-on-surface-variant">
              Funcionários
            </span>
            <span className="font-title font-semibold text-[15px] text-light-on-surface tabular-nums">
              {kpis.activeStaffCount} ativo(s)
            </span>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-[12px] font-semibold whitespace-nowrap shrink-0">
            {kpis.activeStaffShift}
          </span>
        </button>
      </section>

      {/* 3-Column Financial KPIs */}
      <section
        aria-label="Resumo financeiro"
        className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch"
      >
        <article className="h-full p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
              SALDO ACTUAL
            </h3>
            <span className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-secondary flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4" />
            </span>
          </header>
          <div className="flex flex-col gap-0.5">
            <p className="font-headline font-bold text-[22px] leading-[28px] text-light-primary tabular-nums">
              {formatMT(kpis.allTimeBalance, { symbol: state.settings.currencySymbol })}
            </p>
            <p className="font-body text-[12px] text-light-on-surface-variant">
              Entradas – saídas, todo o tempo
            </p>
          </div>
        </article>

        <article className="h-full p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
              ESTE MÊS
            </h3>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[12px] font-semibold tabular-nums">
              +{kpis.monthGrowthPct.toFixed(1).replace('.', ',')}%
            </span>
          </header>
          <div className="flex flex-col gap-0.5">
            <p className="font-headline font-bold text-[22px] leading-[28px] text-brand-emerald tabular-nums">
              {formatMT(kpis.monthRevenue, { symbol: state.settings.currencySymbol })}
            </p>
            <p className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
              {kpis.monthMovementsCount} movimento(s) este mês
            </p>
          </div>
        </article>

        <article className="h-full p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h3 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
              PRODUTOS / SERVIÇOS
            </h3>
            <span className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
              <Package className="w-4 h-4" />
            </span>
          </header>
          <div className="flex flex-col gap-0.5">
            <p className="font-headline font-bold text-[22px] leading-[28px] text-light-primary tabular-nums">
              {state.products.length}
            </p>
            <p className="font-body text-[12px] text-light-on-surface-variant">
              com preço calculado
            </p>
          </div>
        </article>
      </section>

      {/* Recent Movements Card */}
      <article className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-gutter-md">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <h3 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
              MOVIMENTOS RECENTES
            </h3>
            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-light-surface-container text-light-primary-container font-label text-[12px] font-semibold tabular-nums">
              {recentMovements.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <div
              className="inline-flex p-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant"
              role="group"
              aria-label="Filtrar movimentos"
            >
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
                  onClick={() => setMovFilter(tab.id)}
                  className={`px-3 py-1 rounded-full font-label text-[12px] font-semibold transition-colors whitespace-nowrap ${
                    movFilter === tab.id
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveSection('fluxo')}
              className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-[13px] font-semibold transition-colors whitespace-nowrap"
            >
              Ver tudo
            </button>
          </div>
        </header>

        <div className="divide-y divide-light-outline-variant">
          {recentMovements.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-light-on-surface-variant">
              Nenhum movimento encontrado neste filtro.
            </div>
          ) : (
            recentMovements.map((mov) => {
              const isIn = mov.type === 'entrada';
              return (
                <div
                  key={mov.id}
                  className="py-3 flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-center gap-gutter-sm min-w-0">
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
                        {mov.title}
                      </span>
                      <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums truncate">
                        {mov.dateLabel} · {mov.time} · {mov.method}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`font-headline font-bold text-[15px] tabular-nums shrink-0 whitespace-nowrap ${
                      isIn ? 'text-brand-emerald' : 'text-light-error'
                    }`}
                  >
                    {formatMTSigned(mov.amount, mov.type, state.settings.currencySymbol)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </article>

      {/* 2x2 Analytics Charts Grid */}
      <AnalyticsCharts products={state.products} hourlySectionRef={hourlyRef} />

      {/* Bottom Card: SUGESTÃO DO DIA */}
      <section
        aria-label="Sugestão do dia"
        className="p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
      >
        <div className="flex items-start sm:items-center gap-gutter-md">
          <div className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary-container flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div className="flex flex-col gap-0.5">
            <h3 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
              SUGESTÃO DO DIA
            </h3>
            <p className="font-body text-[14px] text-light-on-surface">
              Os dias de maior movimento (Sex–Sáb) ajudam a decidir quanto produzir sem desperdiçar. Reforça a fornada das 07h30.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveSection('calculadora')}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-low text-light-primary hover:bg-light-surface-container transition-colors shrink-0 whitespace-nowrap font-label text-[13px] font-semibold"
        >
          <span>Ajustar produção</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
};
