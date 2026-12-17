'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRightIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/field';
import { PasswordInput } from '@/components/ui/password-input';
import { ThemeToggle } from '@/components/app/theme-toggle';
import { Logo } from '@/components/app/logo';
import { login } from '@/lib/api/auth';
import { dashboardPath } from '@/lib/api/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const signIn = async (nextEmail: string, nextPassword: string) => {
    setError('');
    if (!nextEmail.includes('@') || nextPassword.length < 6) {
      setError('Enter a valid email address and a password of at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      const user = await login(nextEmail.trim().toLowerCase(), nextPassword);
      router.push(dashboardPath(user.role));
    } catch (apiError) {
      const message = (apiError as { message?: string })?.message;
      setError(message ? `Sign-in failed: ${message}` : 'Sign-in failed. Check the email and password.');
    } finally {
      setBusy(false);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void signIn(email, password);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background lg:flex-row">
      <section className="relative  flex-col  flex-1 justify-between overflow-hidden border-b border-border bg-surface p-8 lg:flex-row">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-500/10 blur-3xl"
        />
        <Link href="/login" aria-label="FixTrack" className="flex items-center">
          <Logo size={40} textClassName="text-lg" />
        </Link>

        <div className="relative max-w-md py-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-primary-700 dark:text-primary-400">
            Facility operations
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
            Every repair, from report to sign-off.
          </h1>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Occupants report problems, managers triage them and technicians close
            the loop with evidence. Deadlines, workload and audit history stay in
            one place.
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-border pt-6">
            {[
              { label: 'Requests tracked', value: '1,042' },
              { label: 'Median resolution', value: '2.4 days' },
              { label: 'Buildings live', value: '5' },
              { label: 'Audit coverage', value: '100%' },
            ].map((item) => (
              <div key={item.label}>
                <dt className="text-[11px] text-muted-foreground">{item.label}</dt>
                <dd className="mt-0.5 text-lg font-semibold text-foreground">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="relative text-[11px] text-muted-foreground">
          © {new Date().getFullYear()} FixTrack. Facility maintenance management.
        </p>
      </section>

      <section className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                Sign in
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Use your FixTrack account to continue
              </p>
            </div>
            <ThemeToggle />
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            <div>
              <Label htmlFor="email">Work email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.co.za"
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/forgot-password" className="mb-1.5 text-[11px] text-primary-700 hover:underline dark:text-primary-400">
                  Forgot password?
                </Link>
              </div>
              <PasswordInput
                id="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            {error ? (
              <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
                {error}
              </p>
            ) : null}

            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
              <ArrowRightIcon className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-6 rounded-lg border border-background bg-surface-inset p-3">
            <p className="text-[11px] font-medium text-foreground">New requester?</p>
            <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
              Create an account to submit and track maintenance requests.
            </p>
            <Link
              href="/signup"
              className="mt-2 inline-flex text-[11px] font-medium text-primary-700 hover:underline dark:text-primary-400"
            >
              Create requester account →
            </Link>
          </div>

          <p className="mt-6 text-center text-[11px] text-muted-foreground">
            Accounts are created by your administrator.{' '}
            <Link
              href="/login"
              className="font-medium text-primary-700 hover:underline dark:text-primary-400"
            >
              Sign in to continue
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
