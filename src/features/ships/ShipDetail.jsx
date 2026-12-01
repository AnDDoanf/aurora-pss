import React, { useState, useEffect } from 'react';
import { LoadingSkeleton } from '../../components/ui/Skeleton';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Grid } from 'lucide-react';
import { CategoryBadge } from '../../components/ui/CategoryBadge';
import { SpriteFrame } from '../../components/ui/SpriteFrame';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Text } from '../../components/ui/Text';

export function ShipDetail() {
  const { lang, id } = useParams();
  const navigate = useNavigate();
  const [ship, setShip] = useState(null);
  const [lineage, setLineage] = useState([]);
  const [loadedId, setLoadedId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetch('/data/active/ships.json', { signal })
      .then(res => res.json())
      .then(data => {
        if (signal.aborted) return;
        const found = data.find(s => String(s.id) === String(id));
        if (found) {
          setShip(found);
          
          const cleanName = (name) => name
            .replace(/\s*\((Light|Medium|Heavy|Class\s+\d+|MKI+|MK\s+\d+|Retro|Special|Refit|Normal|Extended|Ext|Class\s+[A-Z])\)\s*/i, '')
            .replace(/\s+(Light|Medium|Heavy|Class\s+\d+|MKI+|MK\s+\d+|Retro|Special|Refit|Normal|Extended|Ext)$/i, '')
            .trim();
          
          const targetBase = cleanName(found.name);
          const related = data.filter(s => s.raceId === found.raceId && cleanName(s.name) === targetBase);
          related.sort((a, b) => {
            if (a.shipLevel !== b.shipLevel) return a.shipLevel - b.shipLevel;
            return a.id - b.id;
          });
          setLineage(related);
        } else {
          setShip(null);
          setLineage([]);
        }
        setLoadedId(id);
      })
      .catch(() => {
        if (signal.aborted) return;
        setShip(null);
        setLoadedId(id);
      });
    return () => controller.abort();
  }, [id]);

  if (loadedId !== id) return <LoadingSkeleton page variant="detail" />;
  if (!ship) return <div className="p-8 text-center text-rose-400">Ship hull #{id} not found.</div>;

  const uniqueLevels = Array.from(new Set(lineage.map(s => s.shipLevel))).sort((a, b) => a - b);
  const currentLevel = ship?.shipLevel;
  const variantsAtLevel = lineage.filter(s => s.shipLevel === currentLevel);
  const sortedVariants = [...variantsAtLevel].sort((a, b) => (a.columns * a.rows) - (b.columns * b.rows));
  const normalDesign = sortedVariants[0];
  const extendedDesign = sortedVariants.length > 1 ? sortedVariants[sortedVariants.length - 1] : null;
  const isCurrentlyExtended = ship && extendedDesign && ship.id === extendedDesign.id;

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      
      <Button variant="link"
        to={`/${lang}/library/ships`} 
        className="inline-flex items-center space-x-2 text-xs font-semibold"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Ship Catalog</span>
      </Button>

      {/* Level selector */}
      {lineage.length > 1 && (
        <Card variant="outlined" className="flex flex-wrap gap-3 items-center p-3 justify-between">
          <div className="flex flex-wrap gap-1.5 items-center">
            <Text variant="caption" className="font-semibold mr-2">Hull Levels:</Text>
            {uniqueLevels.map(lvl => {
              // Find representative ship for this level (prefer normal design)
              const levelShips = lineage.filter(s => s.shipLevel === lvl);
              const sortedLevelShips = [...levelShips].sort((a, b) => (a.columns * a.rows) - (b.columns * b.rows));
              const targetShip = sortedLevelShips[0];
              
              const isActive = currentLevel === lvl;
              return (
                <Button variant={isActive ? 'levelSelected' : 'level'}
                  key={lvl}
                  onClick={() => navigate(`/${lang}/library/ships/${targetShip.id}`)}
                >
                  Lv {lvl}
                </Button>
              );
            })}
          </div>

          {/* Extend toggle button */}
          {extendedDesign && (
            <Button variant="unstyled"
              onClick={() => {
                const target = isCurrentlyExtended ? normalDesign : extendedDesign;
                if (target) navigate(`/${lang}/library/ships/${target.id}`);
              }}
              className={`px-3 py-1 rounded font-mono text-xs font-bold transition-all flex items-center space-x-1.5 ${
                isCurrentlyExtended 
                  ? 'bg-emerald-600 text-white hover:bg-emerald-500' 
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <span>Show Extended Layout</span>
            </Button>
          )}
        </Card>
      )}

      <Card className="space-y-6 p-4 shadow-sm sm:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <Card variant="muted" className="flex-shrink-0 w-24 h-24 sm:w-32 sm:h-32 p-2 flex items-center justify-center">
              <SpriteFrame spriteId={ship.raw?.ExteriorSpriteId} alt={ship.name} size="full" className="max-w-full max-h-full" />
            </Card>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Text variant="detailTitle">{ship.name}</Text>
                <CategoryBadge category={`Level ${ship.shipLevel}`} />
              </div>
              <Text variant="caption" as="p" className="mt-1">
                Ship Design ID: <span className="font-mono text-slate-300">#{ship.id}</span> • Race ID: <span className="font-mono text-slate-300">{ship.raceId}</span>
              </Text>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <Card variant="sunken" className="p-3 text-center">
            <div className="text-slate-400">Ship Level</div>
            <div className="text-lg font-bold text-indigo-400 mt-1">Level {ship.shipLevel}</div>
          </Card>
          <Card variant="sunken" className="p-3 text-center">
            <div className="text-slate-400">Hull HP</div>
            <div className="text-lg font-bold text-slate-100 mt-1">{ship.hp}</div>
          </Card>
          <Card variant="sunken" className="p-3 text-center">
            <div className="text-slate-400">Grid Dimensions</div>
            <div className="text-lg font-bold text-purple-400 mt-1">{ship.columns} x {ship.rows}</div>
          </Card>
          <Card variant="sunken" className="p-3 text-center">
            <div className="text-slate-400">Repair Cost</div>
            <div className="text-lg font-bold text-amber-400 mt-1">{ship.repairCost?.toLocaleString() || 0}</div>
          </Card>
        </div>

        {/* Accessible Grid Mask Representation */}
        <Card variant="sunken" className="p-6 space-y-4">
          <Text variant="h3" as="h2" className="flex items-center space-x-2">
            <Grid className="h-4 w-4 text-indigo-400" />
            <span>Accessible Ship Grid Area Bounds</span>
          </Text>
          
          <Card className="p-4 text-xs font-mono text-slate-400 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800/60 pb-3 mb-3">
              <span>Grid Columns: {ship.columns}</span>
              <span>Grid Rows: {ship.rows}</span>
              <span>Total Cell Count: {ship.columns * ship.rows} cells</span>
            </div>
            {ship.raw?.InteriorSpriteId ? (
              <div className="pt-2 flex flex-col items-center justify-center space-y-2">
                <Text variant="label" className="font-bold text-slate-400 mb-1">Interior Layout View</Text>
                <Card variant="unstyled" className="w-full h-48 sm:h-64 md:h-80 p-4 rounded-xl bg-slate-950/60 border border-slate-800/40 flex items-center justify-center overflow-hidden">
                  <SpriteFrame spriteId={ship.raw.InteriorSpriteId} alt={`${ship.name} Interior`} size="full" className="w-full h-full max-w-4xl" />
                </Card>
              </div>
            ) : (
              ship.mask && (
                <div className="pt-2 text-[10px] break-all text-slate-400">
                  Raw Layout Mask Payload: <code>{ship.mask}</code>
                </div>
              )
            )}
          </Card>
        </Card>

      </Card>

    </div>
  );
}
