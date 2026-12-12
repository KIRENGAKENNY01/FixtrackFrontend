'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PlusIcon } from 'lucide-react';
import type { Building } from '@/lib/api/types';
import { Table, TableHeader, TableRow, TableCell, TableBody } from '@/components/shared/ui/table';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/app/modal';
import { Field } from '@/components/app/modal';
import { Skeleton } from '@/components/app/skeletons';
import { buildingsApi } from '@/lib/api/services';
import { formatDate } from '@/lib/fixtrack/format';

interface BuildingDetails extends Building {
  stats?: {
    users: number;
    technicians: number;
    managers: number;
    maintenanceRequests: number;
    openMaintenanceRequests: number;
    workOrders: number;
    activeWorkOrders: number;
  };
}

export default function AdminBuildingsPage() {
  const [allBuildings, setAllBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<BuildingDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBuildings = async () => {
      try {
        const response = await buildingsApi.getAll();
        setAllBuildings(response.data ?? []);
      } catch (apiError) {
        setError((apiError as { message?: string })?.message ?? 'Could not load buildings.');
        setAllBuildings([]);
      } finally {
        setLoading(false);
      }
    };
    void fetchBuildings();
  }, []);

  const openBuilding = async (id: string) => {
    setSelected({ id } as BuildingDetails);
    setDetailsLoading(true);
    setDetailsError(null);
    try {
      const response = await buildingsApi.getById(id);
      setSelected(response.data as BuildingDetails);
    } catch (apiError) {
      setDetailsError((apiError as { message?: string })?.message ?? 'Could not load the building.');
    } finally {
      setDetailsLoading(false);
    }
  };

  if (loading) return <div className="flex h-96 items-center justify-center">Loading buildings...</div>;

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Buildings Management</h2>
        <Link
          href="/admin/buildings/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary-500 px-3 py-2 text-xs font-semibold text-brandInk transition-colors hover:bg-primary-400"
        >
          <PlusIcon className="h-3.5 w-3.5" />
          Add new building
        </Link>
      </div>

      {error ? (
        <p className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p>
      ) : null}

      <Table>
        <TableHeader>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Address</TableCell>
            <TableCell>Code</TableCell>
            <TableCell>Manager</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {allBuildings.map((building) => (
            <TableRow key={building.id}>
              <TableCell>{building.name}</TableCell>
              <TableCell>{building.address ?? '—'}</TableCell>
              <TableCell>{building.code || 'N/A'}</TableCell>
              <TableCell>
                {building.manager ? `${building.manager.firstName} ${building.manager.lastName}` : 'Unassigned'}
              </TableCell>
              <TableCell>
                <Button size="sm" className="text-[10px] px-2 py-1" onClick={() => void openBuilding(building.id)}>
                  View
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {allBuildings.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5}>No buildings yet.</TableCell>
            </TableRow>
          ) : null}
        </TableBody>
      </Table>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || 'Building details'}
        description="Complete details of this building."
      >
        {detailsLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : detailsError ? (
          <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{detailsError}</p>
        ) : selected ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Name">{selected.name}</Field>
              <Field label="Code">{selected.code}</Field>
              <Field label="Address">{selected.address ?? '—'}</Field>
              <Field label="Facility manager">
                {selected.manager
                  ? `${selected.manager.firstName} ${selected.manager.lastName} (${selected.manager.email})`
                  : 'Unassigned'}
              </Field>
              <Field label="Created">{formatDate(selected.createdAt ?? null)}</Field>
              <Field label="Last updated">{formatDate(selected.updatedAt ?? null)}</Field>
            </div>

            {selected.stats ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  ['Users', selected.stats.users],
                  ['Technicians', selected.stats.technicians],
                  ['Managers', selected.stats.managers],
                  ['Requests', selected.stats.maintenanceRequests],
                  ['Open requests', selected.stats.openMaintenanceRequests],
                  ['Work orders', selected.stats.workOrders],
                  ['Active work orders', selected.stats.activeWorkOrders],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg border border-border bg-surface-inset px-3 py-2">
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
                    <p className="mt-1 text-lg font-semibold text-foreground">{value}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
