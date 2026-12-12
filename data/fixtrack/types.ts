/**
 * FixTrack domain types.
 *
 * These mirror the NestJS API's enums and response DTOs (Backend/src), so the
 * screens can be pointed at the real endpoints without changing their shapes.
 */

export type UserRole =
  | 'ADMIN'
  | 'FACILITY_MANAGER'
  | 'TECHNICIAN'
  | 'REQUESTER';

export type UserStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'SUSPENDED'
  | 'PENDING_VERIFICATION';

export type MaintenanceCategory =
  | 'ELECTRICAL'
  | 'PLUMBING'
  | 'HVAC'
  | 'STRUCTURAL'
  | 'FURNITURE'
  | 'CLEANING'
  | 'IT_EQUIPMENT'
  | 'OTHER';

export type MaintenancePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type MaintenanceStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'RESOLVED'
  | 'CLOSED';

export type WorkOrderStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'CANCELLED';

export type NotificationType =
  | 'WORK_ORDER_ASSIGNED'
  | 'WORK_ORDER_REASSIGNED'
  | 'WORK_ORDER_CANCELLED'
  | 'WORK_ORDER_DETAILS_UPDATED'
  | 'WORK_ORDER_ACCEPTED'
  | 'WORK_ORDER_STARTED'
  | 'WORK_ORDER_ON_HOLD'
  | 'WORK_ORDER_COMPLETED'
  | 'WORK_ORDER_DEADLINE_APPROACHING'
  | 'WORK_ORDER_OVERDUE'
  | 'MAINTENANCE_REQUEST_RECEIVED'
  | 'MAINTENANCE_REQUEST_APPROVED'
  | 'MAINTENANCE_REQUEST_REJECTED'
  | 'MAINTENANCE_REQUEST_ASSIGNED'
  | 'MAINTENANCE_REQUEST_RESOLVED'
  | 'MAINTENANCE_REQUEST_CLOSED'
  | 'MAINTENANCE_REQUEST_INFO_REQUIRED';

export type ActivityAction =
  | 'USER_CREATED'
  | 'USER_UPDATED'
  | 'USER_DEACTIVATED'
  | 'USER_ROLE_CHANGED'
  | 'BUILDING_CREATED'
  | 'BUILDING_MANAGER_ASSIGNED'
  | 'MAINTENANCE_REQUEST_CREATED'
  | 'MAINTENANCE_REQUEST_UPDATED'
  | 'MAINTENANCE_REQUEST_ASSIGNED'
  | 'MAINTENANCE_REQUEST_STATUS_CHANGED'
  | 'MAINTENANCE_REQUEST_RESOLVED'
  | 'MAINTENANCE_REQUEST_CLOSED'
  | 'WORK_ORDER_CREATED'
  | 'WORK_ORDER_UPDATED'
  | 'WORK_ORDER_TECHNICIAN_ASSIGNED'
  | 'WORK_ORDER_TECHNICIAN_REASSIGNED'
  | 'WORK_ORDER_ACCEPTED'
  | 'WORK_ORDER_STARTED'
  | 'WORK_ORDER_ON_HOLD'
  | 'WORK_ORDER_COMPLETED'
  | 'WORK_ORDER_CANCELLED'
  | 'AUTH_LOGIN_SUCCEEDED';

export type ActivityEntityType =
  | 'USER'
  | 'BUILDING'
  | 'MAINTENANCE_REQUEST'
  | 'WORK_ORDER';

export interface AppUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  role: UserRole;
  status: UserStatus;
  buildingId: string | null;
  lastLoginAt: string | null;
  /** Set on a user that uploaded a profile photo; the sample users leave it null. */
  profileImage?: string | null;
}

export interface Building {
  id: string;
  name: string;
  code: string;
  address: string;
  managerId: string | null;
  floors: number;
  units: number;
  createdAt: string;
  issues: WorkOrder[];
}

export interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  category: MaintenanceCategory;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  buildingId: string;
  createdById: string;
  assignedTechnicianId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RequestComment {
  id: string;
  requestId: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface WorkOrder {
  id: string;
  maintenanceRequestId: string;
  buildingId: string;
  technicianId: string | null;
  assignedById: string;
  title: string;
  description: string;
  instructions: string | null;
  priority: MaintenancePriority;
  status: WorkOrderStatus;
  scheduledStartDate: string | null;
  deadline: string | null;
  acceptedAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  completionNotes: string | null;
  holdReason: string | null;
  cancellationReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  recipientId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  actorId: string | null;
  actorName: string;
  actorRole: UserRole | null;
  action: ActivityAction;
  entityType: ActivityEntityType;
  entityId: string | null;
  buildingId: string | null;
  description: string;
  createdAt: string;
}

export interface TrendPoint {
  /** Short label, e.g. "Mar 04". */
  label: string;
  requests: number;
  completed: number;
}

export interface NotificationPreference {
  type: NotificationType;
  label: string;
  description: string;
  inApp: boolean;
  email: boolean;
}

/** The signed-in persona the prototype renders as. */
export interface Session {
  user: AppUser;
  buildingIds: string[];
}
