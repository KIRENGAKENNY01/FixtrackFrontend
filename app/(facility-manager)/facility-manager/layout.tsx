import type { ReactNode } from 'react';
import { AppShell } from '@/components/app/app-shell';
import { FixtrackProvider } from '@/lib/fixtrack/store';

export default function FacilityManagerLayout({ children }: { children: ReactNode }) {
  return (
    <FixtrackProvider>
      <AppShell>{children}</AppShell>
    </FixtrackProvider>
  );
}