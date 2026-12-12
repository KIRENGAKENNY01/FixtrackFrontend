'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/ui/page-header';
import { LogoutCard, ProfilePhotoCard } from '@/components/app/profile-settings';
import { NotificationPreferencesPanel } from '@/components/app/notification-preferences-panel';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/field';
import { Label } from '@/components/ui/field';
import { Skeleton } from '@/components/app/skeletons';
import { buildingsApi, usersApi } from '@/lib/api/services';
import { getStoredUser } from '@/lib/api/auth';
import { roleLabels } from '@/lib/fixtrack/format';

export default function AdminSettingsPage() {
  const user = getStoredUser();
  const [totalUsers, setTotalUsers] = useState<number | null>(null);
  const [totalBuildings, setTotalBuildings] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [usersRes, buildingsRes] = await Promise.all([
          usersApi.getAll({ limit: 1 }),
          buildingsApi.getAll(),
        ]);
        if (cancelled) return;
        setTotalUsers(usersRes.data.meta?.total ?? 0);
        setTotalBuildings(buildingsRes.data?.length ?? 0);
      } catch (apiError) {
        if (cancelled) return;
        setError((apiError as { message?: string })?.message ?? 'Could not load the system figures.');
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="System settings" description="Platform configuration and your own preferences." />

      <ProfilePhotoCard />

      {error ? (
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>System overview</CardTitle>
          <CardDescription>Live counts from the API</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Platform name</Label>
              <Input value="FixTrack" readOnly />
            </div>
            <div>
              <Label>Total users</Label>
              {totalUsers === null ? <Skeleton className="h-10 w-full" /> : <Input value={String(totalUsers)} readOnly />}
            </div>
            <div>
              <Label>Total buildings</Label>
              {totalBuildings === null ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Input value={String(totalBuildings)} readOnly />
              )}
            </div>
            <div>
              <Label>Your role</Label>
              <Input value={user ? roleLabels[user.role] : '—'} readOnly />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your notification preferences</CardTitle>
          <CardDescription>Which alerts arrive in the app and by email</CardDescription>
        </CardHeader>
        <CardContent>
          <NotificationPreferencesPanel />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Administration</CardTitle>
          <CardDescription>Management screens</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link
            href="/admin/users"
            className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            Manage users
          </Link>
          <Link
            href="/admin/buildings"
            className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            Manage buildings
          </Link>
          <Link
            href="/admin/activity-logs"
            className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            View activity log
          </Link>
        </CardContent>
      </Card>
      <LogoutCard />
    </div>
  );
}
