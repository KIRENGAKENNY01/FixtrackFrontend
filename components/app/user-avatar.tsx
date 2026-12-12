'use client';

import { useEffect, useState } from 'react';
import { fetchImageObjectUrl, profileImagePath } from '@/lib/api/files';
import { cn } from '@/lib/utils';

/**
 * The account photo, falling back to initials. The image endpoint needs the
 * bearer token, so it is fetched as a blob and shown from an object URL.
 */
export function UserAvatar({
  userId,
  firstName,
  lastName,
  profileImage,
  size = 36,
  className,
}: {
  userId: string;
  firstName: string;
  lastName: string;
  profileImage?: string | null;
  size?: number;
  className?: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const initials = `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase() || '?';

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    if (profileImage) {
      void fetchImageObjectUrl(profileImagePath(userId)).then((next) => {
        if (cancelled) {
          if (next) URL.revokeObjectURL(next);
          return;
        }
        objectUrl = next;
        setUrl(next);
      });
    } else {
      setUrl(null);
    }

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [userId, profileImage]);

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-500/10 text-[11px] font-semibold text-primary-700 dark:text-primary-400',
        className,
      )}
      style={{ width: size, height: size }}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={`${firstName} ${lastName}`} className="h-full w-full object-cover" />
      ) : (
        initials
      )}
    </span>
  );
}
