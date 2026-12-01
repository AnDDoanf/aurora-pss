import React, { useState, useEffect } from 'react';
import { LoadingSkeleton } from '../../components/ui/Skeleton';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Cpu, Clock, Coins, Network } from 'lucide-react';
import { SpriteFrame } from '../../components/ui/SpriteFrame';
import { CategoryBadge } from '../../components/ui/CategoryBadge';
import { ResearchGraph } from './ResearchGraph';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Text } from '../../components/ui/Text';

export function ResearchDetail() {
  const { lang, id } = useParams();
  const navigate = useNavigate();
  const [allResearch, setAllResearch] = useState([]);
  const [research, setResearch] = useState(null);
  const [lineage, setLineage] = useState([]);
  const [loadedId, setLoadedId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetch('/data/active/research.json', { signal })
      .then(res => res.json())
      .then(data => {
        if (signal.aborted) return;
        setAllResearch(data);
        const found = data.find(r => String(r.ResearchDesignId) === String(id));
        if (found) {
          setResearch(found);
          const rootId = found.RootResearchDesignId || found.ResearchDesignId;
          const related = data.filter(r => (r.RootResearchDesignId || r.ResearchDesignId) === rootId);
          related.sort((a, b) => a.ResearchDesignId - b.ResearchDesignId);
          setLineage(related);
        } else {
          setResearch(null);
          setLineage([]);
        }
        setLoadedId(id);
      })
      .catch(() => {
        if (signal.aborted) return;
        setResearch(null);
        setLoadedId(id);
      });
    return () => controller.abort();
  }, [id]);

  if (loadedId !== id) return <LoadingSkeleton page variant="detail" />;
  if (!research) return <div className="p-8 text-center text-rose-400">Research technology #{id} not found.</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-4">
      <Button variant="accentLink"
        to={`/${lang}/library/research`} 
        className="inline-flex items-center space-x-2 text-xs font-semibold"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Research Catalog</span>
      </Button>

      {/* Level selector */}
      {lineage.length > 1 && (
        <Card variant="outlined" className="flex flex-wrap gap-1.5 items-center p-3">
          <Text variant="caption" className="font-semibold mr-2">Research Levels:</Text>
          {lineage.map(r => {
            const isActive = String(r.ResearchDesignId) === String(id);
            const levelMatch = (r.ResearchName || '').match(/Lv\s*(\d+)/i);
            const levelLabel = levelMatch ? `Lv ${levelMatch[1]}` : `Lv ${r.ResearchDesignId}`;
            return (
              <Button variant={isActive ? 'levelAccent' : 'level'}
                key={r.ResearchDesignId}
                onClick={() => navigate(`/${lang}/library/research/${r.ResearchDesignId}`)}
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
            <SpriteFrame spriteId={research.SpriteId} alt={research.ResearchName} size="xl" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Text variant="detailTitle">{research.ResearchName || 'Research Node'}</Text>
                <CategoryBadge category={research.ResearchType || 'General'} />
              </div>
              <Text variant="caption" as="p" className="mt-1">
                Research Design ID: <span className="font-mono text-slate-300">#{research.ResearchDesignId}</span>
              </Text>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <Card variant="inset" className="p-3 text-center">
            <div className="text-slate-500">Gas Cost</div>
            <div className="text-lg font-bold text-emerald-400 mt-1">{research.GasCost?.toLocaleString() || 0}</div>
          </Card>
          <Card variant="inset" className="p-3 text-center">
            <div className="text-slate-500">Starbux Cost</div>
            <div className="text-lg font-bold text-amber-400 mt-1">{research.StarbuxCost || 0}</div>
          </Card>
          <Card variant="inset" className="p-3 text-center">
            <div className="text-slate-500">Research Time</div>
            <div className="text-lg font-bold text-sky-400 mt-1">{Math.round((research.ResearchTime || 0) / 60)} min</div>
          </Card>
          <Card variant="inset" className="p-3 text-center">
            <div className="text-slate-500">Required Lab Level</div>
            <div className="text-lg font-bold text-purple-400 mt-1">Lab Lv {research.RequiredLabLevel || 1}</div>
          </Card>
        </div>

        {/* Prerequisite Node Graph */}
        <ResearchGraph
          currentResearch={research}
          allResearch={allResearch}
          onSelectResearch={(targetId) => navigate(`/${lang}/library/research/${targetId}`)}
        />
      </Card>
    </div>
  );
}
