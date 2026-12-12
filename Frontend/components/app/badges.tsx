import { cn } from '@/lib/utils';
import type { MaintenancePriority, MaintenanceStatus, WorkOrderStatus } from '@/lib/api/types';

const priorityConfig: Record<
  MaintenancePriority,
  { label: string; dot: string; wrap: string }
> = {
  LOW: {
    label: 'low',
    dot: 'bg-emerald-500',
    wrap: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  MEDIUM: {
    label: 'medium',
    dot: 'bg-blue-500',
    wrap: 'bg-blue-500/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  },
  HIGH: {
    label: 'high',
    dot: 'bg-orange-500',
    wrap: 'bg-orange-500/10 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  },
  CRITICAL: {
    label: 'critical',
    dot: 'bg-red-500',
    wrap: 'bg-red-500/10 text-red-700 dark:bg-red-500/15 dark:text-red-300',
  },
};

export function PriorityBadge({ priority }: { priority: MaintenancePriority }) {
  const config = priorityConfig[priority] ?? priorityConfig.MEDIUM;
  return (
    <span
      className={cn(
        'inline-flex h-6 min-w-[84px] items-center justify-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium capitalize',
        config.wrap,
      )}
    >
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', config.dot)} aria-hidden />
      {config.label}
    </span>
  );
}

const requestStatusConfig: Record<MaintenanceStatus, string> = {
  OPEN: 'bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  IN_PROGRESS: 'bg-primary-500/15 text-primary-700 dark:text-primary-400',
  ON_HOLD: 'bg-slate-500/10 text-slate-600 dark:bg-slate-400/15 dark:text-slate-300',
  RESOLVED: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  CLOSED: 'bg-slate-500/10 text-slate-600 dark:bg-slate-400/15 dark:text-slate-300',
};

const workOrderStatusConfig: Record<WorkOrderStatus, string> = {
  PENDING: 'bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  ASSIGNED: 'bg-blue-500/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  IN_PROGRESS: 'bg-primary-500/15 text-primary-700 dark:text-primary-400',
  ON_HOLD: 'bg-slate-500/10 text-slate-600 dark:bg-slate-400/15 dark:text-slate-300',
  WAITING_FOR_REVIEW: 'bg-violet-500/10 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  COMPLETED: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  CANCELLED: 'bg-red-500/10 text-red-700 dark:bg-red-500/15 dark:text-red-300',
};

function humanise(value: string) {
  return value.toLowerCase().replace(/_/g, ' ');
}

export function RequestStatusBadge({ status }: { status: MaintenanceStatus }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-medium capitalize',
        requestStatusConfig[status] ?? requestStatusConfig.OPEN,
      )}
    >
      {humanise(status)}
    </span>
  );
}

export function WorkOrderStatusBadge({ status }: { status: WorkOrderStatus }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-medium capitalize',
        workOrderStatusConfig[status] ?? workOrderStatusConfig.PENDING,
      )}
    >
      {humanise(status)}
    </span>
  );
}

export const viewMoreButtonClass =
  'rounded-lg border border-border bg-surface-inset px-3 py-2 text-[11px] font-medium text-foreground transition-colors hover:bg-muted';

export function ViewMoreButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={viewMoreButtonClass}>
      View More
    </button>
  );
}
