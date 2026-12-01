import React, { forwardRef } from 'react';
import { cx, dropdownVariants } from './variants';

const panelVariants = {
  menu: 'nav-dropdown-enter rounded-lg border border-slate-800/40 bg-slate-950 p-2 shadow-2xl',
  popover: 'rounded-lg bg-slate-950 p-2 shadow-2xl',
};

export const Dropdown = forwardRef(function Dropdown({ variant = 'default', className, ...props }, ref) {
  return <select {...props} ref={ref} className={cx(dropdownVariants[variant], className)} />;
});

export const DropdownPanel = forwardRef(function DropdownPanel({ variant = 'menu', className, ...props }, ref) {
  return <div {...props} ref={ref} className={cx(panelVariants[variant], className)} />;
});
