'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BellIcon,
  Building2Icon,
  ChartNoAxesCombinedIcon,
  ClipboardListIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  ScrollTextIcon,
  SettingsIcon,
  UsersRoundIcon,
  WrenchIcon,
  XIcon,
} from 'lucide-react';
import { ThemeToggle } from './theme-toggle';
import { Logo } from './logo';
import { useFixtrack } from '@/lib/fixtrack/store';
import { fullName, roleLabels } from '@/lib/fixtrack/format';
import { dashboardPath, fetchCurrentUser, logout, roleSegment, setCurrentUser } from '@/lib/api/auth';
import { UserAvatar } from './user-avatar';
import { buildingsApi, notificationsApi } from '@/lib/api/services';
import { cn } from '@/lib/utils';

interface BuildingOption {
  id: string;
  name: string;
  code: string;
}

const managerNavigation = [
  {
    label: 'Overview',
    items: [{ href: '/facility-manager/dashboard', label: 'Facility Dashboard', icon: LayoutDashboardIcon }],
  },
  {
    label: 'Operations',
    items: [
      { href: '/facility-manager/maintenance-requests', label: 'Maintenance requests', icon: ClipboardListIcon },
      { href: '/facility-manager/work-orders', label: 'Work orders', icon: WrenchIcon },
    ],
  },
  {
    label: 'Organisation',
    items: [
      { href: '/facility-manager/users', label: 'Users', icon: UsersRoundIcon },
      { href: '/facility-manager/activity-logs', label: 'Activity log', icon: ScrollTextIcon },
    ],
  },
];

const technicianNavigation = [
  {
    label: 'Overview',
    items: [{ href: '/technician/dashboard', label: 'Technician Dashboard', icon: LayoutDashboardIcon }],
  },
  {
    label: 'Operations',
    items: [
      { href: '/technician/work-orders', label: 'My work orders', icon: WrenchIcon },
      { href: '/technician/analytics', label: 'My analytics', icon: ChartNoAxesCombinedIcon },
    ],
  },
];

const requesterNavigation = [
  {
    label: 'Overview',
    items: [{ href: '/requester/dashboard', label: 'Requester Dashboard', icon: LayoutDashboardIcon }],
  },
  {
    label: 'Operations',
    items: [
      {
        href: '/requester/maintenance-requests',
        label: 'Maintenance requests',
        icon: ClipboardListIcon,
      },
      { href: '/requester/analytics', label: 'My analytics', icon: ChartNoAxesCombinedIcon },
      { href: '/requester/activity', label: 'My activity', icon: ScrollTextIcon },
    ],
  },
];

const adminNavigation = [
  {
    label: 'Overview',
    items: [{ href: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboardIcon }],
  },
  {
    label: 'Organisation',
    items: [
      { href: '/admin/buildings', label: 'Buildings', icon: Building2Icon },
      { href: '/admin/users', label: 'Users', icon: UsersRoundIcon },
      { href: '/admin/activity-logs', label: 'Activity log', icon: ScrollTextIcon },
    ],
  },
];

function getNavigation(role: string) {
  switch (role) {
    case 'ADMIN':
      return adminNavigation;
    case 'TECHNICIAN':
      return technicianNavigation;
    case 'REQUESTER':
      return requesterNavigation;
    case 'FACILITY_MANAGER':
    default:
      return managerNavigation;
  }
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { session, setSessionUser } = useFixtrack();
  const user = session.user;
  const [buildings, setBuildings] = useState<BuildingOption[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const section = pathname.split('/')[1];
  const [authorisedSection, setAuthorisedSection] = useState<string | null>(null);
  const authorised = authorisedSection === section;

  // Client-side gate: no session sends the visitor to sign-in, and a signed-in
  // user who opens another role's section goes to their own dashboard. The API
  // still enforces every rule; this only stops the wrong shell from rendering.
  useEffect(() => {
    let cancelled = false;
    fetchCurrentUser().then((user) => {
      if (!user) {
        if (!cancelled) setAuthorisedSection(null);
        return;
      }
      setCurrentUser(user);
      setSessionUser(user);
      if (cancelled) return;
      if (roleSegment(user.role) !== section) {
        setAuthorisedSection(null);
        router.replace(dashboardPath(user.role));
      } else setAuthorisedSection(section);
    }).catch(() => {
      if (!cancelled) {
        setAuthorisedSection(null);
        router.replace('/login');
      }
    });
    return () => { cancelled = true; };
  }, [pathname, router, section, setSessionUser]);

  // The sidebar scope and the unread badge come from the API, never from
  // placeholder data. Both are cheap reads and refresh on navigation.
  useEffect(() => {
    let cancelled = false;
    if (!authorised) return;
    // This endpoint is scoped on the server: a manager sees only the buildings
    // they manage, so the sidebar never lists buildings outside that scope.
    buildingsApi
      .getAll()
      .then((response) => {
        if (cancelled) return;
        const list = (response.data ?? []) as Array<{ id: string; name: string; code?: string }>;
        setBuildings(list.map((building) => ({ id: building.id, name: building.name, code: building.code ?? '' })));
      })
      .catch(() => undefined);
    notificationsApi
      .getAll({ limit: 1, isRead: false })
      .then((response) => {
        if (!cancelled) setUnreadCount(response.data.meta?.unreadCount ?? 0);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [authorised, pathname, user.id]);

  const scopeLabel = (() => {
    if (user.role === 'ADMIN') return 'All buildings';
    if (user.role === 'FACILITY_MANAGER') {
      return buildings.length > 0 ? buildings.map((building) => building.name).join(' · ') : 'No building assigned';
    }
    const own = buildings.find((building) => building.id === user.buildingId);
    if (user.role === 'TECHNICIAN') {
      return own ? `${own.name} · ${roleLabels[user.role]}` : roleLabels[user.role];
    }
    return own?.name ?? 'My building';
  })();

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  const navigation = getNavigation(user.role);
  const segment = roleSegment(user.role);
  const homeHref = dashboardPath(user.role);
  const settingsHref = `/${segment}/settings`;
  const notificationsHref = `/${segment}/notifications`;

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const currentLabel =
    [...navigation.flatMap((group) => group.items)].find((item) =>
      isActive(item.href),
    )?.label ?? (isActive('/notifications') ? 'Notifications' : isActive('/settings') ? 'Settings' : 'FixTrack');

  if (!authorised) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Checking your session…</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      {open ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      ) : null}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-border bg-surface transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Link href={homeHref} aria-label="Go to your dashboard" className="flex items-center">
            <Logo size={32} />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
            className="text-muted-foreground lg:hidden"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="mx-4 mt-4 rounded-lg border border-border bg-surface-inset px-3 py-2.5">
          <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            Scope
          </p>
          <p className="mt-1 text-xs font-medium text-foreground">{scopeLabel}</p>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {navigation.map((group) => (
            <div key={group.label}>
              <p className="px-3 pb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <SidebarLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    icon={item.icon}
                    active={isActive(item.href)}
                  />
                ))}
              </div>
            </div>
          ))}

          <div>
            <p className="px-3 pb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Account
            </p>
            <div className="space-y-1">
              <SidebarLink
                href={settingsHref}
                label="Settings"
                icon={SettingsIcon}
                active={isActive(settingsHref)}
              />
            </div>
          </div>
        </nav>

        <div className="border-t border-border p-3">
          <Link
            href={settingsHref}
            className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted"
          >
            <UserAvatar
              userId={user.id}
              firstName={user.firstName}
              lastName={user.lastName}
              profileImage={user.profileImage}
              size={36}
            />
            <span className="min-w-0">
              <span className="block truncate text-xs font-medium text-foreground">
                {fullName(user)}
              </span>
              <span className="block truncate text-[11px] text-muted-foreground">
                {roleLabels[user.role]}
              </span>
            </span>
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
            className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground lg:hidden"
          >
            <MenuIcon className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{currentLabel}</p>
            <p className="hidden text-[11px] text-muted-foreground sm:block">
              {new Date().toLocaleDateString('en-GB', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Link
              href={notificationsHref}
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
              className="focus-ring relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground"
            >
              <BellIcon className="h-4 w-4" />
              {unreadCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-500 px-1 text-[10px] font-semibold text-brandInk">
                  {unreadCount}
                </span>
              ) : null}
            </Link>
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <LogOutIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

function SidebarLink({
  href,
  label,
  icon: Icon,
  active,
  count,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
  count?: number;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors',
        active
          ? 'bg-primary-500/10 text-foreground'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
    >
      <Icon
        className={cn(
          'h-4 w-4 shrink-0',
          active ? 'text-primary-700 dark:text-primary-400' : 'text-muted-foreground',
        )}
      />
      <span className="flex-1 truncate">{label}</span>
      {count ? (
        <span className="rounded-full bg-primary-500 px-1.5 py-0.5 text-[10px] font-semibold text-brandInk">
          {count}
        </span>
      ) : null}
      {active ? <span className="h-4 w-0.5 rounded-full bg-primary-500" /> : null}
    </Link>
  );
}
