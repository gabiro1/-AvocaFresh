import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../context/NotificationContext';
import { Button } from '../ui/button';

export default function NotificationBell({ className }) {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  if (!user) return null;
  const to = user.role === 'CLIENT' ? '/account/notifications' : '/dashboard/notifications';
  return <Button variant="ghost" size="icon" asChild className={className}>
    <Link to={to} aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'} className="relative">
      <Bell className="h-5 w-5" />
      {unreadCount > 0 && <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-destructive px-1 text-center text-[10px] font-bold leading-4 text-destructive-foreground">{unreadCount > 99 ? '99+' : unreadCount}</span>}
    </Link>
  </Button>;
}
