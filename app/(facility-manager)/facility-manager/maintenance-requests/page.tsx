'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ClipboardListIcon, CheckCircle2Icon, Clock3Icon, XCircleIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { DataTable, type Column } from '@/components/app/data-table';
import { PriorityBadge, RequestStatusBadge, ViewMoreButton, WorkOrderStatusBadge } from '@/components/app/badges';
import { Modal } from '@/components/app/modal';
import { WorkOrderDetails } from '@/components/app/work-order-details';
import { ManagerWorkOrderActions, SubmissionHistory } from '@/components/app/work-order-workflow';
import { Select } from '@/components/ui/field';
import { KpiGridSkeleton } from '@/components/app/skeletons';
import { analyticsApi, maintenanceRequestsApi, workOrdersApi } from '@/lib/api/services';
import type { MaintenanceRequest, MaintenanceRequestSummary, MaintenanceStatus, WorkOrder } from '@/lib/api/types';
import { categoryLabels, formatDate } from '@/lib/fixtrack/format';

const statuses: MaintenanceStatus[] = ['OPEN', 'IN_PROGRESS', 'ON_HOLD', 'RESOLVED', 'CLOSED'];

export default function FacilityManagerMaintenanceRequestsPage() {
  const [rows, setRows] = useState<MaintenanceRequest[]>([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1, limit: 10 });
  const [summary, setSummary] = useState<MaintenanceRequestSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<MaintenanceRequest | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [order, setOrder] = useState<WorkOrder | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;
    setOrder(null);
    setOrderError(null);
    workOrdersApi.getById(orderId).then((response) => {
      if (!cancelled) setOrder(response.data);
    }).catch((apiError) => {
      if (!cancelled) setOrderError((apiError as { message?: string })?.message ?? 'Could not load work order.');
    });
    return () => { cancelled = true; };
  }, [orderId]);

  function closeWorkOrders() {
    setSelectedRequest(null);
    setOrderId(null);
    setOrder(null);
    setOrderError(null);
  }

  const load = useCallback(async (page: number, nextStatus: string) => {
    setLoading(true);
    setError(null);
    try {
      const [listRes, summaryRes] = await Promise.all([
        maintenanceRequestsApi.getAll({
          page,
          limit: 10,
          sortBy: 'createdAt',
          sortOrder: 'desc',
          ...(nextStatus ? { status: nextStatus } : {}),
        }),
        analyticsApi.maintenanceRequests({ period: '30d' }),
      ]);
      setRows(listRes.data.data ?? []);
      setMeta(listRes.data.meta);
      setSummary(summaryRes.data.data ?? null);
    } catch (apiError) {
      setError((apiError as { message?: string })?.message ?? 'Could not load maintenance requests.');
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
      (row) => row.title.toLowerCase().includes(term) || row.building.name.toLowerCase().includes(term),
    );
  }, [rows, search]);

  const columns: Column<MaintenanceRequest>[] = [
    { key: 'title', header: 'Title', render: (row) => <span className="font-medium">{row.title}</span> },
    { key: 'category', header: 'Category', render: (row) => categoryLabels[row.category] ?? row.category },
    { key: 'priority', header: 'Priority', render: (row) => <PriorityBadge priority={row.priority} /> },
    { key: 'status', header: 'Status', render: (row) => <RequestStatusBadge status={row.status} /> },
    { key: 'building', header: 'Building', render: (row) => row.building?.name ?? '—' },
    { key: 'created', header: 'Created', render: (row) => <span className="text-muted-foreground">{formatDate(row.createdAt)}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) =>
        row.workOrders?.length ? (
          <ViewMoreButton onClick={() => {
            setSelectedRequest(row);
            if (row.workOrders?.length === 1) setOrderId(row.workOrders[0].id);
          }} />
        ) : row.status === 'CLOSED' ? (
          <span className="text-[11px] text-muted-foreground">Closed</span>
        ) : (
          <Link
            href={`/facility-manager/maintenance-requests/${row.id}/create-work-order`}
            className="inline-flex items-center rounded-lg border border-border bg-surface-inset px-3 py-2 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            Create Work Order
          </Link>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Maintenance requests" description="Requests in the buildings you manage." />

      {loading ? <KpiGridSkeleton /> : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total requests" value={summary?.total ?? 0} icon={ClipboardListIcon} tone="accent" />
          <StatCard label="Pending" value={summary?.pending ?? 0} icon={Clock3Icon} tone="warning" />
          <StatCard label="Approved" value={summary?.approved ?? 0} icon={CheckCircle2Icon} tone="success" />
          <StatCard label="Rejected" value={summary?.rejected ?? 0} icon={XCircleIcon} tone="danger" />
        </div>
      )}

      <DataTable
        columns={columns}
        rows={visibleRows}
        rowKey={(row) => row.id}
        loading={loading}
        error={error}
        emptyTitle="No maintenance requests"
        emptyDescription="Requests in your buildings will appear here."
        search={{ value: search, onChange: setSearch, placeholder: 'Search requests…' }}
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
      <Modal open={Boolean(selectedRequest)} onClose={closeWorkOrders} title={orderId ? 'Work order' : 'Linked work orders'} description={selectedRequest?.title}>
        {orderId ? (
          <div className="space-y-5">
            {(selectedRequest?.workOrders?.length ?? 0) > 1 ? (
              <button type="button" className="text-xs font-medium text-foreground underline" onClick={() => { setOrderId(null); setOrder(null); }}>
                Back to work orders
              </button>
            ) : null}
            {orderError ? <p role="alert" className="text-sm text-destructive">{orderError}</p> : !order ? (
              <p className="text-sm text-muted-foreground">Loading work order…</p>
            ) : (
              <>
                <WorkOrderDetails order={order} />
                <SubmissionHistory order={order} />
                <ManagerWorkOrderActions order={order} onChanged={(updated) => {
                  setOrder(updated);
                  void load(meta.page, status);
                }} />
              </>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {selectedRequest?.workOrders?.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3">
                <div className="space-y-1">
                  <p className="text-sm font-medium">{item.title}</p>
                  <WorkOrderStatusBadge status={item.status} />
                </div>
                <ViewMoreButton onClick={() => setOrderId(item.id)} />
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
