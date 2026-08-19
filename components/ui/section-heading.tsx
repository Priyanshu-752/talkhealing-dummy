import * as React from 'react';
import { cn } from '@/lib/utils';

type SectionHeadingProps = {
  title: string;
  description?: string;
  right?: React.ReactNode;
  className?: string;
};

export function SectionHeading({ title, description, right, className }: SectionHeadingProps) {
  return (
    <div className={cn('mb-5 flex flex-wrap items-end justify-between gap-3', className)}>
      <div>
        <h2 className="text-[27px] font-bold tracking-[-0.04em] text-ink">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {right}
    </div>
  );
}
