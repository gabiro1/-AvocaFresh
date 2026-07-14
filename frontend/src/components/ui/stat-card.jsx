import { Card, CardContent } from './card';
import { cn } from '../../lib/utils';

export function StatCard({ title, value, icon: Icon, description, trend, className, iconClassName, accent = false }) {
  return (
    <Card className={cn('relative overflow-hidden transition-shadow hover:shadow-md', accent && 'border-primary/20 bg-gradient-to-br from-primary/5 to-transparent', className)}>
      {accent && <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/5 blur-2xl" aria-hidden="true" />}
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{title}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight">{value ?? '—'}</p>
            {(description || trend != null) && (
              <p className="mt-1.5 text-xs text-muted-foreground">
                {trend != null && (
                  <span className={cn('font-semibold', trend > 0 && 'text-green-600 dark:text-green-400', trend < 0 && 'text-red-600 dark:text-red-400')}>
                    {trend > 0 ? '+' : ''}{trend}%
                  </span>
                )}
                {description && <span className="ml-1">{description}</span>}
              </p>
            )}
          </div>
          {Icon && (
            <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10', iconClassName)}>
              <Icon className="h-5 w-5 text-primary" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
