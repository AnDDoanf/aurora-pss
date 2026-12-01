import React, { useState } from 'react';
import { LoadingSkeleton } from './Skeleton';
import { cx } from './variants';

export function LoadingFrame({ src, ...props }) {
  return <Frame key={src} src={src} {...props} />;
}

function Frame({ src, title, className, variant = 'detail' }) {
  const [loading, setLoading] = useState(true);
  return (
    <div className={cx('relative overflow-hidden', className)}>
      {loading && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-slate-950 p-4">
          <LoadingSkeleton variant={variant} />
        </div>
      )}
      <iframe src={src} title={title} className="block h-full w-full border-0" onLoad={() => setLoading(false)} />
    </div>
  );
}
