import Link from 'next/link';
import { cn } from '@/lib/utils';

const navigation = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/maintenance-requests', label: 'Maintenance requests' },
  { href: '/work-orders', label: 'Work orders' },
  { href: '/buildings', label: 'Buildings' },
  { href: '/technicians', label: 'Technicians' },
  { href: '/activity', label: 'Activity log' },
  { href: '/notifications', label: 'Notifications' },
  { href: '/settings', label: 'Settings' },
];

export const Header = ({ className }: { className?: string }) => {
  return (
    <header className={cn(
      'w-full border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6',
      className
    )}>
      <div className="flex h-16 items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500 text-brandInk">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          </span>
          <span className="text-base font-semibold tracking-tight">FixTrack</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Header;