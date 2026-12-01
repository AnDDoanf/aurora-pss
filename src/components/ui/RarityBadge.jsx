import React from 'react';
import { Badge } from './Badge';
import { cx } from './variants';

const RARITY_STYLES = {
  Common: 'text-gray-400 bg-gray-400/15',
  Elite: 'text-white bg-white/15',
  Unique: 'text-blue-500 bg-blue-500/15',
  Epic: 'text-purple-500 bg-purple-500/15',
  Hero: '!text-amber-400 bg-amber-400/15',
  Special: '!text-yellow-300 bg-yellow-300/15',
  Legendary: 'text-orange-500 bg-orange-500/15',
  Legend: 'text-orange-500 bg-orange-500/15'
};

export function RarityBadge({ rarity = 'Common', className = '' }) {
  const tier = Object.hasOwn(RARITY_STYLES, rarity) ? rarity : 'Common';
  const rarityKey = tier === 'Legend' ? 'legendary' : tier.toLowerCase();

  return (
    <Badge variant="rarity" data-rarity={rarityKey} className={cx(RARITY_STYLES[tier], className)}>
      {rarity}
    </Badge>
  );
}
