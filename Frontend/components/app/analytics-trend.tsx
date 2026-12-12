'use client';

import { useCallback, useEffect, useState } from 'react';
import { CHART_RANGES, TrendChart, type ChartRange, type TrendDatum } from './charts';
import { analyticsApi } from '@/lib/api/services';
import { ChevronDownIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Hourly buckets for today, daily buckets for every longer period. */
export function trendIntervalFor(range: ChartRange): 'hour' | 'day' {
  return range === 'today' ? 'hour' : 'day';
}

export function trendPeriodFor(range: ChartRange): string {
  return range;
}

export function AnalyticsTrendPanel({
  title,
  description,
  initialRange = '30d',
}: {
  title: string;
  description?: string;
  initialRange?: ChartRange;
}) {
  const [range, setRange] = useState<ChartRange>(initialRange);
  const [data, setData] = useState<TrendDatum[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (nextRange: ChartRange) => {
    setLoading(true);
    setError(null);
    try {
      const response = await analyticsApi.trends({
        period: trendPeriodFor(nextRange),
        interval: trendIntervalFor(nextRange),
      });

      const requests = response.data.requests ?? [];
      const workOrders = response.data.workOrders ?? [];
      const length = Math.max(requests.length, workOrders.length);

      // The backend zero-fills both series with the same buckets; either one
      // supplies the labels when the other is out of the caller's scope.
      setData(
        Array.from({ length }, (_, index) => ({
          bucket: requests[index]?.bucket ?? workOrders[index]?.bucket ?? '',
          requests: requests[index]?.created ?? 0,
          completed: workOrders[index]?.completed ?? 0,
        })),
      );
    } catch (apiError) {
      const message = (apiError as { message?: string | string[] })?.message;
      setError(Array.isArray(message) ? message.join(', ') : message ?? 'Could not load the chart.');
      setData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(range);
  }, [load, range]);

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">{title}</h2>
          {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
        </div>
        <label className="relative inline-flex items-center gap-3 text-xs text-muted-foreground">
          <span className="sr-only">Time range</span>
          <select
            value={range}
            onChange={(event) => setRange(event.target.value as ChartRange)}
            className={cn(
              'h-8 rounded-lg border border-border bg-surface-inset pl-2 pr-8 text-xs text-foreground',
              'focus-ring',
              'appearance-none',
            )}
          >
            {CHART_RANGES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        </label>
      </div>

      <div className="mt-4">
        {error ? (
          <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
            {error}
          </p>
        ) : loading ? (
          <div className="h-[240px] animate-pulse rounded-lg bg-surface-inset" />
        ) : (
          <TrendChart data={data} range={range} />
        )}
      </div>
    </div>
  );
}
