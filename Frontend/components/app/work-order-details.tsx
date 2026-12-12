import { Field } from '@/components/app/modal';
import { PriorityBadge, WorkOrderStatusBadge } from '@/components/app/badges';
import { formatDateTime } from '@/lib/fixtrack/format';
import type { WorkOrder } from '@/lib/api/types';

export function WorkOrderDetails({ order }: { order: WorkOrder }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <PriorityBadge priority={order.priority} />
        <WorkOrderStatusBadge status={order.status} />
        {order.isOverdue ? (
          <span className="inline-flex h-6 items-center rounded-full bg-danger/10 px-2.5 text-[11px] font-medium text-danger">
            overdue
          </span>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Work order">{order.title}</Field>
        <Field label="Maintenance request">{order.maintenanceRequest?.title ?? '—'}</Field>
        <Field label="Building">{order.building?.name ?? '—'}</Field>
        <Field label="Technician">
          {order.technician ? `${order.technician.firstName} ${order.technician.lastName}` : 'Unassigned'}
        </Field>
        <Field label="Assigned by">{`${order.assignedBy?.firstName ?? ''} ${order.assignedBy?.lastName ?? ''}`.trim() || '—'}</Field>
        <Field label="Scheduled start">{formatDateTime(order.scheduledStartDate)}</Field>
        <Field label="Deadline">{formatDateTime(order.deadline)}</Field>
        <Field label="Accepted at">{formatDateTime(order.acceptedAt)}</Field>
        <Field label="Started at">{formatDateTime(order.startedAt)}</Field>
        <Field label="Completed at">{formatDateTime(order.completedAt)}</Field>
      </div>

      <Field label="Description">
        <p className="whitespace-pre-wrap leading-6 text-muted-foreground">{order.description || '—'}</p>
      </Field>
      <Field label="Instructions">
        <p className="whitespace-pre-wrap leading-6 text-muted-foreground">{order.instructions || '—'}</p>
      </Field>
      <Field label="Completion notes">
        <p className="whitespace-pre-wrap leading-6 text-muted-foreground">{order.completionNotes || '—'}</p>
      </Field>
      <Field label="Hold reason">
        <p className="whitespace-pre-wrap leading-6 text-muted-foreground">{order.holdReason || '—'}</p>
      </Field>
      {order.heldBy ? (
        <Field label="On hold since">
          {formatDateTime(order.heldAt)} · {order.heldBy.firstName} {order.heldBy.lastName}
        </Field>
      ) : null}
      <Field label="Review notes">
        <p className="whitespace-pre-wrap leading-6 text-muted-foreground">{order.reviewNotes || '—'}</p>
      </Field>
      {order.cancellationReason ? (
        <Field label="Cancellation reason">
          <p className="whitespace-pre-wrap leading-6 text-muted-foreground">{order.cancellationReason}</p>
        </Field>
      ) : null}
    </div>
  );
}
