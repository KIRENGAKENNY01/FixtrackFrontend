import type {
  AppUser,
  MaintenanceCategory,
  MaintenancePriority,
  MaintenanceStatus,
  UserRole,
  WorkOrder,
  WorkOrderStatus,
} from '@/data/fixtrack/types';

export const categoryLabels: Record<MaintenanceCategory, string> = {
  ELECTRICAL: 'Electrical',
  PLUMBING: 'Plumbing',
  HVAC: 'HVAC',
  STRUCTURAL: 'Structural',
  FURNITURE: 'Furniture',
  CLEANING: 'Cleaning',
  IT_EQUIPMENT: 'IT equipment',
  OTHER: 'Other',
};

export const priorityLabels: Record<MaintenancePriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
};

export const requestStatusLabels: Record<MaintenanceStatus, string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In progress',
  ON_HOLD: 'On hold',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
};

export const workOrderStatusLabels: Record<WorkOrderStatus, string> = {
  PENDING: 'Pending',
  ASSIGNED: 'Assigned',
  ACCEPTED: 'Accepted',
  IN_PROGRESS: 'In progress',
  ON_HOLD: 'On hold',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const roleLabels: Record<UserRole, string> = {
  ADMIN: 'Administrator',
  FACILITY_MANAGER: 'Facility manager',
  TECHNICIAN: 'Technician',
  REQUESTER: 'Requester',
};

/**
 * Badge styling is centralised so status colour never drifts between screens.
 * Everything resolves through semantic tokens plus a restrained hue per state.
 */
export const priorityStyles: Record<MaintenancePriority, string> = {
  LOW: 'border-border bg-surface-inset text-muted-foreground',
  MEDIUM: 'border-info/30 bg-info/10 text-info',
  HIGH: 'border-warning/30 bg-warning/10 text-warning',
  CRITICAL: 'border-danger/30 bg-danger/10 text-danger',
};

export const requestStatusStyles: Record<MaintenanceStatus, string> = {
  OPEN: 'border-warning/30 bg-warning/10 text-warning',
  IN_PROGRESS: 'border-primary-500/40 bg-primary-500/10 text-primary-700 dark:text-primary-400',
  ON_HOLD: 'border-border bg-surface-inset text-muted-foreground',
  RESOLVED: 'border-success/30 bg-success/10 text-success',
  CLOSED: 'border-border bg-surface-inset text-muted-foreground',
};

export const workOrderStatusStyles: Record<WorkOrderStatus, string> = {
  PENDING: 'border-warning/30 bg-warning/10 text-warning',
  ASSIGNED: 'border-info/30 bg-info/10 text-info',
  ACCEPTED: 'border-info/30 bg-info/10 text-info',
  IN_PROGRESS: 'border-primary-500/40 bg-primary-500/10 text-primary-700 dark:text-primary-400',
  ON_HOLD: 'border-border bg-surface-inset text-muted-foreground',
  COMPLETED: 'border-success/30 bg-success/10 text-success',
  CANCELLED: 'border-danger/30 bg-danger/10 text-danger',
};

export function fullName(user: Pick<AppUser, 'firstName' | 'lastName'>) {
  return `${user.firstName} ${user.lastName}`;
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function shortId(id: string) {
  return id.replace(/^wo-/, 'WO-').replace(/^mr-/, 'REQ-').toUpperCase();
}

export function formatDate(value: string | null) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(value: string | null) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function timeAgo(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(value);
}

export function isOverdue(order: WorkOrder) {
  if (!order.deadline) return false;
  if (order.status === 'COMPLETED' || order.status === 'CANCELLED') return false;
  return new Date(order.deadline).getTime() < Date.now();
}

export function daysUntil(value: string | null) {
  if (!value) return null;
  return Math.ceil(
    (new Date(value).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );
}
