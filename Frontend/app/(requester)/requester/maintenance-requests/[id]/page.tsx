'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeftIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { Field } from '@/components/app/modal';
import { PriorityBadge, RequestStatusBadge } from '@/components/app/badges';
import { FormSkeleton } from '@/components/app/skeletons';
import { maintenanceRequestsApi } from '@/lib/api/services';
import type { MaintenanceRequest } from '@/lib/api/types';
import { categoryLabels, formatDateTime } from '@/lib/fixtrack/format';

export default function MaintenanceRequestDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [request, setRequest] = useState<MaintenanceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    maintenanceRequestsApi
      .getById(id)
      .then((response) => {
        if (!cancelled) setRequest(response.data);
      })
      .catch((apiError) => {
        if (!cancelled) {
          setError((apiError as { message?: string })?.message ?? 'Could not load the request.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <FormSkeleton />;

  if (error || !request) {
    return (
      <div className="space-y-4">
        <Link
          href="/requester/maintenance-requests"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          Back to my requests
        </Link>
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error ?? 'Maintenance request not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/requester/maintenance-requests"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        Back to my requests
      </Link>

      <PageHeader title={request.title} description={`Submitted ${formatDateTime(request.createdAt)}`} />

      <div className="rounded-xl border border-border bg-surface p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <RequestStatusBadge status={request.status} />
          <PriorityBadge priority={request.priority} />
          <span className="inline-flex h-6 items-center rounded-full bg-surface-inset px-2.5 text-[11px] font-medium text-muted-foreground">
            {categoryLabels[request.category] ?? request.category}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Building">{request.building?.name ?? '—'}</Field>
          <Field label="Reported by">
            {request.createdBy ? `${request.createdBy.firstName} ${request.createdBy.lastName}` : '—'}
          </Field>
          <Field label="Technician">
            {request.assignedTechnician
              ? `${request.assignedTechnician.firstName} ${request.assignedTechnician.lastName}`
              : 'Not assigned yet'}
          </Field>
          <Field label="Last update">{formatDateTime(request.updatedAt)}</Field>
        </div>

        <div className="mt-4">
          <Field label="Description">
            <p className="whitespace-pre-wrap leading-6 text-muted-foreground">{request.description}</p>
          </Field>
        </div>

        <div className="mt-4">
          <Field label="Photos">
            {request.images?.length ? (
              <p className="text-muted-foreground">{request.images.length} attached</p>
            ) : (
              <p className="text-muted-foreground">No photos attached.</p>
            )}
          </Field>
        </div>
      </div>
    </div>
  );
}
