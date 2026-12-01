import React, { forwardRef } from 'react';
import { cx, textElements, textVariants } from './variants';

export const Text = forwardRef(function Text({ as, variant = 'body', className, ...props }, ref) {
  const Element = as ?? textElements[variant] ?? 'span';
  return <Element {...props} ref={ref} className={cx(textVariants[variant], className)} />;
});
