'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2Icon,
  ClipboardListIcon,
  Clock3Icon,
  PlusIcon,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { AnalyticsTrendPanel } from '@/components/app/analytics-trend';
import { PriorityBadge, RequestStatusBadge } from '@/components/app/badges';
import { activityLogsApi, analyticsApi, maintenanceRequestsApi } from '@/lib/api/services';
import type { ActivityLog, AnalyticsOverview, MaintenanceRequest, TrendAnalytics } from '@/lib/api/types';
import { KpiGridSkeleton, ChartSkeleton, TableSkeleton } from '@/components/app/skeletons';
import { formatDate, formatDateTime } from '@/lib/fixtrack/format';

export function RequesterDashboard() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [trends, setTrends] = useState<TrendAnalytics | null>(null);
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [overviewRes, trendRes, requestsRes, logsRes] = await Promise.all([
          analyticsApi.overview({ period: '30d' }),
          analyticsApi.trends({ period: '30d', interval: 'day' }),
          maintenanceRequestsApi.getAll({ limit: 6, sortBy: 'createdAt', sortOrder: 'desc' }),
          activityLogsApi.getAll({ limit: 6, excludeAuth: true }),
        ]);
        if (cancelled) return;
        setOverview(overviewRes.data);
        setTrends(trendRes.data);
        setRequests(requestsRes.data.data ?? []);
        setLogs(logsRes.data.data ?? []);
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

  const summary = overview?.maintenanceRequests;

  const chartData = useMemo(() => {
    const points = trends?.requests ?? [];
    return points.map((point) => ({
      label: point.bucket.slice(5),
      requests: point.created,
      completed: point.completed ?? 0,
    }));
  }, [trends]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Requester dashboard"
        description="Your submitted maintenance requests and their progress."
        actions={
          <Link
            href="/requester/maintenance-requests/new"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary-500 px-3 text-xs font-medium text-brandInk transition-colors hover:bg-primary-400"
          >
            <PlusIcon className="h-4 w-4" />
            New request
          </Link>
        }
      />

      {error ? (
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </div>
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
            <StatCard label="My requests" value={summary?.total ?? 0} icon={ClipboardListIcon} tone="accent" />
            <StatCard label="Pending" value={summary?.pending ?? 0} icon={Clock3Icon} tone="warning" />
            <StatCard label="Approved" value={summary?.approved ?? 0} icon={CheckCircle2Icon} tone="success" />
            <StatCard label="Resolved" value={summary?.resolved ?? 0} icon={CheckCircle2Icon} tone="accent" />
          </div>

          <AnalyticsTrendPanel
            title="Requests over time"
            description="Your own requests only."
          />

          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-sm font-semibold text-foreground">Recent requests</h2>
              <Link href="/requester/maintenance-requests" className="text-xs font-medium text-primary-700 hover:underline dark:text-primary-400">
                View all
              </Link>
            </div>
            {requests.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted-foreground">
                You have not submitted a request yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left">
                  <thead>
                    <tr className="h-11 border-b border-border bg-surface-inset text-[12px] font-medium text-muted-foreground">
                      <th className="px-4">Title</th>
                      <th className="px-4">Priority</th>
                      <th className="px-4">Status</th>
                      <th className="px-4">Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((request) => (
                      <tr key={request.id} className="border-b border-border last:border-0 hover:bg-muted/60">
                        <td className="px-4 py-3">
                          <Link href={`/requester/maintenance-requests/${request.id}`} className="text-[13px] font-medium text-foreground hover:underline">
                            {request.title}
                          </Link>
                        </td>
                        <td className="px-4 py-3"><PriorityBadge priority={request.priority} /></td>
                        <td className="px-4 py-3"><RequestStatusBadge status={request.status} /></td>
                        <td className="px-4 py-3 text-[13px] text-muted-foreground">{formatDate(request.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-sm font-semibold text-foreground">Recent activity</h2>
              <Link href="/requester/activity" className="text-xs font-medium text-primary-700 hover:underline dark:text-primary-400">View all</Link>
            </div>
            {logs.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted-foreground">No recent activity.</p>
            ) : (
              <ul className="divide-y divide-border">
                {logs.map((log) => (
                  <li key={log.id} className="px-4 py-3 text-[13px]">
                    <p className="font-medium text-foreground">{log.description}</p>
                    <p className="text-[11px] text-muted-foreground">{formatDateTime(log.createdAt)}</p>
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
