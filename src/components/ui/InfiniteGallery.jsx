import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../../i18n/useTranslation';

export function InfiniteGallery({ items, renderItem, className, batchSize = 24, emptyContent }) {
  const { t } = useTranslation();
  const [visibleCount, setVisibleCount] = useState(batchSize);
  const loadMoreRef = useRef(null);
  const hasMore = visibleCount < items.length;

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!hasMore || !sentinel || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      setVisibleCount((count) => Math.max(count, visibleCount + batchSize));
    }, { rootMargin: '0px 0px 360px 0px' });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [batchSize, hasMore, visibleCount]);

  return (
    <>
      <div className={className}>
        {items.length > 0 ? items.slice(0, visibleCount).map(renderItem) : emptyContent}
      </div>
      {hasMore && (
        <div ref={loadMoreRef} className="flex justify-center py-4">
          <button
            type="button"
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            onClick={() => setVisibleCount((count) => Math.max(count, visibleCount + batchSize))}
          >
            {t('common.loadMore')}
          </button>
        </div>
      )}
    </>
  );
}
