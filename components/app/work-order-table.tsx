'use client';

import Link from 'next/link';
import { ArrowUpRightIcon } from 'lucide-react';
import type { WorkOrder } from '@/data/fixtrack/types';
import { buildings, users } from '@/data/fixtrack/sample';
import {
  daysUntil,
  formatDate,
  fullName,
  isOverdue,
  priorityLabels,
  priorityStyles,
  shortId,
  workOrderStatusLabels,
  workOrderStatusStyles,
} from '@/lib/fixtrack/format';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/page-header';
import { cn } from '@/lib/utils';

export function WorkOrderTable({
  orders,
  compact = false,
}: {
  orders: WorkOrder[];
  compact?: boolean;
}) {
  if (orders.length === 0) {
    return (
      <EmptyState
        title="No work orders match"
        description="Adjust the filters or create a work order from an open maintenance request."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr className="border-y border-border bg-surface-inset/60">
            {['Work order', 'Building', 'Technician', 'Priority', 'Deadline', 'Status'].map(
              (heading) => (
                <th
                  key={heading}
                  className={cn(
                    'px-4 py-2.5 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground',
                    heading === 'Status' && 'text-right',
                  )}
                >
                  {heading}
                </th>
              ),
            )}
            <th className="w-10 px-2" />
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const building = buildings.find((item) => item.id === order.buildingId);
            const technician = users.find((item) => item.id === order.technicianId);
            const overdue = isOverdue(order);
            const due = daysUntil(order.deadline);

            return (
              <tr
                key={order.id}
                className="group border-b border-border/70 transition-colors last:border-0 hover:bg-muted/60"
              >
                <td className="px-4 py-3">
                  <Link href={`/work-orders/${order.id}`} className="block">
                    <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      {shortId(order.id)}
                    </span>
                    <span className="mt-0.5 block max-w-[280px] truncate font-medium text-foreground group-hover:text-primary-700 dark:group-hover:text-primary-400">
                      {order.title}
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-muted-foreground">
                    {building?.name ?? '—'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {technician ? (
                    <span className="text-xs text-foreground">{fullName(technician)}</span>
                  ) : (
                    <span className="text-xs text-warning">Unassigned</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Badge className={priorityStyles[order.priority]}>
                    {priorityLabels[order.priority]}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <span className="block text-xs text-foreground">
                    {formatDate(order.deadline)}
                  </span>
                  {!compact && order.deadline ? (
                    <span
                      className={cn(
                        'text-[11px]',
                        overdue
                          ? 'text-danger'
                          : due !== null && due <= 2
                            ? 'text-warning'
                            : 'text-muted-foreground',
                      )}
                    >
                      {overdue
                        ? 'Overdue'
                        : due !== null && due >= 0
                          ? `Due in ${due} day${due === 1 ? '' : 's'}`
                          : 'Past deadline'}
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-right">
                  <Badge className={workOrderStatusStyles[order.status]}>
                    {workOrderStatusLabels[order.status]}
                  </Badge>
                </td>
                <td className="px-2 py-3 text-right">
                  <Link
                    href={`/work-orders/${order.id}`}
                    aria-label={`Open ${shortId(order.id)}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-elevated hover:text-foreground"
                  >
                    <ArrowUpRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
