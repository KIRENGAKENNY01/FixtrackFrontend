export const searchLinks: Array<{
  id: string;
  name: string;
  keywords: string;
  shortcut?: string[];
  section: string;
  href: string;
}> = [
  {
    id: 'dashboard',
    name: 'Facility Dashboard',
    keywords: 'overview kpi metrics summary',
    section: 'Workspace',
    href: '/dashboard',
  },
  {
    id: 'requests',
    name: 'Maintenance Requests',
    keywords: 'repairs issues tickets report',
    section: 'Operations',
    href: '/maintenance-requests',
  },
  {
    id: 'new-request',
    name: 'New Maintenance Request',
    keywords: 'create report submit repair',
    section: 'Operations',
    href: '/maintenance-requests/new',
  },
  {
    id: 'work-orders',
    name: 'Work Orders',
    keywords: 'jobs dispatch technicians overdue',
    section: 'Operations',
    href: '/work-orders',
  },
  {
    id: 'analytics',
    name: 'Operations Analytics',
    keywords: 'reports trends sla resolution category priority',
    section: 'Insights',
    href: '/analytics',
  },
  {
    id: 'buildings',
    name: 'Buildings Portfolio',
    keywords: 'properties towers facilities managers',
    section: 'Organisation',
    href: '/buildings',
  },
  {
    id: 'technicians',
    name: 'Technicians & Team',
    keywords: 'staff users roles workload accounts',
    section: 'Organisation',
    href: '/technicians',
  },
  {
    id: 'activity',
    name: 'Activity Log',
    keywords: 'audit history trail changes',
    section: 'Organisation',
    href: '/activity',
  },
  {
    id: 'notifications',
    name: 'Notifications Inbox',
    keywords: 'alerts unread messages',
    section: 'Account',
    href: '/notifications',
  },
  {
    id: 'settings',
    name: 'Account & Preferences',
    keywords: 'profile theme password notifications',
    section: 'Account',
    href: '/settings',
  },
];
