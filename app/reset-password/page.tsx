'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon, KeyRoundIcon } from 'lucide-react';
import { Logo } from '@/components/app/logo';
import { ThemeToggle } from '@/components/app/theme-toggle';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/field';
import { PasswordInput } from '@/components/ui/password-input';
import { authApi } from '@/lib/api/services';

export default function ResetPasswordPage() {
  const [token, setToken] = useState('');
  const [tokenReady, setTokenReady] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get('token') ?? '');
    setTokenReady(true);
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!token) {
      setError('This reset link is missing its token. Request a new one.');
      return;
    }
    if (
      password.length < 8 ||
      !/[a-z]/.test(password) ||
      !/[A-Z]/.test(password) ||
      !/\d/.test(password) ||
      !/[^A-Za-z0-9]/.test(password)
    ) {
      setError('Use at least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await authApi.resetPassword(token, password);
      setComplete(true);
    } catch (apiError) {
      const message = (apiError as { message?: string | string[] })?.message;
      setError(Array.isArray(message) ? message.join(', ') : message ?? 'This reset link is invalid or expired. Request a new one.');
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
          <KeyRoundIcon className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold text-foreground">Set a new password</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Choose a strong password for your FixTrack account. Reset links expire after 30 minutes.
        </p>

        {complete ? (
          <div role="status" className="mt-6 rounded-lg border border-primary-500/20 bg-primary-500/5 p-4 text-sm leading-6 text-foreground">
            Your password has been reset. You can now sign in with your new password.
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <div>
              <Label htmlFor="new-password">New password</Label>
              <PasswordInput id="new-password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </div>
            <div>
              <Label htmlFor="confirm-password">Confirm new password</Label>
              <PasswordInput id="confirm-password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
            </div>
            {!tokenReady ? <p className="text-xs text-muted-foreground">Checking reset link…</p> : null}
            {error ? <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p> : null}
            <Button type="submit" size="lg" className="w-full" disabled={busy || !tokenReady}>
              {busy ? 'Resetting…' : 'Reset password'}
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
