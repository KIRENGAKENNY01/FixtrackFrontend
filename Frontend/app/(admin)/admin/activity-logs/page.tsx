'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/app/data-table';
import { Input, Label, Select } from '@/components/ui/field';
import { activityLogsApi } from '@/lib/api/services';
import type { ActivityLog } from '@/lib/api/types';
import { formatDateTime } from '@/lib/fixtrack/format';

const ACTIONS = [
  'LOGIN',
  'LOGOUT',
  'CREATE',
  'UPDATE',
  'DELETE',
  'ASSIGN',
  'STATUS_CHANGE',
  'SUBMIT',
  'REVIEW',
  'APPROVE',
  'REJECT',
  'HOLD',
  'RESUME',
  'COMPLETE',
];

const ENTITY_TYPES = [
  'USER',
  'BUILDING',
  'MAINTENANCE_REQUEST',
  'WORK_ORDER',
  'NOTIFICATION',
];

export default function AdminActivityLogsPage() {
  const [rows, setRows] = useState<ActivityLog[]>([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [action, setAction] = useState('');
  const [entityType, setEntityType] = useState('');
  const [role, setRole] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [actorSearch, setActorSearch] = useState('');

  const load = useCallback(async (page: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await activityLogsApi.getAll({
        page,
        limit: 20,
        excludeAuth: true,
        ...(action ? { action } : {}),
        ...(entityType ? { entityType } : {}),
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
      });
      setRows(response.data.data ?? []);
      setMeta(response.data.meta);
    } catch (apiError) {
      setError((apiError as { message?: string })?.message ?? 'Could not load activity logs.');
    } finally {
      setLoading(false);
    }
  }, [action, entityType, from, to]);

  useEffect(() => {
    void load(1);
  }, [load]);

  const visibleRows = useMemo(() => {
    return rows.filter((row) => {
      if (role && row.actor?.role !== role) return false;
      if (actorSearch.trim()) {
        const term = actorSearch.trim().toLowerCase();
        const name = `${row.actor?.name ?? ''} ${row.actor?.email ?? ''}`.toLowerCase();
        if (!name.includes(term)) return false;
      }
      return true;
    });
  }, [rows, role, actorSearch]);

  const columns: Column<ActivityLog>[] = [
    { key: 'date', header: 'Date', render: (row) => <span className="text-muted-foreground">{formatDateTime(row.createdAt)}</span> },
    { key: 'actor', header: 'User', render: (row) => row.actor?.name ?? row.actor?.email ?? 'System' },
    {
      key: 'role', header: 'Role',
      render: (row) => (
        <span className="capitalize text-muted-foreground">
          {row.actor?.role ? row.actor.role.toLowerCase().replace(/_/g, ' ') : '—'}
        </span>
      ),
    },
    { key: 'action', header: 'Action', render: (row) => <span className="text-muted-foreground">{row.action.toLowerCase().replace(/_/g, ' ')}</span> },
    { key: 'entity', header: 'Entity', render: (row) => <span className="text-muted-foreground">{row.entityType ?? '—'}</span> },
    { key: 'details', header: 'Details', render: (row) => <span className="line-clamp-1 max-w-[420px]">{row.description}</span> },
    { key: 'building', header: 'Building', render: (row) => (row.buildingId ? row.buildingId.slice(0, 8) : 'All') },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Activity log" description="Audit history across the platform." />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div>
          <Label>Action</Label>
          <Select value={action} onChange={(event) => setAction(event.target.value)} className="h-8 w-full text-xs">
            <option value="">All actions</option>
            {ACTIONS.map((item) => <option key={item} value={item}>{item.toLowerCase().replace(/_/g, ' ')}</option>)}
          </Select>
        </div>
        <div>
          <Label>Entity</Label>
          <Select value={entityType} onChange={(event) => setEntityType(event.target.value)} className="h-8 w-full text-xs">
            <option value="">All entities</option>
            {ENTITY_TYPES.map((item) => <option key={item} value={item}>{item.toLowerCase().replace(/_/g, ' ')}</option>)}
          </Select>
        </div>
        <div>
          <Label>Role</Label>
          <Select value={role} onChange={(event) => setRole(event.target.value)} className="h-8 w-full text-xs">
            <option value="">All roles</option>
            {['ADMIN', 'FACILITY_MANAGER', 'TECHNICIAN', 'REQUESTER'].map((item) => <option key={item} value={item}>{item.toLowerCase().replace(/_/g, ' ')}</option>)}
          </Select>
        </div>
        <div>
          <Label>From</Label>
          <Input type="datetime-local" value={from} onChange={(event) => setFrom(event.target.value ? new Date(event.target.value).toISOString() : '')} className="h-8 w-full text-xs" />
        </div>
        <div>
          <Label>To</Label>
          <Input type="datetime-local" value={to} onChange={(event) => setTo(event.target.value ? new Date(event.target.value).toISOString() : '')} className="h-8 w-full text-xs" />
        </div>
        <div>
          <Label>User</Label>
          <Input value={actorSearch} onChange={(event) => setActorSearch(event.target.value)} placeholder="Search user…" className="h-8 w-full text-xs" />
        </div>
      </div>
      <DataTable
        columns={columns}
        rows={visibleRows}
        rowKey={(row) => row.id}
        loading={loading}
        error={error}
        emptyTitle="No activity yet"
        emptyDescription="Actions recorded by the API will appear here."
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
