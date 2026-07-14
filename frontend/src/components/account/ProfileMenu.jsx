import { Bell, FileBarChart, FileText, LayoutDashboard, LogOut, Settings, ShoppingCart, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';

const KNOWN_STAFF = ['OPERATIONS', 'QUALITY_CONTROL', 'SALES', 'IMPACT_MANAGER'];
const initialsFor = (name) => name?.trim().split(/\s+/).map((part) => part[0]).join('').toUpperCase().slice(0, 2) || '?';
const humanize = (value) => value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());

function ProfileCircle({ user, size = 'h-9 w-9' }) {
  return <span className={`flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-sm font-semibold text-primary-foreground`}>{user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" /> : initialsFor(user?.name)}</span>;
}

function menuFor(role) {
  if (role === 'CLIENT') return [['Account Overview', '/account', LayoutDashboard], ['My Profile', '/account/profile', User], ['My Product Requests', '/account/requests', FileText], ['Request AvocaFresh', '/request-product', ShoppingCart], ['Notifications', '/account/notifications', Bell]];
  if (role === 'EXECUTIVE') return [['Open Executive Dashboard', '/dashboard', LayoutDashboard], ['My Profile', '/dashboard/profile', User], ['Notifications', '/dashboard/notifications', Bell], ['Reports', '/dashboard/impact', FileBarChart]];
  if (role === 'ADMIN') return [['Open Dashboard', '/dashboard', LayoutDashboard], ['My Profile', '/dashboard/profile', User], ['Notifications', '/dashboard/notifications', Bell], ['System Settings', '/dashboard/settings', Settings]];
  if (KNOWN_STAFF.includes(role)) return [['Open Dashboard', '/dashboard', LayoutDashboard], ['My Profile', '/dashboard/profile', User], ['Notifications', '/dashboard/notifications', Bell]];
  return [];
}

function roleSubtitle(user) {
  if (user.role === 'CLIENT') return [user.clientProfile?.clientType ? humanize(user.clientProfile.clientType) : '', user.customer?.company].filter(Boolean).join(' / ');
  if (user.role === 'ADMIN') return 'Administrator';
  if (user.role === 'EXECUTIVE') return 'Executive';
  return KNOWN_STAFF.includes(user.role) ? humanize(user.role) : '';
}

export default function ProfileMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  const links = menuFor(user.role);
  const signOut = async () => { try { await logout(); } catch { /* Local session clears in AuthContext. */ } navigate('/'); };

  return <DropdownMenu>
    <DropdownMenuTrigger asChild><button type="button" aria-label="Open profile menu" className="rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"><ProfileCircle user={user} /></button></DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-[min(18rem,calc(100vw-1rem))]">
      <DropdownMenuLabel className="font-normal"><div className="flex items-center gap-3 py-1"><ProfileCircle user={user} size="h-10 w-10" /><div className="min-w-0"><p className="truncate font-medium">{user.name}</p>{roleSubtitle(user) && <p className="truncate text-xs text-muted-foreground">{roleSubtitle(user)}</p>}<p className="truncate text-xs text-muted-foreground">{user.email}</p></div></div></DropdownMenuLabel>
      {links.length > 0 && <><DropdownMenuSeparator />{links.map(([label, to, Icon]) => <DropdownMenuItem key={label} onSelect={() => navigate(to)}><Icon className="h-4 w-4" />{label}</DropdownMenuItem>)}</>}
      <DropdownMenuSeparator /><DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={signOut}><LogOut className="h-4 w-4" />Sign Out</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>;
}

export { ProfileCircle };
