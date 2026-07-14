import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowRight, ShoppingCart, AlertCircle } from 'lucide-react';
import FadeIn from '../../components/motion/FadeIn';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { requestService } from '../../services/requestService';
import { REQUEST_STATUS, PRODUCE_TYPES } from '../../constants';
import { formatDate } from '../../lib/utils';

export default function ClientRequestsPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await requestService.getAll({ limit: 20 });
      if (res.success) setData(Array.isArray(res.data) ? res.data : []);
      else setError(res.error?.message || 'Failed to load requests');
    } catch {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  return (
    <div>
      <section className="border-b bg-gradient-to-b from-avoca-50 to-background py-8">
        <div className="container">
          <FadeIn>
            <h1 className="text-2xl font-bold">My Requests</h1>
            <p className="mt-1 text-sm text-muted-foreground">Track the status of your product requests.</p>
          </FadeIn>
        </div>
      </section>

      <section className="py-8">
        <div className="container">
          {error && (
            <div className="mb-6 flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" /> {error}
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="py-4">
                    <div className="animate-pulse space-y-2">
                      <div className="h-4 w-32 rounded bg-muted" />
                      <div className="h-3 w-48 rounded bg-muted" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : data.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center py-16 text-center">
                <FileText className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 font-semibold">No requests yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Submit your first product request and it will appear here.
                </p>
                <Button asChild className="mt-6">
                  <Link to="/request-product">
                    Request Product <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {data.map((req) => {
                const status = REQUEST_STATUS[req.status];
                return (
                  <Card key={req.id}>
                    <CardContent className="py-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-4">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-avoca-50">
                            <ShoppingCart className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{req.company}</p>
                            <p className="text-sm text-muted-foreground">
                              {PRODUCE_TYPES.find((p) => p.value === req.produceType)?.label || req.produceType} — {req.quantity?.toLocaleString()} {req.unit}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              Ref: <span className="font-mono">{req.reference}</span> · {formatDate(req.createdAt)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {status && <Badge className={status.color}>{status.label}</Badge>}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
