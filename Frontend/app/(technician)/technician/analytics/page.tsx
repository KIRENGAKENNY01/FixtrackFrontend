'use client';

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2Icon, Clock3Icon, WrenchIcon, AlertTriangleIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { BarRow } from '@/components/app/charts';
import { AnalyticsTrendPanel } from '@/components/app/analytics-trend';
import { KpiGridSkeleton, ChartSkeleton } from '@/components/app/skeletons';
import { analyticsApi } from '@/lib/api/services';
import type { TrendAnalytics, WorkOrderBreakdown } from '@/lib/api/types';

export default function TechnicianAnalyticsPage() {
  const [data, setData] = useState<WorkOrderBreakdown | null>(null);
  const [trends, setTrends] = useState<TrendAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [ordersRes, trendRes] = await Promise.all([
          analyticsApi.workOrders({ period: '30d' }),
          analyticsApi.trends({ period: '30d', interval: 'day' }),
        ]);
        if (cancelled) return;
        setData(ordersRes.data.data ?? null);
        setTrends(trendRes.data);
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
      (trends?.workOrders ?? []).map((point) => ({
        label: point.bucket.slice(5),
        requests: point.created,
        completed: point.completed ?? 0,
      })),
    [trends],
  );

  return (
    <div className="space-y-6">
      <PageHeader title="My analytics" description="Your work orders and completion trend." />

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
            <StatCard label="Assigned work orders" value={data?.total ?? 0} icon={WrenchIcon} tone="accent" />
            <StatCard label="In progress" value={data?.inProgress ?? 0} icon={Clock3Icon} tone="warning" />
            <StatCard label="Completed" value={data?.completed ?? 0} icon={CheckCircle2Icon} tone="success" />
            <StatCard label="Overdue" value={data?.overdue ?? 0} icon={AlertTriangleIcon} tone="danger" />
          </div>
          <AnalyticsTrendPanel title="Work orders over time" description="Your own work orders." />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">By status</h2>
              {data ? (
                <div className="space-y-4">
                  {Object.entries(data.byStatus).map(([key, value]) => (
                    <BarRow key={key} label={key.toLowerCase().replace(/_/g, ' ')} value={value} total={data.total} tone="accent" />
                  ))}
                </div>
              ) : <p className="text-sm text-muted-foreground">No data.</p>}
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">By priority</h2>
              {data ? (
                <div className="space-y-4">
                  {Object.entries(data.byPriority).map(([key, value]) => (
                    <BarRow
                      key={key}
                      label={key.toLowerCase()}
                      value={value}
                      total={data.total}
                      tone={key === 'CRITICAL' ? 'danger' : key === 'HIGH' ? 'warning' : 'accent'}
                    />
                  ))}
                </div>
              ) : <p className="text-sm text-muted-foreground">No data.</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
