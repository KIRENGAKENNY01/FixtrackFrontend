import type { ComponentType } from 'react';
import { Card } from './card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: ComponentType<{ className?: string }>;
  tone?: 'default' | 'accent' | 'warning' | 'danger' | 'success';
}

const tones = {
  default: 'text-muted-foreground',
  accent: 'text-primary-700 dark:text-primary-400',
  warning: 'text-warning',
  danger: 'text-danger',
  success: 'text-success',
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'default',
}: StatCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <Icon className={cn('h-4 w-4 shrink-0', tones[tone])} />
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </Card>
  );
}
