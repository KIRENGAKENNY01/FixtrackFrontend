'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOutIcon, UploadIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserAvatar } from '@/components/app/user-avatar';
import { fetchCurrentUser, getStoredUser, logout } from '@/lib/api/auth';
import { MAX_IMAGE_BYTES, validateImage } from '@/lib/api/files';
import { usersApi } from '@/lib/api/services';
import type { PublicUser } from '@/lib/api/types';

/** Shows the account photo and replaces it through the profile-image endpoint. */
export function ProfilePhotoCard({ description = 'Shown in the sidebar and on your profile.' }: { description?: string }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  const choose = (files: FileList | null) => {
    setSaved(false);
    setError(null);
    const next = files?.[0];
    if (!next) return;
    const problem = validateImage(next);
    if (problem) {
      setError(problem);
      return;
    }
    setFile(next);
    setPreview(URL.createObjectURL(next));
  };

  const save = async () => {
    if (!file || !user) return;
    setBusy(true);
    setError(null);
    try {
      await usersApi.uploadProfileImage(user.id, file);
      const updated = await fetchCurrentUser();
      if (updated) setUser(updated);
      setFile(null);
      setPreview(null);
      if (inputRef.current) inputRef.current.value = '';
      setSaved(true);
    } catch (apiError) {
      const message = (apiError as { message?: string | string[] })?.message;
      setError(Array.isArray(message) ? message.join(', ') : message ?? 'Could not upload the photo.');
    } finally {
      setBusy(false);
    }
  };

  if (!user) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile photo</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-4">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="New profile photo preview" className="h-16 w-16 rounded-full border border-border object-cover" />
          ) : (
            <UserAvatar
              userId={user.id}
              firstName={user.firstName}
              lastName={user.lastName}
              profileImage={user.profileImage}
              size={64}
            />
          )}
          <div className="space-y-2">
            <label
              htmlFor="profile-photo"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <UploadIcon className="h-4 w-4" />
              Choose photo
            </label>
            <input
              ref={inputRef}
              id="profile-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(event) => choose(event.target.files)}
            />
            <p className="text-[11px] text-muted-foreground">
              JPEG, PNG or WebP, up to {Math.round(MAX_IMAGE_BYTES / (1024 * 1024))} MB.
            </p>
          </div>
        </div>

        {file ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void save()}
              disabled={busy}
              className="rounded-lg bg-primary-500 px-3 py-2 text-xs font-medium text-brandInk transition-colors hover:bg-primary-400 disabled:opacity-60"
            >
              {busy ? 'Saving…' : 'Save photo'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (preview) URL.revokeObjectURL(preview);
                setPreview(null);
                setFile(null);
                if (inputRef.current) inputRef.current.value = '';
              }}
              className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        ) : null}

        {saved ? <p className="text-xs text-success">Your photo was updated.</p> : null}
        {error ? <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p> : null}
      </CardContent>
    </Card>
  );
}

/** Ends the session with the shared logout helper and returns to the login page. */
export function LogoutCard() {
  const router = useRouter();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign out</CardTitle>
        <CardDescription>End this session on this device.</CardDescription>
      </CardHeader>
      <CardContent>
        <button
          type="button"
          onClick={() => {
            logout();
            router.replace('/login');
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs font-medium text-danger transition-colors hover:bg-danger/20"
        >
          <LogOutIcon className="h-4 w-4" />
          Logout
        </button>
      </CardContent>
    </Card>
  );
}
