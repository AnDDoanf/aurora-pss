import React, { useEffect, useRef, useState } from 'react';
import { SpriteFrame } from '../../components/ui/SpriteFrame';
import { getCrewPartSpriteId } from '../../utils/crewSprites';
import { publicUrl } from '../../utils/publicUrl';

function loadPart(spriteId) {
  const image = new Image();
  image.src = publicUrl(`/assets/sprites/${spriteId}.webp`);
  return image.decode().then(() => image);
}

export function CrewSpritePreview({ crew }) {
  const head = getCrewPartSpriteId(crew, 'Head');
  const body = getCrewPartSpriteId(crew, 'Body');
  const legs = getCrewPartSpriteId(crew, 'Leg');
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!head || !body || !legs) return;

    let cancelled = false;
    Promise.all([head, body, legs].map(loadPart)).then((parts) => {
      if (cancelled) return;

      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (!context) return;

      canvas.width = Math.max(...parts.map((part) => part.naturalWidth));
      canvas.height = parts.reduce((height, part) => height + part.naturalHeight, 0);

      let y = 0;
      for (const part of parts) {
        const x = Math.floor((canvas.width - part.naturalWidth) / 2);
        context.drawImage(part, x, y);
        y += part.naturalHeight;
      }
      setReady(true);
    }).catch(() => {
      if (!cancelled) setReady(false);
    });

    return () => { cancelled = true; };
  }, [head, body, legs]);

  return (
    <>
      <canvas
        ref={canvasRef}
        hidden={!ready}
        role="img"
        aria-label={crew.name}
        className="h-full w-full object-contain [image-rendering:pixelated]"
      />
      {!ready && (
        <SpriteFrame spriteId={crew.profileSpriteId} fallbackSpriteId={head} alt={crew.name} size="full" borderless />
      )}
    </>
  );
}
