'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/app/data-table';
import { buildingsApi } from '@/lib/api/services';
import type { Building } from '@/lib/api/types';

export default function FacilityManagerBuildingsPage() {
  const [rows, setRows] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    buildingsApi
      .getAll()
      .then((response) => {
        if (!cancelled) setRows(response.data ?? []);
      })
      .catch((apiError) => {
        if (!cancelled) {
          setError((apiError as { message?: string })?.message ?? 'Could not load your buildings.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const columns: Column<Building>[] = [
    { key: 'name', header: 'Name', render: (row) => <span className="font-medium">{row.name}</span> },
    { key: 'code', header: 'Code', render: (row) => <span className="text-muted-foreground">{row.code}</span> },
    { key: 'address', header: 'Address', render: (row) => <span className="text-muted-foreground">{row.address ?? '—'}</span> },
    {
      key: 'manager',
      header: 'Manager',
      render: (row) =>
        row.manager ? `${row.manager.firstName} ${row.manager.lastName}` : <span className="text-muted-foreground">Unassigned</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Buildings" description="The buildings you are responsible for." />
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        loading={loading}
        error={error}
        emptyTitle="No buildings assigned"
        emptyDescription="An administrator assigns buildings to a facility manager."
        total={rows.length}
        limit={rows.length || 10}
        skeletonRows={4}
      />
    </div>
  );
}
