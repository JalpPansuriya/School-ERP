import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { NAV_ITEMS } from './navItems';
import type { Role } from '@/types';

export interface NavListProps {
  role: Role;
  onNavigate?: () => void;
}

export function NavList({ role, onNavigate }: NavListProps) {
  const main = NAV_ITEMS.filter((item) => item.group === 'main' && item.roles.includes(role));
  const secondary = NAV_ITEMS.filter(
    (item) => item.group === 'secondary' && item.roles.includes(role),
  );

  const renderItem = (item: (typeof NAV_ITEMS)[number]) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.id}
        to={item.to}
        onClick={onNavigate}
        className={({ isActive }) =>
          cn('nav-link relative', isActive && 'nav-link-active')
        }
      >
        {({ isActive }) => (
          <>
            <span
              className={cn(
                'absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary-600 transition-opacity',
                isActive ? 'opacity-100' : 'opacity-0',
              )}
            />
            <Icon className="h-5 w-5 shrink-0" strokeWidth={2} />
            <span className="truncate">{item.label}</span>
          </>
        )}
      </NavLink>
    );
  };

  return (
    <nav className="flex flex-col gap-1">
      {main.map(renderItem)}
      {secondary.length > 0 ? (
        <>
          <div className="my-4 h-px bg-ink-100" />
          {secondary.map(renderItem)}
        </>
      ) : null}
    </nav>
  );
}
