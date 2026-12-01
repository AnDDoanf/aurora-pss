import React, { useState } from 'react';
import { cx } from './variants';

export function LoadingImage({ src, ...props }) {
  return <Image key={src} src={src} {...props} />;
}

function Image({ src, className, onLoad, onError, ...props }) {
  const [loading, setLoading] = useState(Boolean(src));
  return (
    <img {...props} src={src}
      className={cx(className, loading && 'skeleton-shape text-transparent motion-safe:animate-pulse')}
      onLoad={event => {
        setLoading(false);
        onLoad?.(event);
      }}
      onError={event => {
        setLoading(false);
        onError?.(event);
      }}
    />
  );
}
