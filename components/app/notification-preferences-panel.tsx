'use client';

import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/app/skeletons';
import { notificationPreferencesApi } from '@/lib/api/services';
import type { NotificationPreference } from '@/lib/api/types';

function errorMessage(error: unknown) {
  const message = (error as { message?: string | string[] })?.message;
  if (Array.isArray(message)) return message.join(', ');
  return message ?? 'Something went wrong.';
}

function typeLabel(type: string) {
  return type.toLowerCase().replace(/_/g, ' ');
}

/** Reads and writes the caller's own notification preferences. */
export function NotificationPreferencesPanel() {
  const [preferences, setPreferences] = useState<NotificationPreference[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    notificationPreferencesApi
      .getAll()
      .then((response) => {
        if (!cancelled) setPreferences(response.data.data ?? []);
      })
      .catch((apiError) => {
        if (!cancelled) setError(errorMessage(apiError));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggle = (type: NotificationPreference['type'], channel: 'inApp' | 'email') => {
    setPreferences((current) =>
      current.map((preference) =>
        preference.type === type ? { ...preference, [channel]: !preference[channel] } : preference,
      ),
    );
    setMessage(null);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const response = await notificationPreferencesApi.update(
        preferences.map(({ type, inApp, email }) => ({ type, inApp, email })),
      );
      setPreferences(response.data.data ?? []);
      setMessage('Preferences saved.');
    } catch (apiError) {
      setError(errorMessage(apiError));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left">
          <thead>
            <tr className="h-11 border-b border-border bg-surface-inset text-[12px] font-medium text-muted-foreground">
              <th className="px-3.5">Notification</th>
              <th className="px-3.5">In-app</th>
              <th className="px-3.5">Email</th>
            </tr>
          </thead>
          <tbody>
            {preferences.map((preference) => (
              <tr key={preference.type} className="border-b border-border last:border-0">
                <td className="px-3.5 py-2.5 text-[13px] capitalize text-foreground">{typeLabel(preference.type)}</td>
                <td className="px-3.5 py-2.5">
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={preference.inApp}
                      onChange={() => toggle(preference.type, 'inApp')}
                      className="rounded border-border"
                    />
                    {preference.inApp ? 'On' : 'Off'}
                  </label>
                </td>
                <td className="px-3.5 py-2.5">
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={preference.email}
                      onChange={() => toggle(preference.type, 'email')}
                      className="rounded border-border"
                    />
                    {preference.email ? 'On' : 'Off'}
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {error ? (
        <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p>
      ) : null}
      {message ? <p className="text-xs text-success">{message}</p> : null}

      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving || preferences.length === 0}
          onClick={() => void save()}
          className="rounded-lg bg-primary-500 px-3 py-2 text-xs font-medium text-brandInk transition-colors hover:bg-primary-400 disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save preferences'}
        </button>
      </div>
    </div>
  );
}
