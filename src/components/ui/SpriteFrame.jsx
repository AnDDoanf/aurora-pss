import React, { useState } from 'react';
import { ImageOff, Sparkles } from 'lucide-react';
import { publicUrl } from '../../utils/publicUrl';
import { loadSpritesMap } from '../../utils/spriteUtils';

export function SpriteFrame({
  spriteId,
  fallbackSpriteId,
  ...props
}) {
  return <SpriteFrameImage key={JSON.stringify([spriteId, fallbackSpriteId])} spriteId={spriteId} fallbackSpriteId={fallbackSpriteId} {...props} />;
}

function SpriteFrameImage({
  spriteId,
  fallbackSpriteId,
  alt = '',
  size = 'md',
  borderless = false,
  loading: loadMode = 'eager',
  className = ''
}) {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const initialSpriteId = spriteId || fallbackSpriteId;
  const [currentUrl, setCurrentUrl] = useState(() => initialSpriteId ? publicUrl(`/assets/sprites/${initialSpriteId}.webp`) : null);
  const [activeSpriteId, setActiveSpriteId] = useState(initialSpriteId);
  const [triedMappedAsset, setTriedMappedAsset] = useState(false);
  const [usingFallbackSprite, setUsingFallbackSprite] = useState(!spriteId && Boolean(fallbackSpriteId));

  const tryFallbackSprite = () => {
    if (
      !usingFallbackSprite
      && fallbackSpriteId
      && String(fallbackSpriteId) !== String(activeSpriteId)
    ) {
      setUsingFallbackSprite(true);
      setActiveSpriteId(fallbackSpriteId);
      setTriedMappedAsset(false);
      setCurrentUrl(publicUrl(`/assets/sprites/${fallbackSpriteId}.webp`));
      setLoading(true);
      return;
    }
    setError(true);
  };

  const handleImageError = () => {
    if (!triedMappedAsset && activeSpriteId) {
      setTriedMappedAsset(true);
      loadSpritesMap().then(spritesMap => {
        const entry = spritesMap[String(activeSpriteId)];
        if (entry?.imageFileId && String(entry.imageFileId) !== String(activeSpriteId)) {
          setCurrentUrl(publicUrl(`/assets/sprites/${entry.imageFileId}.webp`));
          setLoading(true);
        } else {
          tryFallbackSprite();
        }
      }).catch(tryFallbackSprite);
    } else {
      tryFallbackSprite();
    }
  };

  const sizeClasses = {
    xxs: 'w-4 h-4',
    xs: 'w-6 h-6',
    sm: 'w-10 h-10',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
    xl: 'w-36 h-36',
    full: 'w-full h-full'
  }[size] || 'w-16 h-16';

  if ((!spriteId && !fallbackSpriteId) || error || !currentUrl) {
    return (
      <div className={`flex items-center justify-center ${borderless ? '' : 'rounded-lg bg-slate-900 border border-slate-800'} text-slate-600 ${sizeClasses} ${className}`}>
        <ImageOff className="h-1/2 w-1/2" />
      </div>
    );
  }

  if (borderless) {
    return (
      <div className={`relative flex items-center justify-center ${sizeClasses} ${className}`}>
        {loading && loadMode === 'eager' && (
          <div className="absolute inset-0 flex items-center justify-center animate-pulse">
            <Sparkles className="h-4 w-4 text-slate-500" />
          </div>
        )}
        <img
          src={currentUrl}
          alt={alt}
          loading={loadMode}
          decoding="async"
          onLoad={() => setLoading(false)}
          onError={handleImageError}
          className="relative w-full h-full object-contain [image-rendering:pixelated]"
        />
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center overflow-hidden rounded-lg bg-slate-900/60 border border-slate-800 p-1 ${sizeClasses} ${className}`}>
      {loading && loadMode === 'eager' && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900 animate-pulse">
          <Sparkles className="h-4 w-4 text-slate-700" />
        </div>
      )}
      <img
        src={currentUrl}
        alt={alt}
        loading={loadMode}
        decoding="async"
        onLoad={() => setLoading(false)}
        onError={handleImageError}
        className="relative max-w-full max-h-full object-contain [image-rendering:pixelated]"
      />
    </div>
  );
}
