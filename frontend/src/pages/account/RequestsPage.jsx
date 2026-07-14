import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, FileText, Search } from 'lucide-react';
import { accountService } from '../../services/accountService';
import { PRODUCE_TYPES, REQUEST_STATUS } from '../../constants';
import { formatDate } from '../../lib/utils';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Skeleton } from '../../components/ui/skeleton';

const statuses = Object.entries(REQUEST_STATUS);
const initialFilters = { search: '', status: '', produceType: '', from: '', to: '' };
const Select = (props) => (
  <select {...props} className="h-10 rounded-md border bg-background px-3 text-sm" />
);

const displayValue = (value) => value || '—';
const displayDate = (value) => (value ? formatDate(value) : '—');

export default function RequestsPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [applied, setApplied] = useState(initialFilters);
  const [state, setState] = useState({
    items: [],
    loading: true,
    moreLoading: false,
    error: '',
    pagination: {},
  });

  const load = useCallback(async (append = false) => {
    setState((old) => ({
      ...old,
      [append ? 'moreLoading' : 'loading']: true,
      error: '',
    }));

    try {
      const result = await accountService.getRequests({
        ...applied,
        limit: 20,
        ...(append && { cursor: state.pagination.nextCursor }),
      });

      if (!result.success) throw new Error(result.error?.message);

      setState((old) => ({
        items: append ? [...old.items, ...result.data] : result.data,
        loading: false,
        moreLoading: false,
        error: '',
        pagination: result.pagination || {},
      }));
    } catch (error) {
      setState((old) => ({
        ...old,
        loading: false,
        moreLoading: false,
        error: error.message || 'Unable to load requests',
      }));
    }
  }, [applied, state.pagination.nextCursor]);

  useEffect(() => {
    load(false);
  }, [applied]); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = (event) => {
    event.preventDefault();
    setApplied({ ...filters });
  };

  const clear = () => {
    setFilters(initialFilters);
    setApplied(initialFilters);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Requests</h1>
          <p className="text-sm text-muted-foreground">
            Search and track only your product requests.
          </p>
        </div>
        <Button asChild>
          <Link to="/request-product">New request</Link>
        </Button>
      </div>

      <form
        onSubmit={apply}
        className="grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-2 lg:grid-cols-6"
      >
        <label className="relative sm:col-span-2">
          <span className="sr-only">Search</span>
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Reference or organization"
            value={filters.search}
            onChange={(event) => setFilters({ ...filters, search: event.target.value })}
          />
        </label>
        <Select
          aria-label="Status"
          value={filters.status}
          onChange={(event) => setFilters({ ...filters, status: event.target.value })}
        >
          <option value="">All statuses</option>
          {statuses.map(([value, item]) => (
            <option key={value} value={value}>{item.label}</option>
          ))}
        </Select>
        <Select
          aria-label="Produce"
          value={filters.produceType}
          onChange={(event) => setFilters({ ...filters, produceType: event.target.value })}
        >
          <option value="">All produce</option>
          {PRODUCE_TYPES.map((item) => (
            <option key={item.value} value={item.value}>{item.label}</option>
          ))}
        </Select>
        <Input
          aria-label="From date"
          type="date"
          value={filters.from}
          onChange={(event) => setFilters({ ...filters, from: event.target.value })}
        />
        <Input
          aria-label="To date"
          type="date"
          value={filters.to}
          onChange={(event) => setFilters({ ...filters, to: event.target.value })}
        />
        <div className="flex gap-2 lg:col-span-6">
          <Button type="submit" size="sm">Apply filters</Button>
          <Button type="button" variant="ghost" size="sm" onClick={clear}>Clear</Button>
        </div>
      </form>

      {state.error && (
        <div className="flex items-center justify-between gap-3 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            {state.error}
          </span>
          <Button size="sm" variant="outline" onClick={() => load(false)}>Retry</Button>
        </div>
      )}

      {state.loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((item) => <Skeleton key={item} className="h-24" />)}
        </div>
      ) : !state.items.length ? (
        <Card>
          <CardContent className="py-14 text-center">
            <FileText className="mx-auto h-10 w-10 text-muted-foreground/50" />
            <p className="mt-3 font-medium">No matching requests</p>
            <p className="text-sm text-muted-foreground">
              Try clearing your filters or submit a new request.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {state.items.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-lg border md:block">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-muted-foreground">
                <tr>
                  <th className="p-4">Reference</th>
                  <th className="p-4">Produce</th>
                  <th className="p-4">Quantity</th>
                  <th className="p-4">Packaging</th>
                  <th className="p-4">Follow-up</th>
                  <th className="p-4">Submitted</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {state.items.map((request) => (
                  <tr key={request.id} className="border-t hover:bg-muted/30">
                    <td className="p-4">
                      <Link
                        className="font-medium text-primary hover:underline"
                        to={`/account/requests/${request.id}`}
                      >
                        {request.reference}
                      </Link>
                      <p className="text-xs text-muted-foreground">{request.company}</p>
                    </td>
                    <td className="p-4">{request.produceType}</td>
                    <td className="p-4">
                      {request.quantity.toLocaleString()} {request.unit}
                    </td>
                    <td className="p-4">{displayValue(request.packagingPreference)}</td>
                    <td className="p-4">{displayDate(request.followUpDate)}</td>
                    <td className="p-4">{formatDate(request.createdAt)}</td>
                    <td className="p-4">
                      <Badge className={REQUEST_STATUS[request.status]?.color}>
                        {REQUEST_STATUS[request.status]?.label}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {state.pagination.hasMore && (
            <div className="text-center">
              <Button
                variant="outline"
                disabled={state.moreLoading}
                onClick={() => load(true)}
              >
                {state.moreLoading ? 'Loading…' : 'Load more'}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function RequestCard({ request }) {
  return (
    <Link to={`/account/requests/${request.id}`}>
      <Card>
        <CardContent className="py-4">
          <div className="flex justify-between gap-3">
            <div>
              <p className="font-medium">{request.reference}</p>
              <p className="text-sm text-muted-foreground">
                {request.produceType} · {request.quantity.toLocaleString()} {request.unit}
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                <div>
                  <dt className="text-muted-foreground">Packaging</dt>
                  <dd>{displayValue(request.packagingPreference)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Follow-up</dt>
                  <dd>{displayDate(request.followUpDate)}</dd>
                </div>
              </dl>
              <p className="mt-2 text-xs text-muted-foreground">
                Submitted {formatDate(request.createdAt)}
              </p>
            </div>
            <Badge className={`h-fit ${REQUEST_STATUS[request.status]?.color}`}>
              {REQUEST_STATUS[request.status]?.label}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
