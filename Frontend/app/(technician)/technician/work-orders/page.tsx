'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/app/data-table';
import { PriorityBadge, ViewMoreButton, WorkOrderStatusBadge } from '@/components/app/badges';
import { Modal } from '@/components/app/modal';
import { WorkOrderDetails } from '@/components/app/work-order-details';
import { SubmissionHistory, TechnicianWorkOrderActions } from '@/components/app/work-order-workflow';
import { Select } from '@/components/ui/field';
import { workOrdersApi } from '@/lib/api/services';
import type { WorkOrder, WorkOrderStatus } from '@/lib/api/types';
import { formatDate } from '@/lib/fixtrack/format';

const statuses: WorkOrderStatus[] = ['PENDING', 'ASSIGNED', 'WAITING_FOR_REVIEW', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'];

export default function TechnicianWorkOrdersPage() {
  const [rows, setRows] = useState<WorkOrder[]>([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<WorkOrder | null>(null);

  const load = useCallback(async (page: number, nextStatus: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await workOrdersApi.getMyWorkOrders({
        page,
        limit: 10,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        ...(nextStatus ? { status: nextStatus } : {}),
      });
      setRows(response.data.data ?? []);
      setMeta(response.data.meta);
    } catch (apiError) {
      setError((apiError as { message?: string })?.message ?? 'Could not load work orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(1, status);
  }, [load, status]);

  const visibleRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter(
      (row) => row.title.toLowerCase().includes(term) || row.description.toLowerCase().includes(term),
    );
  }, [rows, search]);

  const columns: Column<WorkOrder>[] = [
    { key: 'title', header: 'Title', render: (row) => <span className="font-medium">{row.title}</span> },
    {
      key: 'description',
      header: 'Description',
      render: (row) => <span className="line-clamp-1 max-w-[240px] text-muted-foreground">{row.description}</span>,
    },
    { key: 'priority', header: 'Priority', render: (row) => <PriorityBadge priority={row.priority} /> },
    { key: 'status', header: 'Status', render: (row) => <WorkOrderStatusBadge status={row.status} /> },
    { key: 'start', header: 'Scheduled start', render: (row) => <span className="text-muted-foreground">{formatDate(row.scheduledStartDate)}</span> },
    { key: 'actions', header: 'Actions', render: (row) => <ViewMoreButton onClick={() => setSelected(row)} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="My work orders" description="Every job assigned to you." />

      <DataTable
        columns={columns}
        rows={visibleRows}
        rowKey={(row) => row.id}
        loading={loading}
        error={error}
        emptyTitle="No work orders assigned"
        emptyDescription="Your assigned jobs will appear here."
        search={{ value: search, onChange: setSearch, placeholder: 'Search your work orders…' }}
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
            <TechnicianWorkOrderActions
              order={selected}
              onChanged={(updated) => {
                setSelected(updated);
                void load(meta.page, status);
              }}
            />
            <SubmissionHistory order={selected} />
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
