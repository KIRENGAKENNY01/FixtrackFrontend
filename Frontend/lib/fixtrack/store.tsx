'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  activityLog as seedActivity,
  comments as seedComments,
  maintenanceRequests as seedRequests,
  notificationPreferences as seedPreferences,
  notifications as seedNotifications,
  session as defaultSession,
  users,
  workOrders as seedWorkOrders,
} from '@/data/fixtrack/sample';
import type {
  ActivityAction,
  ActivityEntry,
  ActivityEntityType,
  AppNotification,
  MaintenanceCategory,
  MaintenancePriority,
  MaintenanceRequest,
  MaintenanceStatus,
  NotificationPreference,
  NotificationType,
  RequestComment,
  Session,
  WorkOrder,
  WorkOrderStatus,
} from '@/data/fixtrack/types';
import { fullName } from './format';

interface NewRequestInput {
  title: string;
  description: string;
  category: MaintenanceCategory;
  priority: MaintenancePriority;
  buildingId: string;
}

interface FixtrackContextValue {
  session: Session;
  requests: MaintenanceRequest[];
  workOrders: WorkOrder[];
  comments: RequestComment[];
  notifications: AppNotification[];
  activity: ActivityEntry[];
  preferences: NotificationPreference[];
  unreadCount: number;
  createRequest: (input: NewRequestInput) => MaintenanceRequest;
  updateRequestStatus: (id: string, status: MaintenanceStatus) => void;
  assignRequestTechnician: (id: string, technicianId: string) => void;
  addComment: (requestId: string, body: string) => void;
  assignWorkOrder: (id: string, technicianId: string) => void;
  updateWorkOrderStatus: (
    id: string,
    status: WorkOrderStatus,
    holdReason?: string,
  ) => void;
  completeWorkOrder: (id: string, notes: string) => void;
  cancelWorkOrder: (id: string, reason: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  setPreference: (
    type: NotificationType,
    channel: 'inApp' | 'email',
    value: boolean,
  ) => void;
}

const FixtrackContext = createContext<FixtrackContextValue | null>(null);

function nextNumericId(prefix: 'mr' | 'wo', ids: string[]) {
  const numbers = ids.map((id) => Number(id.split('-')[1])).filter(Number.isFinite);
  return `${prefix}-${Math.max(...numbers, 0) + 1}`;
}

export function FixtrackProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = useState(seedRequests);
  const [workOrders, setWorkOrders] = useState(seedWorkOrders);
  const [comments, setComments] = useState(seedComments);
  const [notifications, setNotifications] = useState(seedNotifications);
  const [activity, setActivity] = useState(seedActivity);
  const [preferences, setPreferences] = useState(seedPreferences);

  // Initialize session from localStorage on client, fallback to default session
  const [session, setSession] = useState<Session>(() => {
    if (typeof window !== 'undefined') {
      // A real login stores the API user; fall back to the seeded persona when
      // the app is opened without a session (demo/offline).
      const stored = localStorage.getItem('fixtrack_user');
      if (stored) {
        try {
          const user = JSON.parse(stored) as Session['user'];
          if (user?.id && user?.role) {
            return { user, buildingIds: user.buildingId ? [user.buildingId] : [] };
          }
        } catch {
          // ignore malformed storage
        }
      }
      const email = localStorage.getItem('fixtrack_user_email');
      const role = localStorage.getItem('fixtrack_user_role');
      if (email && role) {
        const user = users.find((u) => u.email === email);
        if (user) {
          return { user, buildingIds: user.buildingId ? [user.buildingId] : [] };
        }
      }
    }
    return defaultSession;
  });

  // Persist session changes to localStorage
  useEffect(() => {
    if (session.user) {
      localStorage.setItem('fixtrack_user_email', session.user.email);
      localStorage.setItem('fixtrack_user_role', session.user.role);
    }
  }, [session]);

  const actor = session.user;
  const actorName = fullName(actor);
  const actorRole = actor.role;
  const now = () => new Date().toISOString();

  const canManageBuilding = (buildingId: string | null) => {
    if (actorRole === 'ADMIN') return true;
    if (actorRole === 'FACILITY_MANAGER' && actor.buildingId === buildingId) return true;
    return false;
  };

  const canAssignTechnician = () => {
    // Only facility managers can assign technicians to requests
    return actorRole === 'FACILITY_MANAGER';
  };

  const canUpdateWorkOrder = (order: WorkOrder) => {
    if (actorRole === 'ADMIN') return true;
    if (actorRole === 'FACILITY_MANAGER' && canManageBuilding(order.buildingId)) return true;
    if (actorRole === 'TECHNICIAN' && order.technicianId === actor.id) return true;
    return false;
  };

  const canCompleteWorkOrder = (order: WorkOrder) => {
    if (!canUpdateWorkOrder(order)) return false;
    if (order.status !== 'ASSIGNED' && order.status !== 'IN_PROGRESS') return false;
    return true;
  };

  const record = useCallback(
    (
      action: ActivityAction,
      entityType: ActivityEntityType,
      entityId: string,
      description: string,
      buildingId: string | null,
    ) => {
      const entry: ActivityEntry = {
        id: `a-${Date.now()}-${Math.round(Math.random() * 1000)}`,
        actorId: actor.id,
        actorName,
        actorRole: actor.role,
        action,
        entityType,
        entityId,
        buildingId,
        description,
        createdAt: new Date().toISOString(),
      };
      setActivity((current) => [entry, ...current]);
    },
    [actor.id, actor.role, actorName],
  );

  const createRequest = useCallback(
    (input: NewRequestInput) => {
      const timestamp = now();
      const request: MaintenanceRequest = {
        id: nextNumericId('mr', requests.map((item) => item.id)),
        ...input,
        status: 'OPEN',
        createdById: actor.id,
        assignedTechnicianId: null,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      setRequests((current) => [request, ...current]);
      record(
        'MAINTENANCE_REQUEST_CREATED',
        'MAINTENANCE_REQUEST',
        request.id,
        `Reported "${request.title}".`,
        request.buildingId,
      );
      return request;
    },
    [actor.id, actor.role, actorName, requests, record],
  );

  const updateRequestStatus = useCallback(
    (id: string, status: MaintenanceStatus) => {
      setRequests((current) =>
        current.map((request) =>
          request.id === id
            ? { ...request, status, updatedAt: now() }
            : request,
        ),
      );
      const request = requests.find((item) => item.id === id);
      if (!request) return;

      const actionMap: Record<MaintenanceStatus, ActivityAction> = {
        OPEN: 'MAINTENANCE_REQUEST_STATUS_CHANGED',
        IN_PROGRESS: 'MAINTENANCE_REQUEST_STATUS_CHANGED',
        ON_HOLD: 'MAINTENANCE_REQUEST_STATUS_CHANGED',
        RESOLVED: 'MAINTENANCE_REQUEST_RESOLVED',
        CLOSED: 'MAINTENANCE_REQUEST_CLOSED',
      };

      record(
        actionMap[status] ?? 'MAINTENANCE_REQUEST_STATUS_CHANGED',
        'MAINTENANCE_REQUEST',
        id,
        `Moved ${id.toUpperCase()} to ${status.replace('_', ' ').toLowerCase()}.`,
        request.buildingId,
      );
    },
    [record, requests],
  );

  const assignRequestTechnician = useCallback(
    (id: string, technicianId: string) => {
      if (!canAssignTechnician()) return;

      setRequests((current) =>
        current.map((request) =>
          request.id === id
            ? { ...request, assignedTechnicianId: technicianId, updatedAt: now() }
            : request,
        ),
      );
      const request = requests.find((item) => item.id === id);
      const technician = users.find((user) => user.id === technicianId);
      record(
        'MAINTENANCE_REQUEST_ASSIGNED',
        'MAINTENANCE_REQUEST',
        id,
        `Assigned ${technician ? fullName(technician) : 'a technician'} to ${id.toUpperCase()}.`,
        request?.buildingId ?? null,
      );
    },
    [record, requests, canAssignTechnician, users],
  );

  const addComment = useCallback(
    (requestId: string, body: string) => {
      if (!body.trim()) return;

      const comment: RequestComment = {
        id: `c-${Date.now()}`,
        requestId,
        authorId: actor.id,
        body,
        createdAt: now(),
      };
      setComments((current) => [...current, comment]);
    },
    [actor.id],
  );

  const assignWorkOrder = useCallback(
    (id: string, technicianId: string) => {
      setWorkOrders((current) =>
        current.map((order) =>
          order.id === id
            ? {
                ...order,
                technicianId,
                status:
                  order.status === 'PENDING' ? 'ASSIGNED' : order.status,
                updatedAt: now(),
              }
            : order,
        ),
      );
      const order = workOrders.find((item) => item.id === id);
      const technician = users.find((user) => user.id === technicianId);
      record(
        'WORK_ORDER_TECHNICIAN_ASSIGNED',
        'WORK_ORDER',
        id,
        `Assigned ${technician ? fullName(technician) : 'a technician'} to ${id.toUpperCase()}.`,
        order?.buildingId ?? null,
      );
    },
    [record, workOrders],
  );

  const updateWorkOrderStatus = useCallback(
    (id: string, status: WorkOrderStatus, holdReason?: string) => {
      if (!canUpdateWorkOrder({ ...seedWorkOrders[0], id, buildingId: seedWorkOrders[0].buildingId })) return;

      setWorkOrders((current) =>
        current.map((order) =>
          order.id === id
            ? {
                ...order,
                status,
                holdReason:
                  status === 'ON_HOLD' ? (holdReason ?? order.holdReason) : order.holdReason,
                acceptedAt:
                  status === 'ACCEPTED' ? (order.acceptedAt ?? now()) : order.acceptedAt,
                startedAt:
                  status === 'IN_PROGRESS' ? (order.startedAt ?? now()) : order.startedAt,
                updatedAt: now(),
              }
            : order,
        ),
      );
      const order = workOrders.find((item) => item.id === id);
      if (!order) return;

      const actions: Partial<Record<WorkOrderStatus, ActivityAction>> = {
        ACCEPTED: 'WORK_ORDER_ACCEPTED',
        IN_PROGRESS: 'WORK_ORDER_STARTED',
        ON_HOLD: 'WORK_ORDER_ON_HOLD',
      };

      record(
        actions[status] ?? 'WORK_ORDER_UPDATED',
        'WORK_ORDER',
        id,
        `Moved ${id.toUpperCase()} to ${status.replace('_', ' ').toLowerCase()}.`,
        order.buildingId,
      );
    },
    [record, workOrders, canUpdateWorkOrder],
  );

  const completeWorkOrder = useCallback(
    (id: string, notes: string) => {
      if (!canCompleteWorkOrder({ ...seedWorkOrders[0], id, buildingId: seedWorkOrders[0].buildingId })) return;

      setWorkOrders((current) =>
        current.map((order) =>
          order.id === id
            ? {
                ...order,
                status: 'COMPLETED',
                completedAt: now(),
                completionNotes: notes,
                updatedAt: now(),
              }
            : order,
        ),
      );
      const order = workOrders.find((item) => item.id === id);
      if (!order) return;

      record(
        'WORK_ORDER_COMPLETED',
        'WORK_ORDER',
        id,
        `Completed ${id.toUpperCase()}: ${notes}`,
        order.buildingId,
      );
    },
    [record, workOrders, canCompleteWorkOrder],
  );

  const cancelWorkOrder = useCallback(
    (id: string, reason: string) => {
      if (actorRole !== 'FACILITY_MANAGER' && actorRole !== 'ADMIN') return;

      setWorkOrders((current) =>
        current.map((order) =>
          order.id === id
            ? { ...order, status: 'CANCELLED', cancellationReason: reason, updatedAt: now() }
            : order,
        ),
      );
      const order = workOrders.find((item) => item.id === id);
      if (!order) return;

      record(
        'WORK_ORDER_CANCELLED',
        'WORK_ORDER',
        id,
        `Cancelled ${id.toUpperCase()}: ${reason}`,
        order.buildingId,
      );
    },
    [record, workOrders, actorRole],
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
  }, []);

  const setPreference = useCallback(
    (type: NotificationType, channel: 'inApp' | 'email', value: boolean) => {
      setPreferences((current) =>
        current.map((preference) =>
          preference.type === type ? { ...preference, [channel]: value } : preference,
        ),
      );
    },
    [],
  );

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const value = useMemo<FixtrackContextValue>(
    () => ({
      session,
      requests,
      workOrders,
      comments,
      notifications,
      activity,
      preferences,
      unreadCount,
      createRequest,
      updateRequestStatus,
      assignRequestTechnician,
      addComment,
      assignWorkOrder,
      updateWorkOrderStatus,
      completeWorkOrder,
      cancelWorkOrder,
      markNotificationRead,
      markAllNotificationsRead,
      setPreference,
    }),
    [
      activity,
      addComment,
      assignRequestTechnician,
      assignWorkOrder,
      cancelWorkOrder,
      completeWorkOrder,
      comments,
      createRequest,
      notifications,
      preferences,
      requests,
      setPreference,
      unreadCount,
      updateRequestStatus,
      updateWorkOrderStatus,
      workOrders,
      markAllNotificationsRead,
      markNotificationRead,
    ],
  );

  return (
    <FixtrackContext.Provider value={value}>
      {children}
    </FixtrackContext.Provider>
  );
}

export function useFixtrack() {
  const context = useContext(FixtrackContext);
  if (!context) {
    throw new Error('useFixtrack must be used inside FixtrackProvider');
  }
  return context;
}

export function userName(id: string | null) {
  if (!id) return null;
  const user = users.find((item) => item.id === id);
  return user ? fullName(user) : null;
}