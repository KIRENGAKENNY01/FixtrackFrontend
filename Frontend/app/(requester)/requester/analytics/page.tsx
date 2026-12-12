'use client';

import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { BarRow } from '@/components/app/charts';
import { AnalyticsTrendPanel } from '@/components/app/analytics-trend';
import { KpiGridSkeleton, ChartSkeleton } from '@/components/app/skeletons';
import { analyticsApi } from '@/lib/api/services';
import type { MaintenanceRequestSummary, PriorityBreakdown, TrendAnalytics } from '@/lib/api/types';
import { ClipboardListIcon, CheckCircle2Icon, Clock3Icon } from 'lucide-react';

export default function RequesterAnalyticsPage() {
  const [summary, setSummary] = useState<MaintenanceRequestSummary | null>(null);
  const [trends, setTrends] = useState<TrendAnalytics | null>(null);
  const [priorities, setPriorities] = useState<PriorityBreakdown[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [requestsRes, trendRes, priorityRes] = await Promise.all([
          analyticsApi.maintenanceRequests({ period: '30d' }),
          analyticsApi.trends({ period: '30d', interval: 'day' }),
          analyticsApi.priorities({ period: '30d' }),
        ]);
        if (cancelled) return;
        setSummary(requestsRes.data.data ?? null);
        setTrends(trendRes.data);
        setPriorities(priorityRes.data.data ?? []);
      } catch (apiError) {
        if (cancelled) return;
        setError((apiError as { message?: string })?.message ?? 'Could not load analytics.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const chartData = useMemo(
    () =>
      (trends?.requests ?? []).map((point) => ({
        label: point.bucket.slice(5),
        requests: point.created,
        completed: point.completed ?? 0,
      })),
    [trends],
  );

  return (
    <div className="space-y-6">
      <PageHeader title="My analytics" description="How your maintenance requests move through their lifecycle." />

      {error ? (
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</div>
      ) : null}

      {loading ? (
        <>
          <KpiGridSkeleton />
          <ChartSkeleton />
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total requests" value={summary?.total ?? 0} icon={ClipboardListIcon} tone="accent" />
            <StatCard label="Pending" value={summary?.pending ?? 0} icon={Clock3Icon} tone="warning" />
            <StatCard label="Approved" value={summary?.approved ?? 0} icon={CheckCircle2Icon} tone="success" />
            <StatCard label="Rejected" value={summary?.rejected ?? 0} icon={Clock3Icon} tone="danger" />
          </div>
          <AnalyticsTrendPanel title="Requests submitted over time" description="Your own requests." />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">By status</h2>
              <div className="space-y-4">
                {summary
                  ? Object.entries(summary.byStatus).map(([key, value]) => (
                      <BarRow key={key} label={key.toLowerCase().replace(/_/g, ' ')} value={value} total={summary.total} tone="accent" />
                    ))
                  : null}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">By priority</h2>
              {priorities.length === 0 ? (
                <p className="text-sm text-muted-foreground">No priority data yet.</p>
              ) : (
                <div className="space-y-4">
                  {priorities.map((row) => (
                    <BarRow
                      key={row.priority}
                      label={row.priority.toLowerCase()}
                      value={row.count}
                      total={summary?.total ?? row.count}
                      tone={row.priority === 'CRITICAL' ? 'danger' : row.priority === 'HIGH' ? 'warning' : 'accent'}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
