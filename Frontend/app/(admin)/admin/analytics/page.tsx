'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangleIcon, CheckCircle2Icon, ClipboardListIcon, WrenchIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { BarRow } from '@/components/app/charts';
import { AnalyticsTrendPanel } from '@/components/app/analytics-trend';
import { DataTable, type Column } from '@/components/app/data-table';
import { KpiGridSkeleton, ChartSkeleton } from '@/components/app/skeletons';
import { analyticsApi } from '@/lib/api/services';
import type {
  AnalyticsOverview,
  CategoryBreakdown,
  PriorityBreakdown,
  TechnicianPerformance,
  TrendAnalytics,
} from '@/lib/api/types';

export default function AdminAnalyticsPage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [trends, setTrends] = useState<TrendAnalytics | null>(null);
  const [priorities, setPriorities] = useState<PriorityBreakdown[]>([]);
  const [categories, setCategories] = useState<CategoryBreakdown[]>([]);
  const [technicians, setTechnicians] = useState<TechnicianPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [overviewRes, trendRes, priorityRes, categoryRes, technicianRes] = await Promise.all([
          analyticsApi.overview({ period: '30d' }),
          analyticsApi.trends({ period: '30d', interval: 'day' }),
          analyticsApi.priorities({ period: '30d' }),
          analyticsApi.categories({ period: '30d' }),
          analyticsApi.technicians({ period: '30d', limit: 10, sortBy: 'assignedWorkOrders', sortOrder: 'desc' }),
        ]);
        if (cancelled) return;
        setOverview(overviewRes.data);
        setTrends(trendRes.data);
        setPriorities(priorityRes.data.data ?? []);
        setCategories(categoryRes.data.data ?? []);
        setTechnicians(technicianRes.data.data ?? []);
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

  const technicianColumns: Column<TechnicianPerformance>[] = [
    {
      key: 'name',
      header: 'Technician',
      render: (row) => <span className="font-medium">{`${row.firstName} ${row.lastName}`}</span>,
    },
    { key: 'assigned', header: 'Assigned', render: (row) => row.assignedWorkOrders },
    { key: 'completed', header: 'Completed', render: (row) => row.completedWorkOrders },
    { key: 'pending', header: 'Open', render: (row) => row.pendingWorkOrders + row.inProgressWorkOrders + row.onHoldWorkOrders },
    { key: 'overdue', header: 'Overdue', render: (row) => <span className={row.overdueWorkOrders > 0 ? 'text-danger' : ''}>{row.overdueWorkOrders}</span> },
    { key: 'rate', header: 'Completion rate', render: (row) => `${row.completionRate}%` },
    {
      key: 'resolution',
      header: 'Avg resolution',
      render: (row) => (row.averageResolutionHours === null ? '—' : `${row.averageResolutionHours} h`),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" description="Platform operations for the last 30 days." />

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
            <StatCard label="Maintenance requests" value={requestSummary?.total ?? 0} icon={ClipboardListIcon} tone="accent" />
            <StatCard label="Work orders" value={workSummary?.total ?? 0} icon={WrenchIcon} />
            <StatCard label="Completed work orders" value={workSummary?.completed ?? 0} icon={CheckCircle2Icon} tone="success" />
            <StatCard label="Overdue" value={workSummary?.overdue ?? 0} icon={AlertTriangleIcon} tone="danger" />
          </div>
          <AnalyticsTrendPanel title="Requests and completions" description="Application-wide." />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">Requests by priority</h2>
              {priorities.length === 0 ? (
                <p className="text-sm text-muted-foreground">No priority data yet.</p>
              ) : (
                <div className="space-y-4">
                  {priorities.map((row) => (
                    <BarRow
                      key={row.priority}
                      label={row.priority.toLowerCase()}
                      value={row.count}
                      total={requestSummary?.total ?? row.count}
                      tone={row.priority === 'CRITICAL' ? 'danger' : row.priority === 'HIGH' ? 'warning' : 'accent'}
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="mb-4 text-sm font-semibold text-foreground">Requests by category</h2>
              {categories.length === 0 ? (
                <p className="text-sm text-muted-foreground">No category data yet.</p>
              ) : (
                <div className="space-y-4">
                  {categories.map((row) => (
                    <BarRow
                      key={row.category}
                      label={row.category.toLowerCase().replace(/_/g, ' ')}
                      value={row.count}
                      total={requestSummary?.total ?? row.count}
                      tone="accent"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Technician performance</h2>
            <DataTable
              columns={technicianColumns}
              rows={technicians}
              rowKey={(row) => row.technicianId}
              emptyTitle="No technician data"
              emptyDescription="Technicians with assigned work appear here."
              total={technicians.length}
              limit={technicians.length || 10}
              skeletonRows={4}
            />
          </div>
        </>
      )}
    </div>
  );
}
