import React, { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { buttonSizes, buttonVariants, cx } from './variants';

export const Button = forwardRef(function Button(
  { as, variant = 'primary', size, type, className, ...props },
  ref
) {
  const Element = as ?? ('to' in props ? Link : 'href' in props ? 'a' : 'button');
  return (
    <Element
      {...props}
      ref={ref}
      type={Element === 'button' ? type ?? 'button' : type}
      className={cx(buttonVariants[variant], buttonSizes[size], className)}
    />
  );
});
