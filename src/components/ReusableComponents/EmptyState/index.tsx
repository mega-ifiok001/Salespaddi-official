import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

type Props = {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
  children?: React.ReactNode;
};

/**
 * Consistent "nothing here yet" block. Pass `actionHref` for a link button,
 * or render your own action (e.g. a dialog trigger) as `children`.
 */
const EmptyState = ({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  className,
  children,
}: Props) => {
  return (
    <div
      className={cn(
        'w-full col-span-full flex flex-col items-center justify-center text-center gap-3 rounded-2xl border border-dashed border-border px-6 py-14',
        className,
      )}
    >
      {icon && (
        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
          {icon}
        </div>
      )}
      <h2 className="text-lg font-semibold text-primary">{title}</h2>
      {description && (
        <p className="text-sm text-muted-foreground max-w-md">{description}</p>
      )}
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-2 inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity"
        >
          {actionLabel}
        </Link>
      )}
      {children}
    </div>
  );
};

export default EmptyState;
