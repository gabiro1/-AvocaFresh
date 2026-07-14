import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, FileText, Plus, RefreshCw } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { accountService } from '../../services/accountService';
import { REQUEST_STATUS } from '../../constants';
import { formatDate } from '../../lib/utils';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';

const humanize = (value) => value?.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (x) => x.toUpperCase());

export default function OverviewPage() {
  const { user } = useAuth();
  const [state, setState] = useState({ loading: true, error: '', profile: null, requests: [], unread: 0 });
  const load = useCallback(async () => {
    setState((old) => ({ ...old, loading: true, error: '' }));
    try {
      const [profile, overview] = await Promise.all([
        accountService.getProfile(), accountService.getOverview(),
      ]);
      if (![profile, overview].every((r) => r.success)) throw new Error([profile, overview].find((r) => !r.success)?.error?.message);
      setState({ loading: false, error: '', profile: profile.data, requests: overview.data.recentRequests, counts: overview.data.counts });
    } catch (error) { setState((old) => ({ ...old, loading: false, error: error.message || 'Unable to load your account' })); }
  }, []);
  useEffect(() => { load(); }, [load]);
  if (state.loading) return <div className="mx-auto max-w-6xl space-y-6"><Skeleton className="h-28 w-full" /><div className="grid gap-4 sm:grid-cols-3">{[1,2,3].map((x) => <Skeleton key={x} className="h-28" />)}</div><Skeleton className="h-56" /></div>;
  if (state.error) return <div className="mx-auto max-w-6xl"><Card><CardContent className="flex flex-col items-center py-12 text-center"><p className="font-medium">We couldn’t load your account</p><p className="mt-1 text-sm text-muted-foreground">{state.error}</p><Button className="mt-4" variant="outline" onClick={load}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button></CardContent></Card></div>;
  const counts = state.counts;
  return <div className="mx-auto max-w-6xl space-y-6">
    <div className="flex flex-col gap-4 rounded-xl bg-gradient-to-r from-avoca-50 to-background p-6 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm text-muted-foreground">Welcome back</p><h1 className="text-2xl font-bold">{state.profile?.name || user?.name}</h1><p className="mt-1 text-sm text-muted-foreground">{humanize(state.profile?.clientProfile?.clientType)}{state.profile?.customer?.company ? ` · ${state.profile.customer.company}` : ''}</p></div><Button asChild><Link to="/request-product"><Plus className="mr-2 h-4 w-4" />Request AvocaFresh</Link></Button></div>
    <div className="grid gap-4 sm:grid-cols-4"><Card><CardContent className="pt-6"><p className="text-sm text-muted-foreground">All requests</p><p className="mt-1 text-3xl font-bold">{counts.total}</p></CardContent></Card><Card><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Active requests</p><p className="mt-1 text-3xl font-bold">{counts.active}</p></CardContent></Card><Card><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Fulfilled</p><p className="mt-1 text-3xl font-bold">{counts.fulfilled}</p></CardContent></Card><Card><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Unread notifications</p><p className="mt-1 text-3xl font-bold">{counts.unreadNotifications}</p></CardContent></Card></div>
    <Card><CardHeader className="flex-row items-center justify-between"><CardTitle>Recent requests</CardTitle><Button asChild variant="ghost" size="sm"><Link to="/account/requests">View all</Link></Button></CardHeader><CardContent>{state.requests.length ? <div className="divide-y">{state.requests.slice(0,5).map((request) => <Link key={request.id} to={`/account/requests/${request.id}`} className="flex items-center justify-between gap-3 py-4 hover:text-primary"><div className="min-w-0"><p className="truncate font-medium">{request.reference}</p><p className="text-sm text-muted-foreground">{humanize(request.produceType)} · {formatDate(request.createdAt)}</p></div><Badge className={REQUEST_STATUS[request.status]?.color}>{REQUEST_STATUS[request.status]?.label}</Badge></Link>)}</div> : <div className="py-10 text-center"><FileText className="mx-auto h-9 w-9 text-muted-foreground/50" /><p className="mt-3 font-medium">No requests yet</p><p className="text-sm text-muted-foreground">Your submitted product requests will appear here.</p></div>}</CardContent></Card>
    <Link className="sr-only" to="/account/notifications"><Bell />Notifications</Link>
  </div>;
}
