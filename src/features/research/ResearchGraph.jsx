import React from 'react';
import { SpriteFrame } from '../../components/ui/SpriteFrame';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Text } from '../../components/ui/Text';

export function ResearchGraph({ currentResearch, allResearch, onSelectResearch }) {
  if (!currentResearch) return null;

  // Find prerequisite research items
  const parentId = currentResearch.RequiredResearchDesignId;
  const parent = allResearch.find(r => r.ResearchDesignId === parentId);

  // Find research items unlocked by this item
  const children = allResearch.filter(r => r.RequiredResearchDesignId === currentResearch.ResearchDesignId);

  return (
    <Card variant="unstyled" className="rounded-xl border border-slate-800 bg-slate-950 p-6 space-y-4 overflow-x-auto">
      <Text variant="h3">Prerequisite & Dependency Chain</Text>

      <div className="flex items-center justify-center space-x-8 min-w-[500px]">
        {/* Parent Node */}
        <div className="flex flex-col items-center">
          <Text variant="micro" className="mb-1 font-semibold uppercase">Prerequisite</Text>
          {parent ? (
            <Button variant="unstyled"
              onClick={() => onSelectResearch(parent.ResearchDesignId)}
              className="flex items-center space-x-2 p-3 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-500 transition-colors text-left"
            >
              <SpriteFrame spriteId={parent.SpriteId} size="sm" />
              <div>
                <div className="text-xs font-bold text-slate-100">{parent.ResearchName}</div>
                <div className="text-[10px] text-slate-400">ID: {parent.ResearchDesignId}</div>
              </div>
            </Button>
          ) : (
            <Card variant="unstyled" className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 text-xs text-slate-500 font-mono">
              None (Root Node)
            </Card>
          )}
        </div>

        {/* Arrow */}
        <svg className="w-8 h-8 text-emerald-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>

        {/* Current Node */}
        <div className="flex flex-col items-center">
          <span className="text-[10px] text-emerald-400 mb-1 font-semibold uppercase">Selected Node</span>
          <Card variant="unstyled" className="flex items-center space-x-2 p-3 rounded-lg bg-emerald-950/80 border-2 border-emerald-500 text-left shadow-lg">
            <SpriteFrame spriteId={currentResearch.SpriteId} size="sm" />
            <div>
              <div className="text-xs font-bold text-slate-100">{currentResearch.ResearchName}</div>
              <div className="text-[10px] text-emerald-300 font-mono">ID: {currentResearch.ResearchDesignId}</div>
            </div>
          </Card>
        </div>

        {/* Arrow */}
        <svg className="w-8 h-8 text-emerald-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>

        {/* Children Nodes */}
        <div className="flex flex-col items-center">
          <Text variant="micro" className="mb-1 font-semibold uppercase">Unlocks ({children.length})</Text>
          {children.length > 0 ? (
            <div className="flex flex-col space-y-2">
              {children.slice(0, 3).map(ch => (
                <Button variant="unstyled" size="icon"
                  key={ch.ResearchDesignId}
                  onClick={() => onSelectResearch(ch.ResearchDesignId)}
                  className="flex items-center space-x-2 bg-slate-900 border border-slate-700 hover:border-emerald-500 transition-colors text-left"
                >
                  <SpriteFrame spriteId={ch.SpriteId} size="sm" />
                  <div>
                    <div className="text-xs font-bold text-slate-100">{ch.ResearchName}</div>
                    <div className="text-[10px] text-slate-400">ID: {ch.ResearchDesignId}</div>
                  </div>
                </Button>
              ))}
            </div>
          ) : (
            <Card variant="unstyled" className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 text-xs text-slate-500 font-mono">
              Terminal Leaf
            </Card>
          )}
        </div>
      </div>
    </Card>
  );
}
