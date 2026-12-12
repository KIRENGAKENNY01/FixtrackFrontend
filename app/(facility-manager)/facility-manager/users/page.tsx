'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { PlusIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/app/data-table';
import { Select } from '@/components/ui/field';
import { usersApi } from '@/lib/api/services';
import type { PublicUser, UserRole, UserStatus } from '@/lib/api/types';
import { formatDate } from '@/lib/fixtrack/format';
import { cn } from '@/lib/utils';

const roles: UserRole[] = ['TECHNICIAN', 'REQUESTER'];

const statusConfig: Record<UserStatus, string> = {
  ACTIVE: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  INACTIVE: 'bg-slate-500/10 text-slate-600 dark:bg-slate-400/15 dark:text-slate-300',
  SUSPENDED: 'bg-red-500/10 text-red-700 dark:bg-red-500/15 dark:text-red-300',
  PENDING_VERIFICATION: 'bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
};

function roleLabel(value: string) {
  return value.toLowerCase().replace(/_/g, ' ');
}

export default function FacilityManagerUsersPage() {
  const [rows, setRows] = useState<PublicUser[]>([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(async (nextPage: number, nextRole: string, term: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await usersApi.getAll({
        page: nextPage,
        limit: 10,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        ...(nextRole ? { role: nextRole } : {}),
        ...(term ? { search: term } : {}),
      });
      const body = response.data as { data?: PublicUser[]; meta?: typeof meta };
      setRows(body.data ?? []);
      if (body.meta) setMeta(body.meta);
    } catch (apiError) {
      setError((apiError as { message?: string })?.message ?? 'Could not load users.');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load(page, role, search.trim());
    }, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [load, page, role, search]);

  const columns: Column<PublicUser>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (row) => (
        <div>
          <p className="font-medium">{row.firstName} {row.lastName}</p>
          <p className="text-[11px] text-muted-foreground">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => <span className="capitalize text-muted-foreground">{roleLabel(row.role)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <span
          className={cn(
            'inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-medium capitalize',
            statusConfig[row.status] ?? statusConfig.INACTIVE,
          )}
        >
          {roleLabel(row.status)}
        </span>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (row) => <span className="text-muted-foreground">{row.phoneNumber || '—'}</span>,
    },
    {
      key: 'created',
      header: 'Added',
      render: (row) => <span className="text-muted-foreground">{formatDate(row.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Building users"
        description="Technicians and requesters in your buildings."
      />

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        loading={loading}
        error={error}
        emptyTitle="No users yet"
        emptyDescription="Add a technician or wait for requesters to sign up."
        search={{
          value: search,
          onChange: (value) => {
            setSearch(value);
            setPage(1);
          },
          placeholder: 'Search name or email…',
        }}
        filters={
          <Select
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
            className="h-8 w-auto text-xs"
          >
            <option value="">All roles</option>
            {roles.map((item) => (
              <option key={item} value={item}>{roleLabel(item)}</option>
            ))}
          </Select>
        }
        actions={
          <Link
            href="/facility-manager/users/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary-500 px-3 py-2 text-[11px] font-semibold text-brandInk transition-colors hover:bg-primary-400"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            Add technician
          </Link>
        }
        page={meta.page}
        totalPages={meta.totalPages}
        total={meta.total}
        limit={meta.limit}
        onPageChange={(next) => setPage(next)}
      />
    </div>
  );
}
