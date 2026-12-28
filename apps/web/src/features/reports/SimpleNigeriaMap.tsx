import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import type { ApiResponse, NigeriaState, RegionalSpend } from '@constructtrack/types';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { authFetch } from '../../auth-fetch';
import { useAuthStore } from '../../stores/auth-store';
import { mapHeight, mapWidth, stateShapes } from './nigeria-geometry';

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2,
});
const money = (cents: number) => usd.format(cents / 100);
const count = (n: number) => `${n} project${n === 1 ? '' : 's'}`;
const metrics = { spentCents: 'Spend', projectCount: 'Projects' };
type Metric = keyof typeof metrics;

function useRegionalSpend() {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: ['regional-spend', user?.tenantId, user?.id],
    staleTime: 0,
    queryFn: async ({ signal }) => {
      const response = await authFetch('/api/v1/dashboard/regional-spend', { signal });
      if (!response.ok) throw new Error('Could not load regional spending.');
      return ((await response.json()) as ApiResponse<RegionalSpend[]>).data;
    },
  });
}

export function SimpleNigeriaMap() {
  const { data = [], isLoading, isError, refetch } = useRegionalSpend();
  const [metric, setMetric] = useState<Metric>('spentCents');
  const [selected, setSelected] = useState<NigeriaState | null>(null);
  const [hovered, setHovered] = useState<NigeriaState | null>(null);
  const active = hovered ?? selected;
  const byState = new Map(data.map((row) => [row.region, row]));
  const unassigned = byState.get(null);
  const rows = stateShapes.map((shape) => ({
    ...shape,
    spentCents: byState.get(shape.state)?.spentCents ?? 0,
    projectCount: byState.get(shape.state)?.projectCount ?? 0,
  }));
  const ranked = rows.filter((row) => row.projectCount > 0).sort((a, b) => b[metric] - a[metric]);
  const max = ranked[0]?.[metric] ?? 0;
  const region = rows.find((row) => row.state === active);
  const toggle = (state: NigeriaState) => setSelected((prev) => prev === state ? null : state);
  const shade = (value: number) => value > 0 ? Math.ceil(5 * value / max) : 0;

  return (
    <section id="regional-spend" className="regional-spend" aria-labelledby="region-title" onKeyDown={(event) => {
      if (event.key === 'Escape') { setSelected(null); setHovered(null); }
    }}>
      <HStack justify="between" align="center" gap={3} wrap="wrap">
        <VStack gap={1}>
          <h3 id="region-title">Regional spend</h3>
          <p>Material purchases by project state, all time</p>
        </VStack>
        <HStack role="group" aria-label="Map shading" className="region-metrics" gap={1}>
          {(Object.keys(metrics) as Metric[]).map((key) => (
            <button key={key} type="button" aria-pressed={key === metric} onClick={() => setMetric(key)}>
              {metrics[key]}
            </button>
          ))}
        </HStack>
      </HStack>
      <HStack className="region-content" align="center" gap={6}>
        <figure>
          <svg viewBox={`0 0 ${mapWidth} ${mapHeight}`} aria-label="Nigeria by state and Federal Capital Territory"
            onMouseLeave={() => setHovered(null)}>
            {rows.map(({ state, name, d, projectCount, spentCents }) => (
              <path
                key={state}
                d={d}
                data-state={state}
                data-level={shade(metric === 'spentCents' ? spentCents : projectCount)}
                data-active={active === state}
                role="button"
                tabIndex={0}
                aria-pressed={selected === state}
                aria-label={isLoading || isError ? name : `${name}, ${count(projectCount)}, ${money(spentCents)}`}
                onMouseEnter={() => setHovered(state)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(state)}
                onBlur={() => setHovered(null)}
                onClick={() => { setHovered(null); toggle(state); }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    toggle(state);
                  }
                }}
              />
            ))}
          </svg>
          {region && (
            <figcaption style={{
              left: `${Math.max(26, Math.min(74, region.center[0] / mapWidth * 100))}%`,
              top: `${Math.max(23, region.center[1] / mapHeight * 100)}%`,
            }}>
              <strong>{region.name}</strong>
              {!isLoading && !isError && <p>{money(region.spentCents)} · {count(region.projectCount)}</p>}
            </figcaption>
          )}
        </figure>
        <VStack className="region-key" gap={4}>
          {isLoading ? <p role="status">Loading spending…</p> : isError ? (
            <p role="alert">Could not load regional spending. <button type="button" onClick={() => refetch()}>Retry</button></p>
          ) : (
            <>
              {ranked.length > 0 && (
                <>
                  {max > 0 && (
                    <HStack className="region-scale" gap={2} align="center">
                      {metric === 'spentCents' ? '$0' : '0'}
                      <HStack aria-hidden="true">
                        {[0, 1, 2, 3, 4, 5].map((level) => <i key={level} data-level={level} />)}
                      </HStack>
                      {metric === 'spentCents' ? money(max) : count(max)}
                    </HStack>
                  )}
                  <ol aria-label="States with projects">
                    {ranked.map((row) => (
                      <li key={row.state}>
                        <button type="button" aria-pressed={selected === row.state} data-active={active === row.state}
                          onMouseEnter={() => setHovered(row.state)} onMouseLeave={() => setHovered(null)}
                          onFocus={() => setHovered(row.state)} onBlur={() => setHovered(null)}
                          onClick={() => { setHovered(null); toggle(row.state); }}>
                          <i data-level={shade(row[metric])} />
                          <strong>{row.name}<small>{count(row.projectCount)}</small></strong>
                          {money(row.spentCents)}
                        </button>
                      </li>
                    ))}
                  </ol>
                  {max === 0 && <p>No material purchases recorded for these states yet.</p>}
                </>
              )}
              {(!ranked.length || unassigned) && (
                <VStack className="region-missing" gap={2}>
                  <HStack align="center" gap={2}>
                    <MapPin size={16} />
                    <strong>{unassigned ? `${count(unassigned.projectCount)} without a state` : 'No projects yet'}</strong>
                  </HStack>
                  {unassigned && <p>{money(unassigned.spentCents)} in purchases without a mapped state.</p>}
                  <p>Choose a state in the project form to include it on the map.</p>
                  <Link to="/projects">View projects <ArrowUpRight size={14} /></Link>
                </VStack>
              )}
            </>
          )}
        </VStack>
      </HStack>
    </section>
  );
}
