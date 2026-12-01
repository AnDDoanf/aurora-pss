import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../../i18n/useTranslation';
import { Button } from './Button';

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
          <Button variant="secondary" size="large"
            type="button"
            className="text-xs font-semibold"
            onClick={() => setVisibleCount((count) => Math.max(count, visibleCount + batchSize))}
          >
            {t('common.loadMore')}
          </Button>
        </div>
      )}
    </>
  );
}
