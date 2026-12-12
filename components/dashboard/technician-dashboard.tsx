'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2Icon,
  ClipboardListIcon,
  LoaderIcon,
  WrenchIcon,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { AnalyticsTrendPanel } from '@/components/app/analytics-trend';
import { StatCard } from '@/components/ui/stat-card';
import { TrendChart } from '@/components/app/charts';
import { KpiGridSkeleton, ChartSkeleton, TableSkeleton } from '@/components/app/skeletons';
import { analyticsApi, activityLogsApi } from '@/lib/api/services';
import type { ActivityLog, AnalyticsOverview, TrendAnalytics } from '@/lib/api/types';
import { timeAgo } from '@/lib/fixtrack/format';

export function TechnicianDashboard() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [trends, setTrends] = useState<TrendAnalytics | null>(null);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [overviewRes, trendRes, activityRes] = await Promise.all([
          analyticsApi.overview({ period: '30d' }),
          analyticsApi.trends({ period: '30d', interval: 'day' }),
          activityLogsApi.getAll({ limit: 8, excludeAuth: true }),
        ]);
        if (cancelled) return;
        setOverview(overviewRes.data);
        setTrends(trendRes.data);
        setActivity(activityRes.data.data ?? []);
      } catch (apiError) {
        if (cancelled) return;
        setError((apiError as { message?: string })?.message ?? 'Could not load your dashboard.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const summary = overview?.workOrders;

  const chartData = useMemo(() => {
    const points = trends?.workOrders ?? [];
    return points.map((point) => ({
      label: point.bucket.slice(5),
      requests: point.created,
      completed: point.completed ?? 0,
    }));
  }, [trends]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Technician dashboard"
        description="The work orders assigned to you and how they are progressing."
        actions={
          <Link
            href="/technician/work-orders"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface-inset px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <WrenchIcon className="h-4 w-4" />
            All work orders
          </Link>
        }
      />

      {error ? (
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</div>
      ) : null}

      {loading ? (
        <>
          <KpiGridSkeleton />
          <ChartSkeleton />
          <TableSkeleton rows={5} columns={5} />
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Assigned work orders" value={summary?.total ?? 0} icon={WrenchIcon} />
            <StatCard label="In progress" value={summary?.inProgress ?? 0} icon={LoaderIcon} tone="warning" />
            <StatCard label="On hold" value={summary?.onHold ?? 0} icon={ClipboardListIcon} tone="accent" />
            <StatCard label="Completed" value={summary?.completed ?? 0} icon={CheckCircle2Icon} tone="success" />
          </div>
          <AnalyticsTrendPanel title="Work orders over time" description="Your own work orders." />

          <div className="rounded-xl border border-border bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Recent activity</h2>
              <Link href="/technician/work-orders" className="text-xs font-medium text-primary-700 hover:underline dark:text-primary-400">
                View all
              </Link>
            </div>
            {activity.length === 0 ? (
              <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
            ) : (
              <ul className="space-y-2">
                {activity.map((entry) => (
                  <li key={entry.id} className="flex items-start justify-between gap-3 rounded-lg bg-surface-inset px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-foreground">{entry.description}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {entry.actor?.name ?? entry.actor?.email ?? 'System'} · {entry.action.toLowerCase().replace(/_/g, ' ')}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{timeAgo(entry.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

    </div>
  );
}
