'use client';

import Link from 'next/link';
import { PageHeader } from '@/components/ui/page-header';
import { LogoutCard, ProfilePhotoCard } from '@/components/app/profile-settings';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/field';
import { NotificationPreferencesPanel } from '@/components/app/notification-preferences-panel';
import { getStoredUser } from '@/lib/api/auth';
import { roleLabels } from '@/lib/fixtrack/format';

export default function TechnicianSettingsPage() {
  const user = getStoredUser();

  return (
    <div className="space-y-6">
      <PageHeader title="My settings" description="Your profile and notification preferences." />

      <Card>
        <CardHeader>
          <CardTitle>Technician profile</CardTitle>
          <CardDescription>Details from your account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label>Name</Label>
            <Input value={user ? `${user.firstName} ${user.lastName}` : '—'} readOnly />
          </div>
          <div>
            <Label>Email</Label>
            <Input value={user?.email ?? '—'} readOnly />
          </div>
          <div>
            <Label>Role</Label>
            <Input value={user ? roleLabels[user.role] : '—'} readOnly />
          </div>
        </CardContent>
      </Card>

      <ProfilePhotoCard />

      <Card>
        <CardHeader>
          <CardTitle>Notification preferences</CardTitle>
          <CardDescription>Delivery for work order assignments and updates</CardDescription>
        </CardHeader>
        <CardContent>
          <NotificationPreferencesPanel />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Support links</CardTitle>
          <CardDescription>Quick links to related screens</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/technician/work-orders"
            className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            View my work orders
          </Link>
          <Link
            href="/technician/notifications"
            className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            View notifications
          </Link>
        </CardContent>
      </Card>

      <LogoutCard />
    </div>
  );
}
