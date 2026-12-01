import React, { forwardRef } from 'react';
import { cx, inputVariants, searchVariants } from './variants';

export const Input = forwardRef(function Input(
  { as: Element = 'input', variant = 'default', className, ...props },
  ref
) {
  return <Element {...props} ref={ref} className={cx(inputVariants[variant], className)} />;
});

export const SearchInput = forwardRef(function SearchInput(
  { variant = 'default', type = 'search', className, ...props },
  ref
) {
  return <Input {...props} ref={ref} type={type} variant="unstyled" className={cx(searchVariants[variant], className)} />;
});
