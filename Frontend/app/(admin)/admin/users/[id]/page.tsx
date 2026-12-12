'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/app/data-table';
import { Field } from '@/components/app/modal';
import { activityLogsApi, usersApi } from '@/lib/api/services';
import type { ActivityLog, PublicUser } from '@/lib/api/types';
import { formatDateTime } from '@/lib/fixtrack/format';

export default function AdminUserDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [rows, setRows] = useState<ActivityLog[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadActivity = useCallback(async (page: number) => {
    const response = await activityLogsApi.getByUser(id, { page, limit: 20, excludeAuth: true });
    setRows(response.data.data ?? []);
    if (response.data.meta) setMeta(response.data.meta);
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([usersApi.getById(id), activityLogsApi.getByUser(id, { page: 1, limit: 20, excludeAuth: true })])
      .then(([userResponse, activityResponse]) => {
        if (cancelled) return;
        setUser(userResponse.data);
        setRows(activityResponse.data.data ?? []);
        if (activityResponse.data.meta) setMeta(activityResponse.data.meta);
      })
      .catch((cause) => { if (!cancelled) setError((cause as { message?: string })?.message ?? 'Could not load this user.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  const columns: Column<ActivityLog>[] = [
    { key: 'date', header: 'Date', render: (row) => <span className="whitespace-nowrap text-muted-foreground">{formatDateTime(row.createdAt)}</span> },
    { key: 'action', header: 'Action', render: (row) => <span className="capitalize">{row.action.toLowerCase().replace(/_/g, ' ')}</span> },
    { key: 'details', header: 'Details', render: (row) => row.description },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={user ? `${user.firstName} ${user.lastName}` : 'User details'} description="Account information and activity performed by this user." />
      {error ? <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p> : null}
      {user ? <section className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-surface p-5 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Email">{user.email}</Field><Field label="Role">{user.role.toLowerCase().replace(/_/g, ' ')}</Field>
        <Field label="Status">{user.status.toLowerCase().replace(/_/g, ' ')}</Field><Field label="Phone">{user.phoneNumber ?? '—'}</Field>
        <Field label="Email verified">{user.emailVerified ? 'Yes' : 'No'}</Field><Field label="Last login">{formatDateTime(user.lastLoginAt)}</Field>
      </section> : null}
      <section className="space-y-3"><h2 className="text-sm font-semibold text-foreground">User activity</h2>
        <DataTable columns={columns} rows={rows} rowKey={(row) => row.id} loading={loading} error={error}
          emptyTitle="No activity yet" emptyDescription="Non-authentication actions by this user appear here."
          page={meta.page} totalPages={meta.totalPages} total={meta.total} limit={meta.limit}
          onPageChange={(page) => void loadActivity(page)} />
      </section>
    </div>
  );
}
