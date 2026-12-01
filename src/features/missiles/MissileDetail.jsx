import React, { useState, useEffect } from 'react';
import { LoadingSkeleton } from '../../components/ui/Skeleton';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SpriteFrame } from '../../components/ui/SpriteFrame';
import { useTranslation } from '../../i18n/useTranslation';
import { projectileShieldDamage, projectileTracking, usesMissileTracking } from '../../utils/projectileStats';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Text } from '../../components/ui/Text';

export function MissileDetail() {
  const { lang, id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [missile, setMissile] = useState(null);
  const [lineage, setLineage] = useState([]);
  const [loadedId, setLoadedId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetch('/data/active/missiles.json', { signal })
      .then(res => res.json())
      .then(data => {
        if (signal.aborted) return;
        const found = data.find(m => String(m.MissileDesignId) === String(id));
        if (found) {
          setMissile(found);
          const rootId = found.RootMissileDesignId || found.MissileDesignId;
          const related = data.filter(m => (m.RootMissileDesignId || m.MissileDesignId) === rootId);
          related.sort((a, b) => a.MissileDesignId - b.MissileDesignId);
          setLineage(related);
        } else {
          setMissile(null);
          setLineage([]);
        }
        setLoadedId(id);
      })
      .catch(() => {
        if (signal.aborted) return;
        setMissile(null);
        setLoadedId(id);
      });
    return () => controller.abort();
  }, [id]);

  if (loadedId !== id) return <LoadingSkeleton page variant="detail" />;
  if (!missile) return <div className="p-8 text-center text-rose-400">Missile design #{id} not found.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      <Button variant="accentLink"
        to={`/${lang}/library/missiles`} 
        className="inline-flex items-center space-x-2 text-xs font-semibold"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Missiles Catalog</span>
      </Button>

      {/* Level selector */}
      {lineage.length > 1 && (
        <Card variant="outlined" className="flex flex-wrap gap-1.5 items-center p-3">
          <Text variant="caption" className="font-semibold mr-2">Missile Levels:</Text>
          {lineage.map(m => {
            const isActive = String(m.MissileDesignId) === String(id);
            const levelMatch = (m.MissileDesignName || '').match(/(?:Lv|Level)\s*(\d+)/i);
            const levelLabel = levelMatch ? `Lv ${levelMatch[1]}` : `Lv ${m.MissileDesignId}`;
            return (
              <Button variant={isActive ? 'levelAccent' : 'level'}
                key={m.MissileDesignId}
                onClick={() => navigate(`/${lang}/library/missiles/${m.MissileDesignId}`)}
              >
                {levelLabel}
              </Button>
            );
          })}
        </Card>
      )}

      <Card variant="detail" className="space-y-6 p-4 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <SpriteFrame spriteId={missile.SpriteId} alt={missile.MissileDesignName} size="xl" />
            <div className="min-w-0 flex-1">
              <Text variant="detailTitle">{missile.MissileDesignName || 'Ammunition Design'}</Text>
              <Text variant="caption" as="p" className="mt-1">
                Missile Design ID: <span className="font-mono text-slate-300">#{missile.MissileDesignId}</span>
              </Text>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <Card variant="inset" className="p-3 text-center">
            <div className="text-slate-500">System Damage</div>
            <div className="text-lg font-bold text-rose-400 mt-1">{missile.SystemDamage || 0}</div>
          </Card>
          <Card variant="inset" className="p-3 text-center">
            <div className="text-slate-500">{t(usesMissileTracking(missile) ? 'pages.guide.dps.tracking' : 'pages.guide.dps.damage.shield')}</div>
            <div className="text-lg font-bold text-sky-400 mt-1">{usesMissileTracking(missile) ? projectileTracking(missile) : projectileShieldDamage(missile)}</div>
          </Card>
          <Card variant="inset" className="p-3 text-center">
            <div className="text-slate-500">Crew Damage</div>
            <div className="text-lg font-bold text-amber-400 mt-1">{missile.CharacterDamage || 0}</div>
          </Card>
          <Card variant="inset" className="p-3 text-center">
            <div className="text-slate-500">Volley Size</div>
            <div className="text-lg font-bold text-emerald-400 mt-1">{missile.Volley || 1}</div>
          </Card>
        </div>

      </Card>
    </div>
  );
}
