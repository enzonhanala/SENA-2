import React, { useState } from 'react';
import {
  HOURLY_TRAFFIC_DATA,
  MONTHLY_CHART_DATA,
  WEEKLY_VOLUME_DATA,
} from '../data/seedData';
import { BakeryProduct } from '../types/erp';
import { formatMTShort } from '../utils/format';

interface AnalyticsChartsProps {
  products: BakeryProduct[];
  hourlySectionRef?: React.RefObject<HTMLElement | null>;
}

const MONTH_DOT_POSITIONS = [
  { cx: 30, cy: 98 },
  { cx: 110, cy: 82 },
  { cx: 190, cy: 66 },
  { cx: 270, cy: 70 },
  { cx: 350, cy: 44 },
  { cx: 430, cy: 28 },
];

const BAR_COLORS = [
  '#DCE9FF',
  '#B6C4FF',
  '#B6C4FF',
  '#8BA8FF',
  '#5F8BFF',
  '#1D63ED',
  '#06246B',
];

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({
  products,
  hourlySectionRef,
}) => {
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(MONTHLY_CHART_DATA.length - 1);
  const [selectedDayIdx, setSelectedDayIdx] = useState<number | null>(null);
  const [selectedHourIdx, setSelectedHourIdx] = useState<number | null>(null);

  const activeMonth = MONTHLY_CHART_DATA[selectedMonthIdx] ?? MONTHLY_CHART_DATA[5];

  const topProfitProducts = [...products]
    .sort((a, b) => b.monthlyProfit - a.monthlyProfit)
    .slice(0, 3);
  const maxProfit = Math.max(...topProfitProducts.map((p) => p.monthlyProfit), 1);

  const activeDay = selectedDayIdx !== null ? WEEKLY_VOLUME_DATA[selectedDayIdx] : null;
  const activeHour = selectedHourIdx !== null ? HOURLY_TRAFFIC_DATA[selectedHourIdx] : null;

  return (
    <section
      aria-label="Análise de desempenho"
      className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-stretch"
    >
      {/* Chart 1: ÚLTIMOS 6 MESES */}
      <article className="h-full p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h3 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
            ÚLTIMOS 6 MESES
          </h3>
          <span className="font-mono text-[12px] font-medium text-light-primary tabular-nums">
            {activeMonth.month}: +{formatMTShort(activeMonth.entradas)} / –{formatMTShort(activeMonth.saidas)}
          </span>
        </header>

        <div className="w-full overflow-hidden">
          <svg
            viewBox="0 0 460 170"
            className="w-full h-44"
            role="img"
            aria-label="Gráfico de Entradas e Saídas nos últimos 6 meses"
          >
            <defs>
              <linearGradient id="gradEntradas" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1D63ED" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#1D63ED" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Gridlines */}
            <line x1="20" y1="30" x2="440" y2="30" stroke="#DCE4F2" strokeDasharray="3 3" />
            <line x1="20" y1="80" x2="440" y2="80" stroke="#DCE4F2" strokeDasharray="3 3" />
            <line x1="20" y1="130" x2="440" y2="130" stroke="#DCE4F2" />

            {/* Area Entradas */}
            <path
              d="M 30 98 C 70 92, 95 82, 110 82 C 150 82, 175 68, 190 66 C 230 60, 255 72, 270 70 C 310 64, 335 46, 350 44 C 390 38, 415 32, 430 28 L 430 130 L 30 130 Z"
              fill="url(#gradEntradas)"
            />

            {/* Line Entradas (Blue) */}
            <path
              d="M 30 98 C 70 92, 95 82, 110 82 C 150 82, 175 68, 190 66 C 230 60, 255 72, 270 70 C 310 64, 335 46, 350 44 C 390 38, 415 32, 430 28"
              fill="none"
              stroke="#1D63ED"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Line Saídas (Red) */}
            <path
              d="M 30 116 C 70 114, 95 112, 110 112 C 150 112, 175 104, 190 105 C 230 107, 255 110, 270 109 C 310 106, 335 100, 350 100 C 390 100, 415 98, 430 96"
              fill="none"
              stroke="#EF4444"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Interactive dots */}
            {MONTHLY_CHART_DATA.map((pt, idx) => {
              const pos = MONTH_DOT_POSITIONS[idx];
              const isSelected = idx === selectedMonthIdx;
              return (
                <g
                  key={pt.month}
                  className="cursor-pointer"
                  onMouseEnter={() => setSelectedMonthIdx(idx)}
                  onClick={() => setSelectedMonthIdx(idx)}
                >
                  <circle cx={pos.cx} cy={pos.cy} r={14} fill="transparent" />
                  <circle
                    cx={pos.cx}
                    cy={pos.cy}
                    r={isSelected ? 5.5 : 4}
                    fill={isSelected ? '#1D63ED' : '#FFFFFF'}
                    stroke={isSelected ? '#FFFFFF' : '#1D63ED'}
                    strokeWidth="2"
                  />
                  <text
                    x={pos.cx}
                    y={152}
                    textAnchor="middle"
                    fill={isSelected ? '#06246B' : '#505F76'}
                    fontSize="11"
                    fontWeight={isSelected ? '600' : '400'}
                    fontFamily="Instrument Sans, sans-serif"
                  >
                    {pt.shortLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <footer className="flex items-center gap-gutter-md">
          <span className="inline-flex items-center gap-1.5 font-body text-[12px] text-light-on-surface-variant">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-blue" />
            Entradas
          </span>
          <span className="inline-flex items-center gap-1.5 font-body text-[12px] text-light-on-surface-variant">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-red" />
            Saídas
          </span>
        </footer>
      </article>

      {/* Chart 2: DIAS DE MAIOR MOVIMENTO */}
      <article className="h-full p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h3 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
            DIAS DE MAIOR MOVIMENTO
          </h3>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-secondary font-label text-[12px] font-semibold tabular-nums">
            {activeDay
              ? `${activeDay.day}: ${activeDay.salesCount} vendas · ${formatMTShort(activeDay.revenue)}`
              : 'Pico: Sábado'}
          </span>
        </header>

        <div className="w-full overflow-hidden">
          <svg
            viewBox="0 0 460 170"
            className="w-full h-44"
            role="img"
            aria-label="Gráfico semanal de dias de maior movimento"
            onMouseLeave={() => setSelectedDayIdx(null)}
          >
            <line x1="20" y1="30" x2="440" y2="30" stroke="#DCE4F2" strokeDasharray="3 3" />
            <line x1="20" y1="80" x2="440" y2="80" stroke="#DCE4F2" strokeDasharray="3 3" />
            <line x1="20" y1="130" x2="440" y2="130" stroke="#DCE4F2" />

            {[42, 58, 66, 74, 82, 96, 106].map((h, idx) => {
              const x = 34 + idx * 62;
              const y = 130 - h;
              const pt = WEEKLY_VOLUME_DATA[idx];
              const isHighlighted = selectedDayIdx === idx;
              const isPeakLabel = idx === 5 || idx === 6;
              return (
                <g
                  key={pt.day}
                  className="cursor-pointer"
                  onMouseEnter={() => setSelectedDayIdx(idx)}
                  onClick={() => setSelectedDayIdx(idx)}
                >
                  <rect
                    x={x - 10}
                    y={20}
                    width={48}
                    height={138}
                    fill="transparent"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={28}
                    height={h}
                    rx={6}
                    fill={BAR_COLORS[idx]}
                    opacity={selectedDayIdx !== null && !isHighlighted ? 0.55 : 1}
                    className="transition-opacity duration-150"
                  />
                  <text
                    x={x + 14}
                    y={152}
                    textAnchor="middle"
                    fill={
                      idx === 6
                        ? '#06246B'
                        : idx === 5
                        ? '#1D63ED'
                        : '#505F76'
                    }
                    fontSize="11"
                    fontWeight={isPeakLabel || isHighlighted ? '600' : '400'}
                    fontFamily="Instrument Sans, sans-serif"
                  >
                    {pt.day}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <footer>
          <p className="font-body text-[12px] text-light-on-surface-variant">
            Sexta e Sábado concentram 41% das vendas semanais.
          </p>
        </footer>
      </article>

      {/* Card 3: PRODUTO MAIS LUCRATIVO */}
      <article className="h-full p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h3 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
            PRODUTO MAIS LUCRATIVO
          </h3>
          <span className="font-label text-[12px] font-semibold text-brand-emerald">
            Margem líquida
          </span>
        </header>

        <div className="flex flex-col gap-gutter-md">
          {topProfitProducts.map((product, idx) => {
            const widthPct = Math.max(18, Math.round((product.monthlyProfit / maxProfit) * 80));
            const barColor =
              idx === 0
                ? 'bg-light-primary-container'
                : idx === 1
                ? 'bg-light-secondary'
                : 'bg-brand-emerald';
            const valueColor =
              idx === 0
                ? 'text-brand-emerald'
                : idx === 1
                ? 'text-light-secondary'
                : 'text-light-on-surface-variant';
            return (
              <div key={product.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title font-semibold text-[15px] text-light-on-surface truncate">
                    {product.name}
                  </span>
                  <span className={`font-mono text-[12px] font-medium tabular-nums shrink-0 ${valueColor}`}>
                    {product.targetMargin}% · MT {product.monthlyProfit.toLocaleString('pt-PT')}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-low overflow-hidden">
                  <div
                    className={`h-full rounded-full ${barColor} transition-all duration-300`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </article>

      {/* Chart 4: HORA MAIS FORTE — DETALHE */}
      <article
        ref={hourlySectionRef}
        className="h-full p-gutter-lg rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col justify-between gap-gutter-md scroll-mt-6"
      >
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h3 className="font-label text-[12px] font-semibold uppercase tracking-[0.6px] text-light-on-surface-variant">
            HORA MAIS FORTE — DETALHE
          </h3>
          <span className="font-mono text-[12px] font-medium text-light-secondary tabular-nums">
            {activeHour
              ? `${activeHour.hour} (${activeHour.sales} vendas/h)`
              : '08h (Pico: 34 vendas/h)'}
          </span>
        </header>

        <div className="w-full overflow-hidden">
          <svg
            viewBox="0 0 460 170"
            className="w-full h-44"
            role="img"
            aria-label="Curva horária de movimento"
            onMouseLeave={() => setSelectedHourIdx(null)}
          >
            <defs>
              <linearGradient id="gradHora" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06246B" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#06246B" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line x1="20" y1="30" x2="440" y2="30" stroke="#DCE4F2" strokeDasharray="3 3" />
            <line x1="20" y1="80" x2="440" y2="80" stroke="#DCE4F2" strokeDasharray="3 3" />
            <line x1="20" y1="130" x2="440" y2="130" stroke="#DCE4F2" />

            {/* Area */}
            <path
              d="M 30 126 C 65 124, 85 110, 105 92 C 130 68, 155 26, 175 26 C 200 26, 225 78, 250 86 C 280 96, 305 56, 330 52 C 360 48, 390 95, 430 120 L 430 130 L 30 130 Z"
              fill="url(#gradHora)"
            />

            {/* Line */}
            <path
              d="M 30 126 C 65 124, 85 110, 105 92 C 130 68, 155 26, 175 26 C 200 26, 225 78, 250 86 C 280 96, 305 56, 330 52 C 360 48, 390 95, 430 120"
              fill="none"
              stroke="#1D63ED"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Peak Highlights */}
            <circle
              cx="175"
              cy="26"
              r="5"
              fill="#06246B"
              stroke="#FFFFFF"
              strokeWidth="2"
              className="cursor-pointer"
              onMouseEnter={() => setSelectedHourIdx(3)}
            />
            <circle
              cx="330"
              cy="52"
              r="4.5"
              fill="#1D63ED"
              stroke="#FFFFFF"
              strokeWidth="2"
              className="cursor-pointer"
              onMouseEnter={() => setSelectedHourIdx(7)}
            />

            {/* Hover hit zones for X Axis Labels */}
            {[
              { label: '00h', x: 30, dataIdx: 0 },
              { label: '04h', x: 102, dataIdx: 1 },
              { label: '08h', x: 175, dataIdx: 3, boldColor: '#06246B' },
              { label: '12h', x: 247, dataIdx: 5 },
              { label: '16h', x: 320, dataIdx: 7, boldColor: '#1D63ED' },
              { label: '20h', x: 392, dataIdx: 9 },
              { label: '22h', x: 432, dataIdx: 10 },
            ].map((tick) => (
              <g
                key={tick.label}
                className="cursor-pointer"
                onMouseEnter={() => setSelectedHourIdx(tick.dataIdx)}
              >
                <rect x={tick.x - 18} y={20} width={36} height={140} fill="transparent" />
                <text
                  x={tick.x}
                  y="152"
                  textAnchor="middle"
                  fill={tick.boldColor ?? '#505F76'}
                  fontSize="11"
                  fontWeight={tick.boldColor || selectedHourIdx === tick.dataIdx ? '600' : '400'}
                  fontFamily="Instrument Sans, sans-serif"
                >
                  {tick.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <footer>
          <p className="font-body text-[12px] text-light-on-surface-variant">
            Maior fluxo entre 07h30–09h30 e lanche das 16h–18h.
          </p>
        </footer>
      </article>
    </section>
  );
};
