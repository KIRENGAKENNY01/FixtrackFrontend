'use client';

import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/app/data-table';
import { activityLogsApi } from '@/lib/api/services';
import type { ActivityLog } from '@/lib/api/types';
import { formatDateTime } from '@/lib/fixtrack/format';

export default function FacilityManagerActivityLogsPage() {
  const [rows, setRows] = useState<ActivityLog[]>([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (page: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await activityLogsApi.getAll({ page, limit: 10, excludeAuth: true });
      setRows(response.data.data ?? []);
      setMeta(response.data.meta);
    } catch (apiError) {
      setError((apiError as { message?: string })?.message ?? 'Could not load activity logs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(1);
  }, [load]);

  const columns: Column<ActivityLog>[] = [
    { key: 'date', header: 'Date', render: (row) => <span className="text-muted-foreground">{formatDateTime(row.createdAt)}</span> },
    { key: 'actor', header: 'User', render: (row) => row.actor?.name ?? row.actor?.email ?? 'System' },
    { key: 'action', header: 'Action', render: (row) => <span className="text-muted-foreground">{row.action.toLowerCase().replace(/_/g, ' ')}</span> },
    { key: 'details', header: 'Details', render: (row) => <span className="line-clamp-1 max-w-[420px]">{row.description}</span> },
    { key: 'building', header: 'Building', render: (row) => row.buildingId ? row.buildingId.slice(0, 8) : 'All' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Activity log" description="Audit history for the buildings you manage." />
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        loading={loading}
        error={error}
        emptyTitle="No activity yet"
        emptyDescription="Actions in your buildings will appear here."
        page={meta.page}
        totalPages={meta.totalPages}
        total={meta.total}
        limit={meta.limit}
        onPageChange={(page) => void load(page)}
        skeletonRows={8}
      />
    </div>
  );
}
