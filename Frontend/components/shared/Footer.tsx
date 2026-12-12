import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export const Footer = ({ className }: { className?: string }) => {
  return (
    <footer className={cn('mt-8 border-t border-border bg-surface', className)}>
      <div className="w-full max-w-7xl mx-auto px-6 py-6 sm:px-8 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-500/10 text-xs font-semibold text-primary-700 dark:text-primary-400">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
              </svg>
            </div>
            <span className="text-lg font-semibold tracking-tight">FixTrack</span>
          </div>

          <div className="mt-2 sm:mt-0 text-[11px] text-muted-foreground dark:text-muted-foreground/60">
            © {new Date().getFullYear()} FixTrack. Facility maintenance management.
          </div>
        </div>

        <div className="mt-4 sm:mt-0 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="font-medium text-foreground">Facilities</p>
            <Link href="/buildings" className="text-[11px] hover:underline dark:text-primary-400">Buildings</Link>
            <Link href="/work-orders" className="text-[11px] mt-1 hover:underline dark:text-primary-400">Work orders</Link>
          </div>
          <div>
            <p className="font-medium text-foreground">Resources</p>
            <Link href="/activity" className="text-[11px] hover:underline dark:text-primary-400">Activity log</Link>
            <Link href="/settings" className="text-[11px] mt-1 hover:underline dark:text-primary-400">Settings</Link>
          </div>
          <div>
            <p className="font-medium text-foreground">Support</p>
            <Link href="/notifications" className="text-[11px] hover:underline dark:text-primary-400">Notifications</Link>
            <Link href="/help" className="text-[11px] mt-1 hover:underline dark:text-primary-400">Help</Link>
          </div>
          <div>
            <p className="font-medium text-foreground">Company</p>
            <Link href="/dashboard" className="text-[11px] hover:underline dark:text-primary-400">Dashboard</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};