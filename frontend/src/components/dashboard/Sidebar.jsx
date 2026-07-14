import { Leaf, LogOut } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useRef } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/utils';
import { ProfileCircle } from '../account/ProfileMenu';
import { Button } from '../ui/button';
import { navigationForRole } from './dashboard-navigation';

const roleLabel = (role) => role?.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function Sidebar({ onNavigate, className, collapsed = false, onToggleCollapsed }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toggleTheme } = useTheme();
  const groups = navigationForRole(user?.role);
  const signOut = async () => { try { await logout(); } finally { navigate('/'); onNavigate?.(); } };

  const clickTimestamps = useRef([]);
  function handleLogoClick() {
    const now = Date.now();
    clickTimestamps.current.push(now);
    clickTimestamps.current = clickTimestamps.current.filter((t) => now - t < 2000);
    if (clickTimestamps.current.length >= 4) {
      clickTimestamps.current = [];
      toggleTheme();
    }
  }

  return <aside className={cn('flex h-full shrink-0 flex-col border-r bg-muted/20 transition-[width] duration-200 ease-out', collapsed ? 'w-[4.5rem]' : 'w-64', className)}>
    <div className={cn('flex h-16 shrink-0 items-center gap-2 border-b', collapsed ? 'justify-center px-2' : 'px-5')}>
      <button type="button" onClick={handleLogoClick} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 transition-transform hover:scale-105 active:scale-95" title="Click 4 times to toggle theme">
        <Leaf className="h-5 w-5 text-primary" />
      </button>
      {!collapsed && <div><span className="font-display text-base font-bold">AvocaFresh</span><p className="text-[11px] text-muted-foreground">Operations workspace</p></div>}
    </div>
    <nav aria-label="Dashboard navigation" className="flex-1 overflow-y-auto px-3 py-4">
      {groups.map((group) => <div key={group.label} className="mb-5 last:mb-0">
        {!collapsed && <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{group.label}</p>}
        <ul className="space-y-0.5">{group.items.map(({ to, label, icon: Icon, end }) => <li key={to}>
          <NavLink to={to} end={end} onClick={onNavigate} title={collapsed ? label : undefined} aria-label={collapsed ? label : undefined} className={({ isActive }) => cn('flex items-center rounded-md py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-avoca-50 hover:text-avoca-800 dark:hover:bg-avoca-950 dark:hover:text-avoca-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', collapsed ? 'justify-center px-2' : 'gap-3 px-3', isActive && 'bg-avoca-100/70 text-avoca-800 dark:bg-avoca-500/15 dark:text-avoca-300 shadow-sm')}>
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />{!collapsed && <span>{label}</span>}
          </NavLink>
        </li>)}</ul>
      </div>)}
    </nav>
    <div className="shrink-0 border-t p-3">
      <div className={cn('flex items-center rounded-lg p-2', collapsed ? 'justify-center' : 'gap-3')} title={collapsed ? `${user?.name} — ${roleLabel(user?.role)}` : undefined}><ProfileCircle user={user} size="h-9 w-9" />{!collapsed && <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{user?.name}</p><p className="truncate text-xs text-muted-foreground">{roleLabel(user?.role)}</p></div>}</div>
      <Button variant="ghost" size="sm" title={collapsed ? 'Sign out' : undefined} aria-label={collapsed ? 'Sign out' : undefined} className={cn('mt-1 w-full text-muted-foreground', collapsed ? 'justify-center px-2' : 'justify-start gap-3')} onClick={signOut}><LogOut className="h-4 w-4" />{!collapsed && 'Sign out'}</Button>
    </div>
  </aside>;
}
