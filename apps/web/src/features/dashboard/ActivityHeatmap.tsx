import { useMemo } from 'react';
import {
  HeatmapCells,
  HeatmapChart,
  HeatmapLegend,
  HeatmapTooltip,
  HeatmapXAxis,
  HeatmapYAxis,
  type HeatmapColumn,
} from '@bklitui/ui/charts';

export interface ActivityHeatmapDatum {
  date: string;
  count: number;
}

/**
 * Reshape flat daily activity counts into the calendar-column shape the Bklit
 * `HeatmapChart` expects: one `HeatmapColumn` per week (Sunday-start), each
 * holding 7 `HeatmapBin`s (one per weekday) with a real `Date` and `count`.
 * Pad the start of the first week only. Future days must not create a
 * misleading month label or show up as recorded days without activity.
 */
function toHeatmapColumns(daily: ActivityHeatmapDatum[]): HeatmapColumn[] {
  if (daily.length === 0) return [];

  // Keep each UTC calendar label intact when the chart reads local weekdays.
  const days = daily
    .map((d) => ({ date: new Date(`${d.date}T12:00:00`), count: d.count }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const padded: Array<{ date: Date; count: number }> = [];
  const firstDow = days[0].date.getDay(); // 0 = Sunday
  for (let i = firstDow; i > 0; i--) {
    const d = new Date(days[0].date);
    d.setDate(d.getDate() - i);
    padded.push({ date: d, count: 0 });
  }
  padded.push(...days);
  const columns: HeatmapColumn[] = [];
  for (let w = 0; w < padded.length; w += 7) {
    const week = padded.slice(w, w + 7);
    columns.push({
      bin: w / 7,
      bins: week.map((d, i) => ({ count: d.count, bin: i, date: d.date })),
    });
  }
  return columns;
}

/**
 * Calendar-style work-activity heatmap built on the Bklit `HeatmapChart`.
 * Cell intensity uses the 5-step scale defined by `--chart-scale-01…05`
 * (subtle and neutral, readable in both light and dark themes).
 */
export function ActivityHeatmap({
  data,
  binSize = 14,
  gap = 3,
}: {
  data: ActivityHeatmapDatum[];
  binSize?: number;
  gap?: number;
}) {
  const columns = useMemo(() => toHeatmapColumns(data), [data]);

  return (
    <HeatmapChart
      data={columns}
      weekStartDay={0}
      binSize={binSize}
      gap={gap}
      className="activity-calendar w-full"
    >
      <HeatmapCells />
      <HeatmapXAxis />
      <HeatmapYAxis />
      <HeatmapLegend />
      <HeatmapTooltip />
    </HeatmapChart>
  );
}
