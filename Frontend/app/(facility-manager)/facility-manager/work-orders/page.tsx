'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangleIcon, CheckCircle2Icon, Clock3Icon, WrenchIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { DataTable, type Column } from '@/components/app/data-table';
import { PriorityBadge, ViewMoreButton, WorkOrderStatusBadge } from '@/components/app/badges';
import { Modal } from '@/components/app/modal';
import { WorkOrderDetails } from '@/components/app/work-order-details';
import { ManagerWorkOrderActions, SubmissionHistory } from '@/components/app/work-order-workflow';
import { KpiGridSkeleton } from '@/components/app/skeletons';
import { Select } from '@/components/ui/field';
import { analyticsApi, workOrdersApi } from '@/lib/api/services';
import type { AnalyticsOverview, WorkOrder, WorkOrderStatus } from '@/lib/api/types';
import { formatDate } from '@/lib/fixtrack/format';

const statuses: WorkOrderStatus[] = ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'ON_HOLD', 'WAITING_FOR_REVIEW', 'COMPLETED', 'CANCELLED'];

export default function FacilityManagerWorkOrdersPage() {
  const [rows, setRows] = useState<WorkOrder[]>([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1, limit: 10 });
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<WorkOrder | null>(null);

  const load = useCallback(async (page: number, nextStatus: string) => {
    setLoading(true);
    setError(null);
    try {
      const [listRes, overviewRes] = await Promise.all([
        workOrdersApi.getAll({
          page,
          limit: 10,
          sortBy: 'createdAt',
          sortOrder: 'desc',
          ...(nextStatus ? { status: nextStatus } : {}),
        }),
        analyticsApi.overview({ period: '30d' }),
      ]);
      setRows(listRes.data.data ?? []);
      setMeta(listRes.data.meta);
      setOverview(overviewRes.data);
    } catch (apiError) {
      setError((apiError as { message?: string })?.message ?? 'Could not load work orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(1, status);
  }, [load, status]);

  const summary = overview?.workOrders;

  const visibleRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter(
      (row) =>
        row.title.toLowerCase().includes(term) ||
        (row.technician ? `${row.technician.firstName} ${row.technician.lastName}`.toLowerCase().includes(term) : false),
    );
  }, [rows, search]);

  const columns: Column<WorkOrder>[] = [
    { key: 'request', header: 'Maintenance request', render: (row) => <span className="text-muted-foreground">{row.maintenanceRequest?.title ?? '—'}</span> },
    { key: 'title', header: 'Title', render: (row) => <span className="font-medium">{row.title}</span> },
    { key: 'building', header: 'Building', render: (row) => row.building?.name ?? '—' },
    { key: 'technician', header: 'Technician', render: (row) => row.technician ? `${row.technician.firstName} ${row.technician.lastName}` : 'Unassigned' },
    { key: 'priority', header: 'Priority', render: (row) => <PriorityBadge priority={row.priority} /> },
    { key: 'status', header: 'Status', render: (row) => <WorkOrderStatusBadge status={row.status} /> },
    { key: 'start', header: 'Scheduled start', render: (row) => <span className="text-muted-foreground">{formatDate(row.scheduledStartDate)}</span> },
    { key: 'deadline', header: 'Deadline', render: (row) => <span className="text-muted-foreground">{formatDate(row.deadline)}</span> },
    { key: 'completed', header: 'Completed', render: (row) => <span className="text-muted-foreground">{formatDate(row.completedAt)}</span> },
    { key: 'actions', header: 'Actions', render: (row) => <ViewMoreButton onClick={() => setSelected(row)} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Work orders" description="Jobs across the buildings you manage." />

      {loading ? <KpiGridSkeleton /> : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total work orders" value={summary?.total ?? 0} icon={WrenchIcon} tone="accent" />
          <StatCard label="In progress" value={summary?.inProgress ?? 0} icon={Clock3Icon} tone="warning" />
          <StatCard label="Completed" value={summary?.completed ?? 0} icon={CheckCircle2Icon} tone="success" />
          <StatCard label="Overdue" value={summary?.overdue ?? 0} icon={AlertTriangleIcon} tone="danger" />
        </div>
      )}

      <DataTable
        columns={columns}
        rows={visibleRows}
        rowKey={(row) => row.id}
        loading={loading}
        error={error}
        emptyTitle="No work orders"
        emptyDescription="Create a work order from a maintenance request to get started."
        search={{ value: search, onChange: setSearch, placeholder: 'Search work orders…' }}
        filters={
          <Select value={status} onChange={(event) => setStatus(event.target.value)} className="h-8 w-auto text-xs">
            <option value="">All statuses</option>
            {statuses.map((item) => (
              <option key={item} value={item}>{item.toLowerCase().replace(/_/g, ' ')}</option>
            ))}
          </Select>
        }
        page={meta.page}
        totalPages={meta.totalPages}
        total={meta.total}
        limit={meta.limit}
        onPageChange={(page) => void load(page, status)}
      />

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.title ?? 'Work order'}>
        {selected ? (
          <div className="space-y-5">
            <WorkOrderDetails order={selected} />
            <SubmissionHistory order={selected} />
            <ManagerWorkOrderActions
              order={selected}
              onChanged={(updated) => {
                setSelected(updated);
                void load(meta.page, status);
              }}
            />
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
