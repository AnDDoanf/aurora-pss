import React, { useState, useEffect } from 'react';
import { LoadingSkeleton } from '../../components/ui/Skeleton';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SpriteFrame } from '../../components/ui/SpriteFrame';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Text } from '../../components/ui/Text';

export function CraftDetail() {
  const { lang, id } = useParams();
  const navigate = useNavigate();
  const [craft, setCraft] = useState(null);
  const [lineage, setLineage] = useState([]);
  const [loadedId, setLoadedId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetch('/data/active/crafts.json', { signal })
      .then(res => res.json())
      .then(data => {
        if (signal.aborted) return;
        const found = data.find(c => String(c.CraftDesignId) === String(id));
        if (found) {
          setCraft(found);
          const rootId = found.RootCraftDesignId || found.CraftDesignId;
          const related = data.filter(c => (c.RootCraftDesignId || c.CraftDesignId) === rootId);
          related.sort((a, b) => a.CraftDesignId - b.CraftDesignId);
          setLineage(related);
        } else {
          setCraft(null);
          setLineage([]);
        }
        setLoadedId(id);
      })
      .catch(() => {
        if (signal.aborted) return;
        setCraft(null);
        setLoadedId(id);
      });
    return () => controller.abort();
  }, [id]);

  if (loadedId !== id) return <LoadingSkeleton page variant="detail" />;
  if (!craft) return <div className="p-8 text-center text-rose-400">Craft design #{id} not found.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      <Button variant="accentLink"
        to={`/${lang}/library/crafts`} 
        className="inline-flex items-center space-x-2 text-xs font-semibold"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Crafts Catalog</span>
      </Button>

      {/* Level selector */}
      {lineage.length > 1 && (
        <Card variant="outlined" className="flex flex-wrap gap-1.5 items-center p-3">
          <Text variant="caption" className="font-semibold mr-2">Craft Levels:</Text>
          {lineage.map(c => {
            const isActive = String(c.CraftDesignId) === String(id);
            const levelMatch = (c.CraftName || '').match(/Lv\s*(\d+)/i);
            const levelLabel = levelMatch ? `Lv ${levelMatch[1]}` : `Lv ${c.CraftDesignId}`;
            return (
              <Button variant={isActive ? 'levelAccent' : 'level'}
                key={c.CraftDesignId}
                onClick={() => navigate(`/${lang}/library/crafts/${c.CraftDesignId}`)}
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
            <SpriteFrame spriteId={craft.SpriteId} alt={craft.CraftName} size="xl" />
            <div className="min-w-0 flex-1">
              <Text variant="detailTitle">{craft.CraftName || 'Deployable Craft'}</Text>
              <Text variant="caption" as="p" className="mt-1">
                Craft Design ID: <span className="font-mono text-slate-300">#{craft.CraftDesignId}</span>
              </Text>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <Card variant="inset" className="p-3 text-center">
            <div className="text-slate-500">Craft HP</div>
            <div className="text-lg font-bold text-emerald-400 mt-1">{craft.Hp || 0}</div>
          </Card>
          <Card variant="inset" className="p-3 text-center">
            <div className="text-slate-500">Flight Speed</div>
            <div className="text-lg font-bold text-sky-400 mt-1">{craft.FlightSpeed || 0}</div>
          </Card>
          <Card variant="inset" className="p-3 text-center">
            <div className="text-slate-500">Reload Time</div>
            <div className="text-lg font-bold text-amber-400 mt-1">{craft.ReloadTime || craft.Reload || 0}s</div>
          </Card>
          <Card variant="inset" className="p-3 text-center">
            <div className="text-slate-500">Volley / Capacity</div>
            <div className="text-lg font-bold text-purple-400 mt-1">{craft.Capacity || 1}</div>
          </Card>
        </div>

      </Card>
    </div>
  );
}
