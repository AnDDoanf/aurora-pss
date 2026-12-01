import React, { forwardRef } from 'react';
import { badgeVariants, cx } from './variants';

export const Badge = forwardRef(function Badge(
  { as: Element = 'span', variant = 'category', className, ...props },
  ref
) {
  return <Element {...props} ref={ref} className={cx(badgeVariants[variant], className)} />;
});
