import React from 'react';
import { Badge } from './Badge';

export function CategoryBadge({ category, className = '' }) {
  if (!category) return null;

  return (
    <Badge variant="category" className={className}>
      {category}
    </Badge>
  );
}
