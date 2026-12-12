'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangleIcon, ClipboardListIcon, WrenchIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { AnalyticsTrendPanel } from '@/components/app/analytics-trend';
import { KpiGridSkeleton, ChartSkeleton, TableSkeleton } from '@/components/app/skeletons';
import { analyticsApi, activityLogsApi } from '@/lib/api/services';
import type { ActivityLog, AnalyticsOverview } from '@/lib/api/types';
import { timeAgo } from '@/lib/fixtrack/format';

export function FacilityManagerDashboard() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [overviewRes, activityRes] = await Promise.all([
          analyticsApi.overview({ period: '30d' }),
          activityLogsApi.getAll({ limit: 6, excludeAuth: true }),
        ]);
        if (cancelled) return;
        setOverview(overviewRes.data);
        setActivity(activityRes.data.data ?? []);
      } catch (apiError) {
        if (cancelled) return;
        setError((apiError as { message?: string })?.message ?? 'Could not load the dashboard.');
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Facility manager dashboard"
        description="Operations across the buildings you manage."
      />

      {error ? (
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</div>
      ) : null}

      {loading ? (
        <>
          <KpiGridSkeleton />
          <ChartSkeleton />
          <TableSkeleton rows={5} columns={3} />
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Maintenance requests" value={requestSummary?.total ?? 0} icon={ClipboardListIcon} tone="accent" />
            <StatCard label="Pending requests" value={requestSummary?.pending ?? 0} icon={AlertTriangleIcon} tone="warning" />
            <StatCard label="Work orders" value={workSummary?.total ?? 0} icon={WrenchIcon} />
            <StatCard label="Overdue work orders" value={workSummary?.overdue ?? 0} icon={AlertTriangleIcon} tone="danger" hint={`${workSummary?.completed ?? 0} completed`} />
          </div>

          <AnalyticsTrendPanel
            title="Requests and completions"
            description="Across your buildings."
          />

          <div className="rounded-xl border border-border bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Recent activity</h2>
              <Link href="/facility-manager/activity-logs" className="text-xs font-medium text-primary-700 hover:underline dark:text-primary-400">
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
