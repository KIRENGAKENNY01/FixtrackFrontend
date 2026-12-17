'use client';

import { useEffect } from 'react';

/**
 * Logs uncaught errors and unhandled promise rejections in the browser.
 * Renders nothing.
 */
export function ClientErrorLogger() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      console.error(
        `[Global] Uncaught error: ${event.message} (${event.filename}:${event.lineno}:${event.colno})`,
        event.error ?? event,
      );
    };

    const onRejection = (event: PromiseRejectionEvent) => {
      console.error('[Global] Unhandled promise rejection:', event.reason);
    };

    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

  return null;
}
