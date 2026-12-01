import React, { forwardRef } from 'react';
import { cardVariants, cx } from './variants';

export const Card = forwardRef(function Card(
  { as: Element = 'div', variant = 'default', className, ...props },
  ref
) {
  return <Element {...props} ref={ref} className={cx(cardVariants[variant], className)} />;
});
