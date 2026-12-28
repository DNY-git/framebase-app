import { useState } from 'react';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import type { DashboardOverview } from '@constructtrack/types';
import { scaleLinear } from 'd3-scale';
import { CalendarDays, ChevronDown, ChartColumn } from 'lucide-react';

const periods = [
  [1, 'Today'], [7, '7 days'], [30, '30 days'], [90, '90 days'], [180, '6 months'], [365, '1 year'],
] as const;

const axisCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2,
});

export const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2,
});

type Trend = DashboardOverview['spendingTrend'];

interface BudgetChartProps {
  trend: Trend;
  days: number;
  loading: boolean;
  onChange: (days: number) => void;
}

export function BudgetChart({ trend, days, loading, onChange }: BudgetChartProps) {
  return (
    <section className="dash-panel budget-chart" aria-label="Budget vs. spend" aria-busy={loading}>
      <HStack align="center" justify="between" gap={2} wrap="wrap">
        <h3>Budget vs. spend</h3>
        <label className="chart-range">
          <CalendarDays size={14} />
          <select aria-label="Chart range" value={days} onChange={(event) => onChange(Number(event.target.value))}>
            {periods.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <ChevronDown size={14} />
        </label>
      </HStack>
      <HStack gap={4} className="chart-legend">
        <p>Allocated budget</p>
        <p>Actual spend</p>
      </HStack>
      {trend.some(({ budget, spent }) => budget || spent) ? (
        <BudgetBars key={trend[0].monthKey} trend={trend} />
      ) : (
        <VStack className="dash-empty" align="center" justify="center" gap={2}>
          <ChartColumn size={24} />
          <p>No budget or purchases in this period</p>
        </VStack>
      )}
    </section>
  );
}

function BudgetBars({ trend }: { trend: Trend }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(...trend.map(({ budget, spent }) => Math.max(budget, spent)));
  const scale = scaleLinear([0, Math.max(max, 4)], [0, 100]).nice(4);
  const ticks = scale.ticks(4);
  const selected = active === null ? undefined : trend[active];
  const hasSpend = trend.some((entry) => entry.spent > 0);
  // Longer daily ranges share a continuous budget area. Each day's spend
  // and hit target remain independent, including on the smallest screens.
  const dailyArea = trend.length > 12;
  const labels = new Set([0, Math.round(trend.length / 3), Math.floor(2 * trend.length / 3), trend.length - 1]);
  const position = ((active ?? 0) + 0.5) * 100 / trend.length;

  return (
    <figure className="budget-plot" aria-label="Allocated project budgets and material purchases in USD"
      onMouseLeave={() => setActive(null)}>
      {ticks.map((tick) => (
        <small key={tick} aria-hidden="true" style={{ bottom: `${scale(tick)}%` }}>
          {axisCurrency.format(tick / 100)}
        </small>
      ))}
      <ol aria-label="Budget and spend by period" className={dailyArea ? 'daily-area' : trend.length >= 7 ? 'dense-plot' : undefined}>
        {trend.map((entry, index) => {
          const { month, monthKey, budget, spent } = entry;
          const label = `${month} ${monthKey.slice(0, 4)}`;
          return (
            <li key={monthKey}>
              <button
                type="button"
                tabIndex={index === (active ?? 0) ? 0 : -1}
                aria-label={`${label}, allocated ${dollars.format(budget / 100)}, spent ${dollars.format(spent / 100)}`}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(index)}
                onMouseEnter={() => setActive(index)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setActive(null);
                  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                  event.preventDefault();
                  const row = event.currentTarget.parentElement;
                  const next = event.key === 'ArrowLeft' ? row?.previousElementSibling : row?.nextElementSibling;
                  next?.querySelector('button')?.focus();
                }}
              >
                <i aria-hidden="true" style={{ height: `${scale(budget)}%` }} />
                {hasSpend && <i aria-hidden="true" style={{ height: `${scale(spent)}%` }} />}
                {(!dailyArea || labels.has(index)) && <time dateTime={monthKey}>{month}</time>}
              </button>
            </li>
          );
        })}
      </ol>
      {selected && (
        <VStack role="tooltip" className="budget-tooltip" gap={1}
          style={{ left: `clamp(0%, ${position}% - 5.5rem, 100% - 11rem)` }}>
          <strong>{selected.month} {selected.monthKey.slice(0, 4)}</strong>
          <p>Budget <b>{dollars.format(selected.budget / 100)}</b></p>
          <p>Spend <b>{dollars.format(selected.spent / 100)}</b></p>
        </VStack>
      )}
    </figure>
  );
}
