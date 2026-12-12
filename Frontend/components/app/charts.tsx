'use client';

import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * Lightweight SVG charts. Kept dependency-free and token-driven so they match
 * the rest of the interface in both themes.
 */

export type ChartRange = 'today' | '7d' | '30d' | '90d';

export const CHART_RANGES: Array<{ value: ChartRange; label: string }> = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
];

export interface TrendDatum {
  /** Raw bucket from the API: YYYY-MM-DD, or YYYY-MM-DDTHH:00 for hours. */
  bucket: string;
  requests: number;
  completed: number;
}

/** The x-axis label for one bucket, in the format of the selected period. */
export function chartLabel(bucket: string, range: ChartRange): string {
  const date = new Date(bucket.includes('T') ? bucket : `${bucket}T00:00:00`);

  if (Number.isNaN(date.getTime())) return bucket;

  if (range === 'today') {
    return `${bucket.slice(11, 13)}:00`;
  }

  if (range === '7d') {
    return date.toLocaleDateString('en-GB', { weekday: 'short' });
  }

  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
}

/** Longer periods show fewer labels so the axis stays readable. */
function labelStride(range: ChartRange, count: number): number {
  if (range === 'today') return Math.max(Math.ceil(count / 8), 1);
  if (range === '90d') return Math.max(Math.ceil(count / 8), 1);
  if (range === '30d') return Math.max(Math.ceil(count / 6), 1);
  if (range === '7d') return 1;
  return 1;
}

export function TrendChart({ data, range = '30d' }: { data: TrendDatum[]; range?: ChartRange }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const width = Math.max(720, data.length * 88);
  const height = 240;
  const padding = { top: 18, right: 16, bottom: 30, left: 16 };
  const max = Math.max(...data.flatMap((point) => [point.requests, point.completed]), 1);
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  const x = (index: number) =>
    padding.left + (index * innerWidth) / Math.max(data.length - 1, 1);
  const y = (value: number) => padding.top + innerHeight - (value / max) * innerHeight;

  const line = (key: 'requests' | 'completed') =>
    data
      .map((point, index) => `${index === 0 ? 'M' : 'L'}${x(index)},${y(point[key])}`)
      .join(' ');

  const area = `${line('requests')} L${x(data.length - 1)},${padding.top + innerHeight} L${padding.left},${padding.top + innerHeight} Z`;
  const stride = labelStride(range, data.length);
  const active = hovered !== null ? data[hovered] : null;

  if (data.length === 0) {
    return <p className="py-10 text-center text-sm text-muted-foreground">No data in this period.</p>;
  }

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center gap-4 pb-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-primary-500" />
          Requests filed
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-foreground/30" />
          Work orders completed
        </span>
      </div>

      <div className="relative overflow-x-auto">
        {active ? (
          <div className="pointer-events-none absolute right-2 top-0 z-10 rounded-lg border border-border bg-surface px-3 py-2 text-[11px] shadow-lg">
            <p className="font-medium text-foreground">{chartLabel(active.bucket, range)}</p>
            <p className="mt-1 text-muted-foreground">
              Maintenance requests: <span className="font-medium text-foreground">{active.requests}</span>
            </p>
            <p className="text-muted-foreground">
              Completed work orders: <span className="font-medium text-foreground">{active.completed}</span>
            </p>
          </div>
        ) : null}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Requests filed and work orders completed over the selected period`}
          className="h-auto min-w-full"
          style={{ width }}
          onMouseLeave={() => setHovered(null)}
        >
          <defs>
            <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((step) => (
            <line
              key={step}
              x1={padding.left}
              x2={width - padding.right}
              y1={padding.top + innerHeight * step}
              y2={padding.top + innerHeight * step}
              className="stroke-border"
              strokeWidth="1"
              strokeDasharray={step === 1 ? undefined : '3 6'}
            />
          ))}

          <path d={area} fill="url(#trend-fill)" className="text-primary-500" />
          <path
            d={line('completed')}
            fill="none"
            className="stroke-foreground/25"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={line('requests')}
            fill="none"
            className="stroke-primary-500"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {data.map((point, index) => (
            <g key={point.bucket}>
              {/* A wider invisible target makes hovering each point easy. */}
              <rect
                x={x(index) - Math.max(innerWidth / data.length / 2, 6)}
                y={padding.top}
                width={Math.max(innerWidth / data.length, 12)}
                height={innerHeight}
                fill="transparent"
                onMouseEnter={() => setHovered(index)}
              />
              <circle
                cx={x(index)}
                cy={y(point.requests)}
                r={hovered === index ? 4.5 : 3}
                className="fill-primary-500"
              />
            </g>
          ))}

          {data.map((point, index) =>
            index % stride === 0 || index === data.length - 1 ? (
              <text
                key={`label-${point.bucket}`}
                x={x(index)}
                y={height - 8}
                textAnchor={
                  index === 0 ? 'start' : index === data.length - 1 ? 'end' : 'middle'
                }
                className="fill-muted-foreground text-[10px]"
              >
                {chartLabel(point.bucket, range)}
              </text>
            ) : null,
          )}
        </svg>
      </div>
    </div>
  );
}

interface BarRowProps {
  label: string;
  value: number;
  total: number;
  tone?: 'accent' | 'muted' | 'warning' | 'success' | 'danger';
}

const barTones = {
  accent: 'bg-primary-500',
  muted: 'bg-foreground/20',
  warning: 'bg-warning',
  success: 'bg-success',
  danger: 'bg-danger',
};

export function BarRow({ label, value, total, tone = 'accent' }: BarRowProps) {
  const share = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums text-foreground">
          {value}
          <span className="ml-2 font-normal text-muted-foreground">{share}%</span>
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-inset">
        <div
          className={cn('h-full rounded-full transition-all', barTones[tone])}
          style={{ width: `${Math.max(share, value > 0 ? 4 : 0)}%` }}
        />
      </div>
    </div>
  );
}

export function WorkloadMeter({
  active,
  overdue,
  capacity = 6,
}: {
  active: number;
  overdue: number;
  capacity?: number;
}) {
  const load = Math.min(Math.round((active / capacity) * 100), 100);

  return (
    <div className="flex items-center gap-3">
      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-inset">
        <div
          className={cn(
            'h-full rounded-full',
            overdue > 0 ? 'bg-danger' : load > 66 ? 'bg-warning' : 'bg-primary-500',
          )}
          style={{ width: `${load}%` }}
        />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">
        {active}/{capacity}
      </span>
    </div>
  );
}
