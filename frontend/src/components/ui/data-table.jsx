import { useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from './button';
import { Skeleton } from './skeleton';
import { cn } from '../../lib/utils';

function SortIcon({ direction }) {
  if (direction === 'asc') return <ArrowUp className="ml-1 h-3 w-3" />;
  if (direction === 'desc') return <ArrowDown className="ml-1 h-3 w-3" />;
  return <ChevronsUpDown className="ml-1 h-3 w-3 opacity-50" />;
}

export function DataTable({
  columns,
  data = [],
  loading = false,
  emptyMessage = 'No data available.',
  emptyIcon: EmptyIcon,
  sortBy,
  sortOrder,
  onSort,
  totalPages,
  currentPage,
  onPageChange,
  children,
  error,
  onRetry,
  hasMore=false,
  loadingMore=false,
  onLoadMore,
}) {
  const [internalSort, setInternalSort] = useState({ key: null, direction: null });

  const sortKey = sortBy ?? internalSort.key;
  const sortDir = sortOrder ?? internalSort.direction;

  const handleSort = (key) => {
    if (onSort) {
      const next = sortDir === 'asc' ? 'desc' : sortDir === 'desc' ? null : 'asc';
      onSort(key, next);
    } else {
      setInternalSort((prev) => ({
        key,
        direction: prev.key === key
          ? prev.direction === 'asc' ? 'desc' : prev.direction === 'desc' ? null : 'asc'
          : 'asc',
      }));
    }
  };

  const sortedData = (() => {
    if (onSort || !sortKey || !sortDir) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === 'string') {
        return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
    });
  })();

  if (error && !data.length && !loading) return <div className="w-full">{children}<div className="rounded-md border p-10 text-center"><p className="text-sm text-destructive">{error}</p><Button className="mt-4" variant="outline" onClick={onRetry}>Retry</Button></div></div>;

  if (loading) {
    return (
      <div className="w-full">
        {children}
        <div className="rounded-md border">
          <table className="w-full caption-bottom text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className="h-12 px-4 text-left font-medium text-muted-foreground">
                    <Skeleton className="h-4 w-20" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className="p-4">
                      <Skeleton className="h-4 w-full max-w-[120px]" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="w-full">
        {children}
        <div className="rounded-md border">
          <div className="flex flex-col items-center justify-center py-12 text-center">
            {EmptyIcon && <EmptyIcon className="h-12 w-12 text-muted-foreground/50" />}
            <p className="mt-2 text-sm text-muted-foreground">{emptyMessage}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {children}
      <div className="rounded-md border">
        <div className="overflow-x-auto">
          <table className="w-full caption-bottom text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={cn(
                      'h-12 px-4 text-left font-medium text-muted-foreground',
                      col.sortable && 'cursor-pointer select-none hover:text-foreground',
                      col.className,
                    )}
                    onClick={col.sortable ? () => handleSort(col.key) : undefined}
                  >
                    <div className="flex items-center">
                      {col.label}
                      {col.sortable && <SortIcon direction={sortKey === col.key ? sortDir : null} />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedData.map((row, rowIdx) => (
                <tr
                  key={row.id ?? rowIdx}
                  className="border-b transition-colors hover:bg-muted/50"
                >
                  {columns.map((col) => (
                    <td key={col.key} className={cn('p-4', col.className)}>
                      {col.render ? col.render(row[col.key], row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {totalPages != null && totalPages > 1 && (
        <div className="flex items-center justify-between py-4">
          <p className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(currentPage + 1)}
              disabled={currentPage >= totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
      {hasMore && <div className="flex justify-center py-4"><Button variant="outline" onClick={onLoadMore} disabled={loadingMore}>{loadingMore?'Loading…':'Load more'}</Button></div>}
    </div>
  );
}

export function TableCell({ children, className }) {
  return <div className={cn('', className)}>{children}</div>;
}
