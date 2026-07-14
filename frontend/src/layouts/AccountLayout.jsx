import { Link, NavLink, Outlet } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import ProfileMenu from '../components/account/ProfileMenu';
import NotificationBell from '../components/account/NotificationBell';
import { cn } from '../lib/utils';

const links = [{ to: '/account', label: 'Overview', end: true }, { to: '/account/requests', label: 'Requests' }, { to: '/account/notifications', label: 'Notifications' }, { to: '/account/profile', label: 'Profile' }];

export default function AccountLayout() {
  return <div className="min-h-screen bg-background">
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-2 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="AvocaFresh home"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Leaf className="h-4 w-4" /></span><span className="hidden font-display text-sm font-semibold sm:inline">AvocaFresh</span></Link>
        <nav aria-label="Account navigation" className="ml-auto flex min-w-0 items-center gap-1 overflow-x-auto">{links.map((link) => <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => cn('whitespace-nowrap rounded-md px-2 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:px-3 sm:text-sm', isActive && 'bg-muted text-foreground')}>{link.label}</NavLink>)}</nav>
        <NotificationBell className="shrink-0" /><ProfileMenu />
      </div>
    </header>
    <main className="[&>.mx-auto]:px-4 [&>.mx-auto]:py-8 sm:[&>.mx-auto]:px-6"><Outlet /></main>
  </div>;
}
