import React from 'react';
import { SpriteFrame } from '../../components/ui/SpriteFrame';

export const guideRoomRow = 'grid min-w-0 grid-cols-1 items-start gap-4 md:grid-cols-2 md:gap-6';

export function GuideRoomDetails({ heading, spriteId, fallbackSpriteId, description }) {
  return (
    <div className="min-w-0 space-y-2">
      {heading}
      <div className="h-28 w-full max-w-[15rem]">
        <SpriteFrame spriteId={spriteId} fallbackSpriteId={fallbackSpriteId} size="full" borderless loading="lazy" />
      </div>
      {description && <p className="break-words text-sm leading-relaxed text-slate-300">{description}</p>}
    </div>
  );
}
