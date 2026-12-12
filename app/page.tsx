import Link from 'next/link';
import { ArrowRightIcon, ClipboardListIcon, UsersRoundIcon, Building2Icon, ShieldCheckIcon } from 'lucide-react';
import { Logo } from '@/components/app/logo';

const features = [
  {
    icon: ClipboardListIcon,
    title: 'Requests to work orders',
    description: 'Occupants report problems, managers triage them and technicians close the loop with evidence.',
  },
  {
    icon: UsersRoundIcon,
    title: 'Role-based access',
    description: 'Requesters, technicians, facility managers and admins each get the right view and actions.',
  },
  {
    icon: Building2Icon,
    title: 'Building-scoped',
    description: 'Every request and work order is scoped to a building with clear ownership.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Full audit trail',
    description: 'Deadlines, workload, comments and audit history stay in one place.',
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between">
          <Link href="/" aria-label="FixTrack" className="flex items-center">
            <Logo size={40} textClassName="text-lg" />
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Sign in
            </Link>
            <Link href="/signup" className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-500 px-3 py-1.5 text-xs font-medium text-brandInk transition-colors hover:bg-primary-400">
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-primary-700 dark:text-primary-400">
              Facility operations
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl">
              Every repair, from report to sign-off.
            </h1>
            <p className="mt-4 text-base leading-6 text-muted-foreground">
              FixTrack turns reported repairs into dispatched, deadline-tracked work orders with a full audit trail.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/login" className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-medium text-brandInk transition-colors hover:bg-primary-400">
                Sign in
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/signup" className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface-elevated px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary-500/50 hover:bg-muted">
                Create requester account
              </Link>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-surface py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <div key={feature.title} className="rounded-lg border border-border bg-background p-5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-500/10 text-primary-700 dark:text-primary-400">
                    <feature.icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-foreground">{feature.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-border bg-surface p-8 text-center">
            <h2 className="text-xl font-semibold text-foreground">Ready to get started?</h2>
            <p className="mt-2 text-sm text-muted-foreground">
                Sign in with your FixTrack account or create a requester account.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/login" className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-medium text-brandInk transition-colors hover:bg-primary-400">
                Sign in
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/signup" className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface-elevated px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary-500/50 hover:bg-muted">
                Sign up
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface py-6">
        <div className="mx-auto max-w-7xl px-4 text-center text-[11px] text-muted-foreground sm:px-6 lg:px-8">
          © {new Date().getFullYear()} FixTrack. Facility maintenance management.
        </div>
      </footer>
    </div>
  );
}
