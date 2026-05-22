'use client';

import { ReactNode } from 'react';

export function SkeletonCard() {
  return (
    <div
      className="rounded-2xl p-4"
      style={{ backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)' }}
    >
      <div className="skeleton h-5 w-3/4 mb-3 rounded-lg" />
      <div className="skeleton h-4 w-1/2 mb-2 rounded-lg" />
      <div className="skeleton h-4 w-2/3 rounded-lg" />
    </div>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function StaggeredList({ children }: { children: ReactNode[] | ReactNode }) {
  const items = Array.isArray(children) ? children : [children];
  return (
    <>
      {items.map((child, i) => (
        <div
          key={i}
          className="animate-stagger-in"
          style={{ animationDelay: `${i * 50}ms`, opacity: 0 }}
        >
          {child}
        </div>
      ))}
    </>
  );
}
