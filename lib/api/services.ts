import { api } from './client';
import type {
  ActivityLog,
  AnalyticsOverview,
  AuthResult,
  Building,
  CategoryBreakdown,
  MaintenanceRequest,
  MaintenanceRequestAnalytics,
  NotificationItem,
  NotificationPage,
  NotificationPreference,
  PaginatedResponse,
  PriorityBreakdown,
  PublicUser,
  RequestComment,
  TechnicianAnalytics,
  TechnicianWorkload,
  TrendAnalytics,
  WorkOrder,
  WorkOrderAnalytics,
  WorkOrderSubmission,
} from './types';

// Auth API
export const authApi = {
  login: (email: string, password: string) => api.post<AuthResult>('/auth/login', { email, password }),
  refresh: (refreshToken: string) => api.post<AuthResult>('/auth/refresh', { refreshToken }),
  register: (body: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phoneNumber?: string;
    buildingName?: string | null;
  }) => api.post<{ message: string }>('/auth/register', body),
  verifyEmail: (email: string, code: string) => api.post<{ message: string }>('/auth/verify-email', { email, code }),
  resendVerification: (email: string) => api.post<{ message: string }>('/auth/resend-verification', { email }),
  requestPasswordReset: (email: string) =>
    api.post<{ message: string }>('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) =>
    api.post<{ message: string }>('/auth/reset-password', { token, password }),
  logout: (refreshToken?: string) => api.post<{ message: string }>('/auth/logout', refreshToken ? { refreshToken } : {}),
  getBuildings: () => api.get<Array<{ id: string; name: string; code: string }>>('/auth/buildings'),
  getMe: () => api.get<PublicUser>('/auth/me'),
};

// Users API
export const usersApi = {
  getAll: (params?: Record<string, unknown>) => api.get<PaginatedResponse<PublicUser>>('/users', params),
  getById: (id: string) => api.get<PublicUser>(`/users/${id}`),
  update: (id: string, body: Record<string, unknown>) => api.patch<PublicUser>(`/users/${id}`, body),
  updatePassword: (id: string, body: { currentPassword: string; newPassword: string }) =>
    api.patch<void>(`/users/${id}/password`, body),
  create: (body: Record<string, unknown>) => api.post<PublicUser>('/users', body),
  updateStatus: (id: string, status: string) => api.patch<PublicUser>(`/users/${id}/status`, { status }),
  remove: (id: string) => api.delete<void>(`/users/${id}`),
  uploadProfileImage: (id: string, file: File) => {
    const body = new FormData();
    body.append('image', file);
    return api.post<PublicUser>(`/users/${id}/profile-image`, body);
  },
};

// Buildings API
export const buildingsApi = {
  getAll: () => api.get<Building[]>('/buildings'),
  getById: (id: string) => api.get<Building>(`/buildings/${id}`),
  create: (body: Record<string, unknown>) => api.post<Building>('/buildings', body),
  assignManager: (id: string, managerId: string | null) =>
    api.patch<Building>(`/buildings/${id}/manager`, { managerId }),
};

// Maintenance Requests API
export const maintenanceRequestsApi = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<MaintenanceRequest>>('/maintenance-requests', params),
  getById: (id: string) => api.get<MaintenanceRequest>(`/maintenance-requests/${id}`),
  create: (body: Record<string, unknown>) => api.post<MaintenanceRequest>('/maintenance-requests', body),
  update: (id: string, body: Record<string, unknown>) =>
    api.patch<MaintenanceRequest>(`/maintenance-requests/${id}`, body),
  updateStatus: (id: string, status: string) =>
    api.patch<MaintenanceRequest>(`/maintenance-requests/${id}/status`, { status }),
  assignTechnician: (id: string, technicianId: string) =>
    api.patch<MaintenanceRequest>(`/maintenance-requests/${id}/assignment`, { technicianId }),
  getComments: (id: string) => api.get<RequestComment[]>(`/maintenance-requests/${id}/comments`),
  addComment: (id: string, body: string) =>
    api.post<RequestComment>(`/maintenance-requests/${id}/comments`, { body }),
  addImages: (id: string, files: File[]) => {
    const body = new FormData();
    files.forEach((file) => body.append('images', file));
    return api.post(`/maintenance-requests/${id}/images`, body);
  },
  delete: (id: string) => api.delete(`/maintenance-requests/${id}`),
  getImages: (id: string) => api.get(`/maintenance-requests/${id}/images`),
  getImageContent: (id: string, imageId: string) =>
    api.get(`/maintenance-requests/${id}/images/${imageId}/content`),
};

// Work Orders API
export const workOrdersApi = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<WorkOrder>>('/work-orders', params),
  getOverdue: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<WorkOrder>>('/work-orders/overdue', params),
  getMyWorkOrders: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<WorkOrder>>('/work-orders/technician/my-work-orders', params),
  getTechnicians: (params?: Record<string, unknown>) =>
    api.get<TechnicianWorkload[]>('/work-orders/technicians', params),
  getById: (id: string) => api.get<WorkOrder>(`/work-orders/${id}`),
  create: (body: Record<string, unknown>) => api.post<WorkOrder>('/work-orders', body),
  update: (id: string, body: Record<string, unknown>) => api.patch<WorkOrder>(`/work-orders/${id}`, body),
  assign: (id: string, technicianId: string) =>
    api.patch<WorkOrder>(`/work-orders/${id}/assign`, { technicianId }),
  reassign: (id: string, technicianId: string) =>
    api.patch<WorkOrder>(`/work-orders/${id}/reassign`, { technicianId }),
  updateStatus: (id: string, status: string, reason?: string) =>
    api.patch<WorkOrder>(`/work-orders/${id}/status`, { status, ...(reason ? { reason } : {}) }),
  hold: (id: string, notes: string) =>
    api.patch<WorkOrder>(`/work-orders/${id}/hold`, { notes }),
  resume: (id: string) => api.patch<WorkOrder>(`/work-orders/${id}/resume`, {}),
  getSubmissions: (id: string) =>
    api.get<WorkOrderSubmission[]>(`/work-orders/${id}/submissions`),
  submit: (id: string, body: { title: string; description: string }, images: File[]) => {
    const form = new FormData();
    form.append('title', body.title);
    form.append('description', body.description);
    images.forEach((image) => form.append('images', image));
    return api.post<WorkOrder>(`/work-orders/${id}/submissions`, form);
  },
  review: (id: string, body: { decision: 'APPROVED' | 'CHANGES_REQUESTED'; notes: string }) =>
    api.post<WorkOrder>(`/work-orders/${id}/review`, body),
  cancel: (id: string, reason: string) =>
    api.patch<WorkOrder>(`/work-orders/${id}/cancel`, { reason }),
  requestHold: (id: string, reason: string) =>
    api.post(`/work-orders/${id}/hold-requests`, { reason }),
  getHoldRequests: (id: string) => api.get(`/work-orders/${id}/hold-requests`),
  approveHoldRequest: (id: string, requestId: string, notes?: string) =>
    api.patch(`/work-orders/${id}/hold-requests/${requestId}/approve`, { notes }),
  rejectHoldRequest: (id: string, requestId: string, notes?: string) =>
    api.patch(`/work-orders/${id}/hold-requests/${requestId}/reject`, { notes }),
  getImages: (id: string) => api.get(`/work-orders/${id}/images`),
  getImageContent: (id: string, imageId: string) => api.get(`/work-orders/${id}/images/${imageId}/content`),
};

// Notifications API (always scoped to the authenticated user by the backend)
export const notificationsApi = {
  getAll: (params?: Record<string, unknown>) => api.get<NotificationPage>('/notifications', params),
  getUnread: (params?: Record<string, unknown>) =>
    api.get<NotificationPage>('/notifications/unread', params),
  getById: (id: string) => api.get<NotificationItem>(`/notifications/${id}`),
  markRead: (id: string) => api.patch<NotificationItem>(`/notifications/${id}/read`, {}),
  markAllRead: () => api.patch<{ updated: number }>('/notifications/read-all', {}),
  remove: (id: string) => api.delete<void>(`/notifications/${id}`),
};

// Notification Preferences API
export const notificationPreferencesApi = {
  getAll: () => api.get<{ data: NotificationPreference[] }>('/notification-preferences'),
  update: (preferences: Array<Pick<NotificationPreference, 'type'> & Partial<NotificationPreference>>) =>
    api.patch<{ data: NotificationPreference[] }>('/notification-preferences', { preferences }),
};

// Activity Logs API
export const activityLogsApi = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<ActivityLog>>('/activity-logs', params),
  getByEntity: (entityType: string, entityId: string, params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<ActivityLog>>(`/activity-logs/entity/${entityType}/${entityId}`, params),
  getByUser: (userId: string, params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<ActivityLog>>(`/activity-logs/user/${userId}`, params),
  getByBuilding: (buildingId: string, params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<ActivityLog>>(`/activity-logs/building/${buildingId}`, params),
  getById: (id: string) => api.get<ActivityLog>(`/activity-logs/${id}`),
};

// Analytics API
export const analyticsApi = {
  overview: (params?: Record<string, unknown>) => api.get<AnalyticsOverview>('/analytics/overview', params),
  maintenanceRequests: (params?: Record<string, unknown>) =>
    api.get<MaintenanceRequestAnalytics>('/analytics/maintenance-requests', params),
  workOrders: (params?: Record<string, unknown>) =>
    api.get<WorkOrderAnalytics>('/analytics/work-orders', params),
  technicians: (params?: Record<string, unknown>) =>
    api.get<TechnicianAnalytics>('/analytics/technicians', params),
  categories: (params?: Record<string, unknown>) =>
    api.get<{
      data: CategoryBreakdown[];
      total: number;
      scope: AnalyticsOverview['scope'];
      period: AnalyticsOverview['period'];
    }>('/analytics/categories', params),
  priorities: (params?: Record<string, unknown>) =>
    api.get<{
      data: PriorityBreakdown[];
      total: number;
      scope: AnalyticsOverview['scope'];
      period: AnalyticsOverview['period'];
    }>('/analytics/priorities', params),
  buildings: (params?: Record<string, unknown>) => api.get('/analytics/buildings', params),
  trends: (params?: Record<string, unknown>) => api.get<TrendAnalytics>('/analytics/trends', params),
};

export default {
  auth: authApi,
  users: usersApi,
  buildings: buildingsApi,
  maintenanceRequests: maintenanceRequestsApi,
  workOrders: workOrdersApi,
  notifications: notificationsApi,
  notificationPreferences: notificationPreferencesApi,
  activityLogs: activityLogsApi,
  analytics: analyticsApi,
};
