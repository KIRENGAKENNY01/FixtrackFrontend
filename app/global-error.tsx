'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(`[App] Unhandled global error: ${error.message}`, error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
          <h1 className="text-lg font-semibold">Something went wrong</h1>
          <p className="text-sm">The app could not be displayed. Check the browser console for details.</p>
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-brandInk"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
