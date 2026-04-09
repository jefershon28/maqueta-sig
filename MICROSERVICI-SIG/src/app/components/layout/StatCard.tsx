import type { ReactNode } from 'react';
import { cn } from '../ui/utils';

type StatCardProps = {
  label: string;
  value: ReactNode;
  className?: string;
  tone?: 'neutral' | 'red' | 'yellow' | 'green';
};

const toneStyles: Record<NonNullable<StatCardProps['tone']>, string> = {
  neutral: 'from-muted/80 to-muted border-border',
  red: 'from-red-50 to-red-100/80 border-red-200/80 dark:from-red-950/40 dark:to-red-900/20 dark:border-red-900/50',
  yellow:
    'from-amber-50 to-amber-100/80 border-amber-200/80 dark:from-amber-950/40 dark:to-amber-900/20 dark:border-amber-900/50',
  green:
    'from-emerald-50 to-emerald-100/80 border-emerald-200/80 dark:from-emerald-950/40 dark:to-emerald-900/20 dark:border-emerald-900/50',
};

const labelTone: Record<NonNullable<StatCardProps['tone']>, string> = {
  neutral: 'text-muted-foreground',
  red: 'text-red-800 dark:text-red-200',
  yellow: 'text-amber-800 dark:text-amber-200',
  green: 'text-emerald-800 dark:text-emerald-200',
};

const valueTone: Record<NonNullable<StatCardProps['tone']>, string> = {
  neutral: 'text-foreground',
  red: 'text-red-950 dark:text-red-50',
  yellow: 'text-amber-950 dark:text-amber-50',
  green: 'text-emerald-950 dark:text-emerald-50',
};

export function StatCard({ label, value, className, tone = 'neutral' }: StatCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border bg-gradient-to-br p-4 shadow-sm transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md',
        toneStyles[tone],
        className,
      )}
    >
      <div className={cn('mb-1 text-xs font-medium sm:text-sm', labelTone[tone])}>{label}</div>
      <div className={cn('text-xl font-semibold tracking-tight sm:text-2xl', valueTone[tone])}>
        {value}
      </div>
    </div>
  );
}
