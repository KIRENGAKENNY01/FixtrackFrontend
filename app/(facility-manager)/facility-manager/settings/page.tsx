'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/ui/page-header';
import { LogoutCard, ProfilePhotoCard } from '@/components/app/profile-settings';
import { NotificationPreferencesPanel } from '@/components/app/notification-preferences-panel';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/app/skeletons';
import { buildingsApi } from '@/lib/api/services';
import type { Building } from '@/lib/api/types';

export default function FacilityManagerSettingsPage() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    buildingsApi
      .getAll()
      .then((response) => {
        if (!cancelled) setBuildings(response.data ?? []);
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

  return (
    <div className="space-y-6">
      <PageHeader title="Facility manager settings" description="Your buildings and notification preferences." />

      <ProfilePhotoCard />

      {error ? (
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>My buildings</CardTitle>
          <CardDescription>Buildings assigned to you by an administrator</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <>
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </>
          ) : buildings.length === 0 ? (
            <p className="text-sm text-muted-foreground">No building is assigned to you yet.</p>
          ) : (
            <ul className="space-y-2">
              {buildings.map((building) => (
                <li
                  key={building.id}
                  className="flex items-center justify-between gap-3 rounded-lg bg-surface-inset px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-foreground">{building.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {building.code}
                      {building.address ? ` · ${building.address}` : ''}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notification preferences</CardTitle>
          <CardDescription>Configure notification delivery for requests and work orders</CardDescription>
        </CardHeader>
        <CardContent>
          <NotificationPreferencesPanel />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Building preferences</CardTitle>
          <CardDescription>Settings for managing assigned buildings</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/facility-manager/buildings"
            className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            Manage buildings
          </Link>
          <Link
            href="/facility-manager/work-orders"
            className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            View work orders
          </Link>
        </CardContent>
      </Card>
      <LogoutCard />
    </div>
  );
}
