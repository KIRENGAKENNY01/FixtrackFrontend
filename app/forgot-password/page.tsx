'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon, MailIcon } from 'lucide-react';
import { Logo } from '@/components/app/logo';
import { ThemeToggle } from '@/components/app/theme-toggle';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/field';
import { authApi } from '@/lib/api/services';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    try {
      await authApi.requestPasswordReset(email.trim().toLowerCase());
      setSent(true);
    } catch (apiError) {
      const message = (apiError as { message?: string | string[] })?.message;
      setError(Array.isArray(message) ? message.join(', ') : message ?? 'Could not send the reset email. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <div className="mb-8 flex items-center justify-between">
          <Logo size={36} textClassName="text-lg" />
          <ThemeToggle />
        </div>
        <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-primary-500/10 text-primary-700 dark:text-primary-400">
          <MailIcon className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold text-foreground">Forgot your password?</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Enter the email address on your FixTrack account and we’ll send you a reset link.
        </p>

        {sent ? (
          <div role="status" className="mt-6 rounded-lg border border-primary-500/20 bg-primary-500/5 p-4 text-sm leading-6 text-foreground">
            If an account exists for <strong>{email}</strong>, password reset instructions have been sent. Check your inbox and spam folder.
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <div>
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" />
            </div>
            {error ? <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p> : null}
            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy ? 'Sending…' : 'Send reset link'}
            </Button>
          </form>
        )}

        <Link href="/login" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary-700 hover:underline dark:text-primary-400">
          <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" /> Back to sign in
        </Link>
      </section>
    </main>
  );
}
