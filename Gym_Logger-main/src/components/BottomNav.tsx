'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Activity, ClipboardList, Dumbbell, BarChart2, Settings } from 'lucide-react';

const tabs = [
  { href: '/', label: 'Workout', icon: Activity },
  { href: '/templates', label: 'Templates', icon: ClipboardList },
  { href: '/movements', label: 'Moves', icon: Dumbbell },
  { href: '/history', label: 'History', icon: BarChart2 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{
        backgroundColor: 'var(--color-glass-bg)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderTop: '1px solid var(--color-glass-border)',
      }}
    >
      <div className="mx-auto max-w-lg flex items-center justify-around px-1 pt-2 pb-1">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="flex flex-col items-center gap-0.5 px-2 py-1 relative"
              style={{
                color: isActive ? 'var(--color-accent)' : 'var(--color-text-tertiary)',
                transform: isActive ? 'scale(1.05)' : 'scale(1)',
                filter: isActive ? 'drop-shadow(0 0 6px var(--color-accent))' : 'none',
                transition: 'all 200ms var(--ease-spring)',
              }}
            >
              <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              <span
                className="font-bold tracking-wider uppercase"
                style={{ fontSize: '10px' }}
              >
                {tab.label}
              </span>
              {isActive && (
                <span
                  className="absolute -bottom-0.5 w-1 h-1 rounded-full"
                  style={{ backgroundColor: 'var(--color-accent)' }}
                />
              )}
            </Link>
          );
        })}
      </div>
      {/* iOS safe area spacer */}
      <div style={{ height: 'env(safe-area-inset-bottom)' }} />
    </nav>
  );
}
