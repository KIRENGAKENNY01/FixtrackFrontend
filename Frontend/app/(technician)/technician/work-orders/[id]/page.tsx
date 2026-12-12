'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeftIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { WorkOrderDetails } from '@/components/app/work-order-details';
import { SubmissionHistory, TechnicianWorkOrderActions } from '@/components/app/work-order-workflow';
import { FormSkeleton } from '@/components/app/skeletons';
import { workOrdersApi } from '@/lib/api/services';
import type { WorkOrder } from '@/lib/api/types';
import { formatDateTime } from '@/lib/fixtrack/format';

export default function WorkOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [order, setOrder] = useState<WorkOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    workOrdersApi
      .getById(id)
      .then((response) => {
        if (!cancelled) setOrder(response.data);
      })
      .catch((apiError) => {
        if (!cancelled) {
          setError((apiError as { message?: string })?.message ?? 'Could not load the work order.');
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

  if (error || !order) {
    return (
      <div className="space-y-4">
        <Link
          href="/technician/work-orders"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          Back to my work orders
        </Link>
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error ?? 'Work order not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/technician/work-orders"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        Back to my work orders
      </Link>

      <PageHeader title={order.title} description={`Created ${formatDateTime(order.createdAt)}`} />

      <div className="rounded-xl border border-border bg-surface p-5">
        <WorkOrderDetails order={order} />
      </div>

      <TechnicianWorkOrderActions order={order} onChanged={setOrder} />

      <SubmissionHistory order={order} />
    </div>
  );
}
