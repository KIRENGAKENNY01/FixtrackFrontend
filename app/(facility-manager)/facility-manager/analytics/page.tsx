'use client';

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2Icon, ClipboardListIcon, AlertTriangleIcon, WrenchIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { BarRow } from '@/components/app/charts';
import { AnalyticsTrendPanel } from '@/components/app/analytics-trend';
import { KpiGridSkeleton, ChartSkeleton } from '@/components/app/skeletons';
import { analyticsApi } from '@/lib/api/services';
import type { AnalyticsOverview, TrendAnalytics } from '@/lib/api/types';

export default function FacilityManagerAnalyticsPage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [trends, setTrends] = useState<TrendAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [overviewRes, trendRes] = await Promise.all([
          analyticsApi.overview({ period: '30d' }),
          analyticsApi.trends({ period: '30d', interval: 'day' }),
        ]);
        if (cancelled) return;
        setOverview(overviewRes.data);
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

  const requestSummary = overview?.maintenanceRequests;
  const workSummary = overview?.workOrders;

  const chartData = useMemo(() => {
    const requests = trends?.requests ?? [];
    const orders = trends?.workOrders ?? [];
    const length = Math.max(requests.length, orders.length);
    return Array.from({ length }, (_, index) => ({
      label: (requests[index]?.bucket ?? orders[index]?.bucket ?? '').slice(5),
      requests: requests[index]?.created ?? 0,
      completed: orders[index]?.completed ?? 0,
    }));
  }, [trends]);

  return (
    <div className="space-y-6">
      <PageHeader title="Building analytics" description="Operations across your buildings for the last 30 days." />

      {error ? <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</div> : null}

      {loading ? (
        <>
          <KpiGridSkeleton />
          <ChartSkeleton />
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Maintenance requests" value={requestSummary?.total ?? 0} icon={ClipboardListIcon} tone="accent" />
            <StatCard label="Completed work orders" value={workSummary?.completed ?? 0} icon={CheckCircle2Icon} tone="success" />
            <StatCard label="Work orders" value={workSummary?.total ?? 0} icon={WrenchIcon} />
            <StatCard label="Overdue" value={workSummary?.overdue ?? 0} icon={AlertTriangleIcon} tone="danger" />
          </div>
          <AnalyticsTrendPanel title="Requests and completions" description="Operations across your buildings." />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">Requests by status</h2>
              {requestSummary ? (
                <div className="space-y-4">
                  {Object.entries(requestSummary.byStatus).map(([key, value]) => (
                    <BarRow key={key} label={key.toLowerCase().replace(/_/g, ' ')} value={value} total={requestSummary.total} tone="accent" />
                  ))}
                </div>
              ) : <p className="text-sm text-muted-foreground">No data.</p>}
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">Work orders</h2>
              {workSummary ? (
                <div className="space-y-4">
                  <BarRow label="assigned" value={workSummary.assigned} total={workSummary.total} tone="accent" />
                  <BarRow label="in progress" value={workSummary.inProgress} total={workSummary.total} tone="warning" />
                  <BarRow label="completed" value={workSummary.completed} total={workSummary.total} tone="success" />
                  <BarRow label="cancelled" value={workSummary.cancelled} total={workSummary.total} tone="danger" />
                </div>
              ) : <p className="text-sm text-muted-foreground">No data.</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
