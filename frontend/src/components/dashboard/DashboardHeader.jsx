import { useCallback, useEffect, useState } from 'react';
import { Menu, Search, Command, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Button } from '../ui/button';
import ProfileMenu from '../account/ProfileMenu';
import NotificationBell from '../account/NotificationBell';
import CommandPalette from './CommandPalette';
import ThemeToggle from '../ui/ThemeToggle';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../lib/utils';

export default function DashboardHeader({ onOpenNavigation, collapsed, onToggleCollapsed }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [paletteOpen, setPaletteOpen] = useState(false);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  useEffect(() => {
    function handler(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    }
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const section = pathname === '/dashboard' ? 'Overview' : pathname.split('/').filter(Boolean).at(-1).replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b bg-background/95 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open dashboard navigation" aria-haspopup="dialog" onClick={onOpenNavigation}>
          <Menu className="h-5 w-5" />
        </Button>
        {onToggleCollapsed && (
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:inline-flex"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={onToggleCollapsed}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </Button>
        )}
        <div className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Dashboard</span><span aria-hidden="true"> / </span>{section}</div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={openPalette}
          className="hidden items-center gap-2 rounded-lg border bg-muted/50 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted sm:flex"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="min-w-[120px] text-left">Search...</span>
          <kbd className="pointer-events-none ml-4 flex h-5 select-none items-center gap-0.5 rounded border bg-background px-1.5 text-[10px] font-medium text-muted-foreground">
            <Command className="h-2.5 w-2.5" />K
          </kbd>
        </button>
        <Button variant="ghost" size="icon" className="sm:hidden" aria-label="Search" onClick={openPalette}>
          <Search className="h-5 w-5" />
        </Button>
        <ThemeToggle />
        <NotificationBell />
        <ProfileMenu />
      </div>
      <CommandPalette open={paletteOpen} onClose={closePalette} userRole={user?.role} />
    </header>
  );
}
