'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { ProfilePhotoCard } from '@/components/app/profile-settings';
import { Input, Label } from '@/components/ui/field';
import { PasswordInput } from '@/components/ui/password-input';
import { usersApi } from '@/lib/api/services';
import { getStoredUser, logout } from '@/lib/api/auth';
import { roleLabels } from '@/lib/fixtrack/format';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

function messageOf(error: unknown) {
  const message = (error as { message?: string | string[] })?.message;
  return Array.isArray(message) ? message.join(', ') : message ?? 'Something went wrong.';
}

export default function RequesterSettingsPage() {
  const router = useRouter();
  const user = getStoredUser();
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber ?? '');
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) router.replace('/login');
  }, [user, router]);

  if (!user) {
    return <p className="text-sm text-muted-foreground">Redirecting to sign in…</p>;
  }

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileBusy(true);
    setProfileMessage(null);
    setProfileError(null);
    try {
      await usersApi.update(user.id, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        ...(phoneNumber.trim() ? { phoneNumber: phoneNumber.trim() } : {}),
      });
      setProfileMessage('Profile saved.');
    } catch (apiError) {
      setProfileError(messageOf(apiError));
    } finally {
      setProfileBusy(false);
    }
  };

  const savePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordBusy(true);
    setPasswordMessage(null);
    setPasswordError(null);
    try {
      await usersApi.updatePassword(user.id, { currentPassword, newPassword });
      setPasswordMessage('Password changed. Please sign in again.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (apiError) {
      setPasswordError(messageOf(apiError));
    } finally {
      setPasswordBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Settings" description="Your profile, account details and password." />

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="text-sm font-semibold text-foreground">Account</h2>
        <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">Email</dt>
            <dd className="text-foreground">{user.email}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">Role</dt>
            <dd className="text-foreground">{roleLabels[user.role]}</dd>
          </div>
        </dl>
      </section>

      <ProfilePhotoCard />

      <form onSubmit={saveProfile} className="space-y-4 rounded-xl border border-border bg-surface p-5">
        <h2 className="text-sm font-semibold text-foreground">Profile</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="firstName">First name</Label>
            <Input id="firstName" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
          </div>
          <div>
            <Label htmlFor="lastName">Last name</Label>
            <Input id="lastName" value={lastName} onChange={(event) => setLastName(event.target.value)} />
          </div>
        </div>
        <div>
          <Label htmlFor="phone">Phone number</Label>
          <Input id="phone" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} placeholder="+27821234567" />
        </div>
        {profileMessage ? <p className="text-xs text-success">{profileMessage}</p> : null}
        {profileError ? <p className="text-xs text-danger">{profileError}</p> : null}
        <div className="flex justify-end">
          <button type="submit" disabled={profileBusy} className="rounded-lg bg-primary-500 px-3 py-2 text-xs font-medium text-brandInk hover:bg-primary-400 disabled:opacity-60">
            {profileBusy ? 'Saving…' : 'Save profile'}
          </button>
        </div>
      </form>

      <form onSubmit={savePassword} className="space-y-4 rounded-xl border border-border bg-surface p-5">
        <h2 className="text-sm font-semibold text-foreground">Change password</h2>
        <div>
          <Label htmlFor="currentPassword">Current password</Label>
          <PasswordInput id="currentPassword" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
        </div>
        <div>
          <Label htmlFor="newPassword">New password</Label>
          <PasswordInput id="newPassword" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
          <p className="mt-1 text-[11px] text-muted-foreground">At least 8 characters with upper and lower case, a number and a symbol.</p>
        </div>
        {passwordMessage ? <p className="text-xs text-success">{passwordMessage}</p> : null}
        {passwordError ? <p className="text-xs text-danger">{passwordError}</p> : null}
        <div className="flex justify-end">
          <button type="submit" disabled={passwordBusy} className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-60">
            {passwordBusy ? 'Updating…' : 'Update password'}
          </button>
        </div>
      </form>

      <div className="flex items-center justify-between rounded-xl border border-border bg-surface p-5">
        <div>
          <p className="text-sm font-medium text-foreground">Notification preferences</p>
          <p className="text-xs text-muted-foreground">Choose which alerts you receive.</p>
        </div>
        <Link href="/requester/settings/notifications" className="text-xs font-medium text-primary-700 hover:underline dark:text-primary-400">
          Open
        </Link>
      </div>

      <button
        type="button"
        onClick={() => {
          logout();
          router.push('/login');
        }}
        className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs font-medium text-danger hover:bg-danger/15"
      >
        Sign out
      </button>
    </div>
  );
}
