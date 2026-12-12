import Link from 'next/link';
import { PageHeader } from '@/components/ui/page-header';
import { NotificationPreferencesPanel } from '@/components/app/notification-preferences-panel';

export default function TechnicianNotificationPreferencesPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Notification preferences"
        description="Choose which work order alerts you receive."
        actions={
          <Link
            href="/technician/settings"
            className="inline-flex h-9 items-center rounded-lg border border-border bg-surface-inset px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            Back
          </Link>
        }
      />

      <div className="rounded-xl border border-border bg-surface p-5">
        <NotificationPreferencesPanel />
      </div>
    </div>
  );
}
