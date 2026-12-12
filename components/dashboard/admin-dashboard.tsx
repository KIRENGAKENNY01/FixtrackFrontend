'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2Icon, PlusIcon, ScrollTextIcon, UsersRoundIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { PriorityBadge, RequestStatusBadge } from '@/components/app/badges';
import { KpiGridSkeleton, TableSkeleton } from '@/components/app/skeletons';
import { AnalyticsTrendPanel } from '@/components/app/analytics-trend';
import { activityLogsApi, analyticsApi, maintenanceRequestsApi, notificationsApi } from '@/lib/api/services';
import type { ActivityLog, AnalyticsOverview, MaintenanceRequest } from '@/lib/api/types';
import { formatDate, timeAgo } from '@/lib/fixtrack/format';

export function AdminDashboard() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [overviewRes, requestsRes, activityRes, notificationsRes] = await Promise.all([
          analyticsApi.overview({ period: '30d' }),
          maintenanceRequestsApi.getAll({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
          activityLogsApi.getAll({ limit: 10, excludeAuth: true }),
          notificationsApi.getAll({ limit: 1 }),
        ]);
        if (cancelled) return;
        setOverview(overviewRes.data);
        setRequests(requestsRes.data.data ?? []);
        setActivity(activityRes.data.data ?? []);
        setUnreadCount(notificationsRes.data.meta?.unreadCount ?? 0);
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
        title="Admin dashboard"
        description="Platform-wide maintenance activity for the last 30 days."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/buildings/new" className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface-inset px-3 text-xs font-medium text-foreground hover:bg-muted">
              <Building2Icon className="h-4 w-4" /> Add building
            </Link>
            <Link href="/admin/users" className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary-500 px-3 text-xs font-medium text-brandInk hover:bg-primary-400">
              <PlusIcon className="h-4 w-4" /> Manage users
            </Link>
            <Link href="/admin/activity-logs" className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface-inset px-3 text-xs font-medium text-foreground hover:bg-muted">
              <UsersRoundIcon className="h-4 w-4" /> Activity logs
            </Link>
          </div>
        }
      />

      {error ? (
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</div>
      ) : null}

      {loading ? (
        <>
          <KpiGridSkeleton />
          <TableSkeleton rows={5} columns={5} />
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Total requests</p>
              <p className="mt-2 text-2xl font-semibold text-foreground">{requestSummary?.total ?? 0}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{requestSummary?.pending ?? 0} pending</p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Total work orders</p>
              <p className="mt-2 text-2xl font-semibold text-foreground">{workSummary?.total ?? 0}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{workSummary?.completed ?? 0} completed</p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Overdue work orders</p>
              <p className="mt-2 text-2xl font-semibold text-foreground">{workSummary?.overdue ?? 0}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{workSummary?.inProgress ?? 0} in progress</p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Unread notifications</p>
              <p className="mt-2 text-2xl font-semibold text-foreground">{unreadCount}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">Your own inbox</p>
            </div>
          </div>

          <AnalyticsTrendPanel
            title="Requests and completions"
            description="Application-wide activity."
          />

          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-sm font-semibold text-foreground">Recent maintenance requests</h2>
            </div>
            {requests.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted-foreground">No requests have been submitted yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left">
                  <thead>
                    <tr className="h-11 border-b border-border bg-surface-inset text-[12px] font-medium text-muted-foreground">
                      <th className="px-4">Title</th>
                      <th className="px-4">Reporter</th>
                      <th className="px-4">Priority</th>
                      <th className="px-4">Status</th>
                      <th className="px-4">Building</th>
                      <th className="px-4">Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((request) => (
                      <tr key={request.id} className="border-b border-border last:border-0 hover:bg-muted/60">
                        <td className="px-4 py-3 text-[13px] font-medium text-foreground">{request.title}</td>
                        <td className="px-4 py-3 text-[13px] text-muted-foreground">
                          {request.createdBy ? `${request.createdBy.firstName} ${request.createdBy.lastName}` : '—'}
                        </td>
                        <td className="px-4 py-3"><PriorityBadge priority={request.priority} /></td>
                        <td className="px-4 py-3"><RequestStatusBadge status={request.status} /></td>
                        <td className="px-4 py-3 text-[13px] text-muted-foreground">{request.building?.name ?? '—'}</td>
                        <td className="px-4 py-3 text-[13px] text-muted-foreground">{formatDate(request.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Recent activity</h2>
              <Link
                href="/admin/activity-logs"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-700 hover:underline dark:text-primary-400"
              >
                <ScrollTextIcon className="h-3.5 w-3.5" />
                View all
              </Link>
            </div>
            {activity.length === 0 ? (
              <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
            ) : (
              <ul className="space-y-2">
                {activity.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-start justify-between gap-3 rounded-lg bg-surface-inset px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-foreground">{entry.description}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {entry.actor?.name ?? entry.actor?.email ?? 'System'} ·{' '}
                        {entry.action.toLowerCase().replace(/_/g, ' ')}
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
