import { useCallback, useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { selfService } from '../../services/selfService';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../lib/utils';
import { isSafeDashboardActionUrl } from '../../lib/dashboardRoutes';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';

export default function StaffNotificationsPage() {
  const [state, setState] = useState({ loading: true, moreLoading: false, error: '', items: [], pagination: {} });
  const [reading, setReading] = useState(null);
  const [all, setAll] = useState(false);
  const { refresh } = useNotifications();
  const { user } = useAuth();
  const load = useCallback(async (append = false) => {
    setState((value) => ({ ...value, [append ? 'moreLoading' : 'loading']: true, error: '' }));
    try {
      const response = await selfService.getNotifications({ limit: 20, ...(append && { cursor: state.pagination.nextCursor }) });
      if (!response.success) throw new Error(response.error?.message);
      setState((value) => ({ loading: false, moreLoading: false, error: '', items: append ? [...value.items, ...response.data] : response.data, pagination: response.pagination || {} }));
    } catch (error) { setState((value) => ({ ...value, loading: false, moreLoading: false, error: error.message || 'Unable to load notifications' })); }
  }, [state.pagination.nextCursor]);
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const read = async (item) => {
    if (item.isRead || reading) return;
    setReading(item.id);
    try {
      const response = await selfService.markNotificationRead(item.id);
      if (!response.success) throw new Error(response.error?.message);
      setState((value) => ({ ...value, items: value.items.map((notification) => notification.id === item.id ? { ...notification, isRead: true } : notification) }));
      await refresh();
    } catch (error) { toast.error(error.message || 'Unable to mark as read'); } finally { setReading(null); }
  };
  const readAll = async () => {
    setAll(true);
    try {
      const response = await selfService.markAllNotificationsRead();
      if (!response.success) throw new Error(response.error?.message);
      setState((value) => ({ ...value, items: value.items.map((notification) => ({ ...notification, isRead: true })) }));
      await refresh();
    } catch (error) { toast.error(error.message || 'Unable to mark all as read'); } finally { setAll(false); }
  };
  return <div className="mx-auto max-w-3xl space-y-6">
    <div className="flex items-end justify-between gap-3"><div><h1 className="text-2xl font-bold">Notifications</h1><p className="text-sm text-muted-foreground">Updates associated with your staff account.</p></div>{state.items.some((item) => !item.isRead) && <Button size="sm" variant="outline" disabled={all || !!reading} onClick={readAll}>{all ? 'Updating…' : 'Mark all read'}</Button>}</div>
    {state.error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{state.error} <Button variant="ghost" size="sm" onClick={() => load()}>Retry</Button></div>}
    {state.loading ? <Skeleton className="h-36" /> : !state.items.length ? <Card><CardContent className="py-14 text-center"><Bell className="mx-auto h-10 w-10 text-muted-foreground/50" /><p className="mt-3 font-medium">No notifications</p></CardContent></Card> : <div className="space-y-3">
      {state.items.map((item) => <Card key={item.id} className={!item.isRead ? 'border-primary/30' : ''}><CardContent className="py-4"><p className="font-medium">{item.title}</p><p className="text-sm text-muted-foreground">{item.message}</p><p className="mt-2 text-xs text-muted-foreground">{formatDate(item.createdAt)}</p><div className="mt-2 flex gap-3">{isSafeDashboardActionUrl(item.actionUrl, user?.role) && <Link to={item.actionUrl} onClick={() => read(item)} className="text-sm font-medium text-primary">View update</Link>}{!item.isRead && <button disabled={reading === item.id || all} onClick={() => read(item)} className="text-sm text-muted-foreground disabled:opacity-50">{reading === item.id ? 'Updating…' : 'Mark read'}</button>}</div></CardContent></Card>)}
      {state.pagination.hasMore && <div className="text-center"><Button variant="outline" disabled={state.moreLoading} onClick={() => load(true)}>{state.moreLoading ? 'Loading…' : 'Load more'}</Button></div>}
    </div>}
  </div>;
}
