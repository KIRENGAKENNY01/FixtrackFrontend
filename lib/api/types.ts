/**
 * Response shapes returned by the NestJS API.
 * Mirrors Backend/src/**\/dto/*-response.dto.ts. Do not invent fields here.
 */

export type UserRole =
  | 'ADMIN'
  | 'FACILITY_MANAGER'
  | 'TECHNICIAN'
  | 'REQUESTER';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION';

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

export type MaintenanceStatus = 'OPEN' | 'IN_PROGRESS' | 'ON_HOLD' | 'RESOLVED' | 'CLOSED';

export type WorkOrderStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'WAITING_FOR_REVIEW'
  | 'COMPLETED'
  | 'CANCELLED';

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PublicUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  role: UserRole;
  status: UserStatus;
  buildingId: string | null;
  profileImage: string | null;
  emailVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResult {
  accessToken?: string;
  refreshToken?: string;
  tokenType?: string;
  accessTokenExpiresIn?: number;
  user: PublicUser;
}

export interface UserSummary {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
}

export interface BuildingSummary {
  id: string;
  name: string;
  code: string;
}

export interface Building extends BuildingSummary {
  address: string;
  managerId: string | null;
  manager?: UserSummary | null;
  createdAt: string;
  updatedAt?: string;
}

export interface MaintenanceImage {
  id: string;
  imageUrl: string;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  createdAt: string;
}

export interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  category: MaintenanceCategory;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  createdById: string;
  buildingId: string;
  assignedTechnicianId: string | null;
  createdBy: UserSummary;
  assignedTechnician: UserSummary | null;
  building: BuildingSummary;
  images: MaintenanceImage[];
  workOrders?: Array<{ id: string; title: string; status: WorkOrderStatus }>;
  submissions: WorkOrderSubmission[];
  createdAt: string;
  updatedAt: string;
}

export type WorkOrderReviewDecision = 'APPROVED' | 'CHANGES_REQUESTED';

export interface WorkOrderSubmissionImage {
  id: string;
  imageUrl: string;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  createdAt: string;
}

export interface WorkOrderReview {
  id: string;
  decision: WorkOrderReviewDecision;
  notes: string;
  reviewerId: string;
  reviewer: UserSummary;
  createdAt: string;
}

/** One completion submission, kept as history across review rounds. */
export interface WorkOrderSubmission {
  id: string;
  workOrderId: string;
  authorId: string;
  title: string;
  description: string;
  createdAt: string;
  author: UserSummary;
  images: WorkOrderSubmissionImage[];
  reviews: WorkOrderReview[];
}

export interface RequestComment {
  id: string;
  requestId: string;
  authorId: string;
  body: string;
  author: UserSummary;
  createdAt: string;
}

export interface WorkOrderRequestSummary {
  id: string;
  title: string;
  status: MaintenanceStatus;
  category: MaintenanceCategory;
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
  submissions?: WorkOrderSubmission[];
  acceptedAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  completionNotes: string | null;
  holdReason: string | null;
  heldById: string | null;
  heldAt: string | null;
  resumeStatus: WorkOrderStatus | null;
  reviewNotes: string | null;
  reviewedAt: string | null;
  cancellationReason: string | null;
  isOverdue: boolean;
  technician: UserSummary | null;
  assignedBy: UserSummary;
  heldBy: UserSummary | null;
  building: BuildingSummary;
  maintenanceRequest: WorkOrderRequestSummary;
  images: MaintenanceImage[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkOrderHoldRequest {
  id: string;
  workOrderId: string;
  requestedById: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  notes: string | null;
  decidedById: string | null;
  decidedAt: string | null;
  createdAt: string;
  updatedAt: string;
  requestedBy?: UserSummary;
  decidedBy?: UserSummary | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PageMeta;
}

export interface ActivityLogActor {
  id: string | null;
  email: string | null;
  name: string | null;
  role: UserRole | null;
}

export interface ActivityLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  buildingId: string | null;
  description: string;
  actor: ActivityLogActor;
  previousValues: Record<string, unknown> | null;
  newValues: Record<string, unknown> | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export type NotificationType =
  | 'WORK_ORDER_ASSIGNED'
  | 'WORK_ORDER_REASSIGNED'
  | 'WORK_ORDER_CANCELLED'
  | 'WORK_ORDER_DETAILS_UPDATED'
  | 'WORK_ORDER_ACCEPTED'
  | 'WORK_ORDER_STARTED'
  | 'WORK_ORDER_ON_HOLD'
  | 'WORK_ORDER_RESUMED'
  | 'WORK_ORDER_SUBMITTED'
  | 'WORK_ORDER_CHANGES_REQUESTED'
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

export type NotificationChannel = 'IN_APP' | 'EMAIL' | 'SMS' | 'PUSH';

export type NotificationDeliveryStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'SENT'
  | 'FAILED'
  | 'SKIPPED';

export interface NotificationDelivery {
  channel: NotificationChannel;
  status: NotificationDeliveryStatus;
  attempts: number;
  sentAt: string | null;
}

export interface NotificationItem {
  id: string;
  type: NotificationType;
  channels: NotificationChannel[];
  title: string;
  message: string;
  isRead: boolean;
  readAt: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  deliveries: NotificationDelivery[];
}

export interface NotificationPageMeta extends PageMeta {
  unreadCount: number;
}

export interface NotificationPage {
  data: NotificationItem[];
  meta: NotificationPageMeta;
}

export interface NotificationPreference {
  type: NotificationType;
  inApp: boolean;
  email: boolean;
}

export interface MaintenanceRequestSummary {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  closed: number;
  resolved: number;
  byStatus: Record<MaintenanceStatus, number>;
}

export interface WorkOrderSummary {
  total: number;
  pending: number;
  assigned: number;
  inProgress: number;
  onHold: number;
  completed: number;
  cancelled: number;
  overdue: number;
  averageResolutionSeconds: number | null;
  averageResolutionHours: number | null;
  resolutionSampleSize: number;
}

export interface AnalyticsScope {
  role: UserRole;
  audience: string;
  buildingIds: string[] | null;
}

export interface AnalyticsPeriod {
  preset: string;
  from: string;
  to: string;
  timeZone: string;
}

export interface AnalyticsOverview {
  scope: AnalyticsScope;
  period: AnalyticsPeriod;
  maintenanceRequests: MaintenanceRequestSummary | null;
  workOrders: WorkOrderSummary | null;
}

export interface WorkOrderBreakdown extends WorkOrderSummary {
  byPriority: Record<MaintenancePriority, number>;
  byStatus: Record<WorkOrderStatus, number>;
}

export interface MaintenanceRequestAnalytics {
  scope: AnalyticsScope;
  period: AnalyticsPeriod;
  data: MaintenanceRequestSummary;
}

export interface WorkOrderAnalytics {
  scope: AnalyticsScope;
  period: AnalyticsPeriod;
  data: WorkOrderBreakdown;
}

export interface TrendAnalytics {
  scope?: AnalyticsScope;
  period?: AnalyticsPeriod;
  interval: 'hour' | 'day' | 'week' | 'month';
  requests: TrendPoint[] | null;
  workOrders: TrendPoint[] | null;
}

export interface CategoryBreakdown {
  category: MaintenanceCategory;
  count: number;
  percentage: number;
}

export interface PriorityBreakdown {
  priority: MaintenancePriority;
  count: number;
  percentage: number;
}

export interface TechnicianPerformance {
  technicianId: string;
  firstName: string;
  lastName: string;
  email: string;
  buildingId: string | null;
  assignedWorkOrders: number;
  completedWorkOrders: number;
  pendingWorkOrders: number;
  inProgressWorkOrders: number;
  onHoldWorkOrders: number;
  cancelledWorkOrders: number;
  overdueWorkOrders: number;
  averageResolutionSeconds: number | null;
  averageResolutionHours: number | null;
  resolutionSampleSize: number;
  completionRate: number;
}

export interface TechnicianAnalytics {
  scope: AnalyticsScope;
  period: AnalyticsPeriod;
  data: TechnicianPerformance[];
  meta: PageMeta;
}

export interface TrendPoint {
  bucket: string;
  created: number;
  completed?: number;
}


export interface TechnicianWorkload {
  technicianId: string;
  firstName: string;
  lastName: string;
  email: string;
  buildingId: string | null;
  activeWorkOrders: number;
  overdueWorkOrders: number;
}
