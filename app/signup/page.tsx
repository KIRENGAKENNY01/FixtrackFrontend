'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRightIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/field';
import { PasswordInput } from '@/components/ui/password-input';
import { PhoneNumberInput } from '@/components/ui/phone-number-input';
import { ThemeToggle } from '@/components/app/theme-toggle';
import { Logo } from '@/components/app/logo';
import { authApi } from '@/lib/api/services';

interface BuildingOption {
  id: string;
  name: string;
  code: string;
}

export default function SignupPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [buildingName, setBuildingName] = useState('');
  const [buildings, setBuildings] = useState<BuildingOption[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [verified, setVerified] = useState(false);
  const [code, setCode] = useState('');

  useEffect(() => {
    authApi
      .getBuildings()
      .then((response) => setBuildings(response.data ?? []))
      .catch(() => setBuildings([]));
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!firstName.trim() || !lastName.trim()) {
      setError('Enter your first and last name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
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
    setBusy(true);
    try {
      await authApi.register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
        ...(phoneNumber.trim() ? { phoneNumber: phoneNumber.trim() } : {}),
        ...(buildingName ? { buildingName } : {}),
      });
      setDone(true);
    } catch (apiError) {
      const message = (apiError as { message?: string | string[] })?.message;
      setError(Array.isArray(message) ? message.join(', ') : message ?? 'Could not create the account.');
    } finally {
      setBusy(false);
    }
  };

  const verify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await authApi.verifyEmail(email.trim().toLowerCase(), code.trim());
      setVerified(true);
    } catch (apiError) {
      const message = (apiError as { message?: string | string[] })?.message;
      setError(Array.isArray(message) ? message.join(', ') : message ?? 'Could not verify this code.');
    } finally { setBusy(false); }
  };

  const resend = async () => {
    setError('');
    setBusy(true);
    try {
      await authApi.resendVerification(email.trim().toLowerCase());
      setError('A new verification code has been sent if the account is awaiting verification.');
    } catch (apiError) {
      const message = (apiError as { message?: string | string[] })?.message;
      setError(Array.isArray(message) ? message.join(', ') : message ?? 'Could not resend the code.');
    } finally { setBusy(false); }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background lg:flex-row">
      <section className="relative flex flex-1 flex-col justify-between overflow-hidden border-b border-border bg-surface p-8 lg:border-b-0 lg:border-r lg:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-500/10 blur-3xl"
        />
        <Link href="/login" aria-label="FixTrack" className="flex items-center">
          <Logo size={40} textClassName="text-lg" />
        </Link>

        <div className="relative max-w-md py-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-primary-700 dark:text-primary-400">
            Requester account
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
            Report a problem, track the fix.
          </h1>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Create an account to submit maintenance requests for your building and
            follow them from report to sign-off.
          </p>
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
                {verified ? 'Email verified' : done ? 'Verify your email' : 'Create account'}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {verified ? 'Your requester account is ready.' : done ? `Enter the code sent to ${email}.` : 'Requester sign-up'}
              </p>
            </div>
            <ThemeToggle />
          </div>

          {verified ? (
            <div className="space-y-4">
              <p className="rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-xs text-success">
                Your email is verified. You can sign in now.
              </p>
              <Button size="lg" className="w-full" onClick={() => router.push('/login')}>
                Go to sign in
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
            </div>
          ) : done ? (
            <form onSubmit={verify} className="space-y-4">
              <div>
                <Label htmlFor="verification-code">6-digit verification code</Label>
                <Input id="verification-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="123456" />
              </div>
              {error ? <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p> : null}
              <Button type="submit" size="lg" className="w-full" disabled={busy || code.length !== 6}>{busy ? 'Verifying…' : 'Verify email'}</Button>
              <button type="button" onClick={resend} disabled={busy} className="w-full text-sm font-medium text-primary-700 hover:underline dark:text-primary-400">Resend code</button>
            </form>
          ) : (
            <form onSubmit={submit} className="space-y-4" noValidate>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="firstName">First name</Label>
                  <Input
                    id="firstName"
                    type="text"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    placeholder="Amara"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last name</Label>
                  <Input
                    id="lastName"
                    type="text"
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    placeholder="Nkosi"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="email">Work email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <Label htmlFor="password">Password</Label>
                <PasswordInput
                  id="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Use an uppercase letter, a lowercase letter, a number and a symbol.
                </p>
              </div>

              <div>
                <Label htmlFor="phone-number">Phone number (optional)</Label>
                <PhoneNumberInput id="phone-number" value={phoneNumber} onChange={setPhoneNumber} />
              </div>

              <div>
                <Label htmlFor="building">Building</Label>
                <select
                  id="building"
                  value={buildingName}
                  onChange={(event) => setBuildingName(event.target.value)}
                  className="flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Choose later</option>
                  {buildings.map((building) => (
                    <option key={building.id} value={building.name}>
                      {building.name}
                    </option>
                  ))}
                </select>
              </div>

              {error ? (
                <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
                  {error}
                </p>
              ) : null}

              <Button type="submit" size="lg" className="w-full" disabled={busy}>
                {busy ? 'Creating…' : 'Create account'}
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
            </form>
          )}

          <p className="mt-6 text-center text-[11px] text-muted-foreground">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-medium text-primary-700 hover:underline dark:text-primary-400"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
