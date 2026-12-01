import React from 'react';
import { useTranslation } from '../../i18n/useTranslation';
import { Card } from './Card';
import { cx } from './variants';

export function Skeleton({ className }) {
  return <span aria-hidden="true" className={cx('skeleton-shape block rounded motion-safe:animate-pulse', className)} />;
}

function Lines({ count = 3 }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className={index % 3 === 2 ? 'h-3 w-3/5' : 'h-3 w-full'} />
      ))}
    </div>
  );
}

function Grid({ count, className, children }) {
  return (
    <div className={className}>
      {Array.from({ length: count }, (_, index) => <React.Fragment key={index}>{children}</React.Fragment>)}
    </div>
  );
}

function Content({ variant, count, gridClassName }) {
  switch (variant) {
    case 'catalog':
      return (
        <div className="space-y-5">
          <Skeleton className="h-10 w-full" />
          <Grid count={count ?? 4} className={gridClassName ?? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'}>
            <Card variant="outlined" className="space-y-3 p-4">
              <Skeleton className="h-52 w-full sm:h-56" />
              <Skeleton className="mx-auto h-4 w-2/3" />
              <Skeleton className="mx-auto h-3 w-2/5" />
            </Card>
          </Grid>
        </div>
      );
    case 'detail':
      return (
        <Card variant="outlined" className="space-y-6 p-4 sm:p-6">
          <div className="flex items-start gap-4">
            <Skeleton className="h-24 w-24 shrink-0 rounded-lg sm:h-32 sm:w-32" />
            <div className="flex-1 space-y-3 py-1">
              <Skeleton className="h-6 w-2/3 max-w-sm" />
              <Skeleton className="h-4 w-1/3 max-w-32" />
              <Skeleton className="h-3 w-full max-w-lg" />
            </div>
          </div>
          <Content variant="stats" count={count ?? 4} />
          <Lines />
        </Card>
      );
    case 'guide':
      return (
        <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <Card variant="outlined" className="p-4"><Lines count={6} /></Card>
          <Card variant="outlined" className="space-y-6 p-6">
            <Skeleton className="h-7 w-2/3 max-w-sm" />
            <Lines count={7} />
          </Card>
        </div>
      );
    case 'stats':
      return (
        <Grid count={count ?? 4} className={gridClassName ?? 'grid grid-cols-2 gap-3 lg:grid-cols-4'}>
          <Card variant="outlined" className="space-y-3 p-3">
            <Skeleton className="h-3 w-3/5" />
            <Skeleton className="h-6 w-2/5" />
          </Card>
        </Grid>
      );
    case 'chart':
      return (
        <Card variant="outlined" className="space-y-5 p-4">
          <Skeleton className="h-4 w-2/5 max-w-44" />
          <div className="flex h-44 items-end gap-2 border-b border-l border-slate-700 pl-3 sm:gap-4">
            {['h-1/3', 'h-2/3', 'h-1/2', 'h-3/4', 'h-2/5', 'h-3/5'].map(height => (
              <Skeleton key={height} className={`w-full rounded-t ${height}`} />
            ))}
          </div>
        </Card>
      );
    case 'builder':
    case 'training':
      return (
        <div className="grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <Card variant="outlined" className="space-y-4 p-4">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-40 w-full" />
            <Lines />
          </Card>
          <Card variant="outlined" className="space-y-4 p-4">
            {variant === 'builder' ? <Skeleton className="h-72 w-full" /> : <Lines count={9} />}
            <Skeleton className="h-9 w-28" />
          </Card>
        </div>
      );
    case 'dashboard':
      return (
        <div className="space-y-4">
          <Content variant="stats" />
          <Content variant="chart" />
          <Content variant="table" count={4} />
        </div>
      );
    case 'list':
      return (
        <Grid count={count ?? 4} className={gridClassName ?? 'space-y-2'}>
          <Card variant="outlined" className="flex min-h-14 items-center gap-3 p-3">
            <Skeleton className="h-8 w-8 shrink-0 rounded-md" />
            <div className="flex-1"><Lines count={2} /></div>
          </Card>
        </Grid>
      );
    case 'table':
      return (
        <Grid count={count ?? 5} className="divide-y divide-slate-800/40">
          <div className="grid grid-cols-4 gap-3 px-2 py-3">
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </Grid>
      );
    default:
      return <Lines count={count} />;
  }
}

export function LoadingSkeleton({ variant = 'list', page = false, className, label, count, gridClassName }) {
  const { t } = useTranslation();
  const status = label ?? t('common.loading');
  if (variant === 'inline') {
    return (
      <span data-skeleton="inline" className="inline-flex align-middle">
        <span role="status" className="sr-only">{status}</span>
        <Skeleton className={cx('h-3 w-24', className)} />
      </span>
    );
  }
  return (
    <div data-skeleton={variant} className={cx('space-y-4', className)}>
      <span role="status" className="sr-only">{status}</span>
      {page && (
        <div className="page-header">
          <div className="w-full space-y-2">
            <Skeleton className="h-7 w-2/3 max-w-64" />
            <Skeleton className="h-3 w-4/5 max-w-96" />
          </div>
        </div>
      )}
      <div aria-hidden="true"><Content variant={variant} count={count} gridClassName={gridClassName} /></div>
    </div>
  );
}
