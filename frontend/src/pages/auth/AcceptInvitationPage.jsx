import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../services/api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';

export default function AcceptInvitationPage() {
  const { token } = useParams(); const [invite, setInvite] = useState(); const [error, setError] = useState(); const [password, setPassword] = useState(''); const [done, setDone] = useState(false); const [pending, setPending] = useState(false);
  useEffect(() => { api.get(`/auth/invitations/${token}`).then((r) => r.success ? setInvite(r.data) : setError(r.error?.message || 'Invitation is unavailable')); }, [token]);
  async function submit(e) { e.preventDefault(); setPending(true); const r = await api.post(`/auth/invitations/${token}/accept`, { password }); setPending(false); if (r.success) { setDone(true); toast.success('Account activated'); } else setError(r.error?.message || 'Could not activate account'); }
  return <main className="flex min-h-screen items-center justify-center bg-muted/30 p-4"><Card className="w-full max-w-md"><CardHeader><CardTitle>Activate staff account</CardTitle></CardHeader><CardContent>{error ? <p className="text-sm text-destructive">{error}</p> : done ? <div className="space-y-4"><p>Your account is active.</p><Button asChild><Link to="/login">Sign in</Link></Button></div> : !invite ? <p>Checking invitation…</p> : <form className="space-y-4" onSubmit={submit}><p className="text-sm">Welcome {invite.name}. You were invited as {invite.role.replaceAll('_', ' ')}.</p><Input type="password" autoComplete="new-password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="At least 12 characters" required/><p className="text-xs text-muted-foreground">Use upper and lowercase letters, a number, and a special character.</p><Button className="w-full" disabled={pending}>{pending ? 'Activating…' : 'Activate account'}</Button></form>}</CardContent></Card></main>;
}
