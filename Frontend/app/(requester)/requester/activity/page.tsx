'use client';

import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/app/data-table';
import { activityLogsApi } from '@/lib/api/services';
import type { ActivityLog } from '@/lib/api/types';
import { formatDateTime } from '@/lib/fixtrack/format';

export default function RequesterActivityPage() {
  const [rows, setRows] = useState<ActivityLog[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (page: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await activityLogsApi.getAll({ page, limit: 20, excludeAuth: true });
      setRows(response.data.data ?? []);
      if (response.data.meta) setMeta(response.data.meta);
    } catch (cause) {
      setError((cause as { message?: string })?.message ?? 'Could not load your activity.');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(1); }, [load]);

  const columns: Column<ActivityLog>[] = [
    { key: 'activity', header: 'Activity', render: (row) => <span className="font-medium">{row.description}</span> },
    { key: 'type', header: 'Type', render: (row) => <span className="capitalize text-muted-foreground">{row.action.toLowerCase().replace(/_/g, ' ')}</span> },
    { key: 'date', header: 'Date', render: (row) => <span className="whitespace-nowrap text-muted-foreground">{formatDateTime(row.createdAt)}</span> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="My activity" description="A history of the maintenance actions you have taken." />
      <DataTable columns={columns} rows={rows} rowKey={(row) => row.id} loading={loading} error={error}
        emptyTitle="No activity yet" emptyDescription="Your maintenance activity will appear here."
        page={meta.page} totalPages={meta.totalPages} total={meta.total} limit={meta.limit}
        onPageChange={(page) => void load(page)} />
    </div>
  );
}
