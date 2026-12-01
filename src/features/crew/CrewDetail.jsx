import React, { useState, useEffect } from 'react';
import { LoadingImage } from '../../components/ui/LoadingImage';
import { LoadingSkeleton } from '../../components/ui/Skeleton';
import { useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Zap, Shield, Award, Sliders, ExternalLink } from 'lucide-react';
import { SpriteFrame } from '../../components/ui/SpriteFrame';
import { RarityBadge } from '../../components/ui/RarityBadge';
import { StatBar, StatComparisonRow } from '../../components/ui/StatBar';
import { pssApiUrl } from '../../config/api';
import { getCrewHeadSpriteId } from '../../utils/crewSprites';
import { CrewSpritePreview } from './CrewSpritePreview';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Text } from '../../components/ui/Text';

const abilityMapping = {
  DeductReload: {
    name: 'Rush Command',
    description: 'Instantly increases the reload progress of the room this crew is in.',
    spriteId: 2703
  },
  HealSelfHp: {
    name: 'First Aid',
    description: "Restores the crew member's own HP.",
    spriteId: 2707
  },
  HealSameRoomCharacters: {
    name: 'Healing Rain',
    description: 'Restores HP to all friendly crew members in the same room.',
    spriteId: 2705
  },
  AddReload: {
    name: 'Rush Command',
    description: 'Instantly increases the reload progress of the room this crew is in.',
    spriteId: 2703
  },
  DamageToRoom: {
    name: 'System Hack',
    description: 'Deals direct damage to the room this crew is currently in.',
    spriteId: 2710
  },
  HealRoomHp: {
    name: 'Urgent Repair',
    description: 'Restores HP of the room this crew is currently in.',
    spriteId: 2709
  },
  DamageToSameRoomCharacters: {
    name: 'Gas Cloud',
    description: 'Deals damage over time to all enemy crew members in the same room.',
    spriteId: 2706
  },
  DamageToCurrentEnemy: {
    name: 'Critical Strike',
    description: 'Deals massive direct damage to the enemy crew being attacked.',
    spriteId: 2708
  },
  FireWalk: {
    name: 'Fire Walk',
    description: 'Sets the current room on fire while moving through it.',
    spriteId: 5389
  },
  Freeze: {
    name: 'Freeze',
    description: 'Stuns and freezes enemy crew in the same room, preventing action.',
    spriteId: 5390
  },
  Bloodlust: {
    name: 'Bloodlust',
    description: 'Increases own movement speed and attack damage for a short duration.',
    spriteId: 13866
  },
  SetFire: {
    name: 'Arson',
    description: 'Sets the current room on fire.',
    spriteId: 5388
  },
  ProtectRoom: {
    name: 'Shield Protect',
    description: 'Creates a protective barrier on the room, reducing incoming damage.',
    spriteId: 13320
  },
  Invulnerability: {
    name: 'Invulnerability',
    description: 'Makes the crew member immune to all damage for a short duration.',
    spriteId: 13319
  },
  PoisonCrew: {
    name: 'Poison Gas',
    description: 'Poisons the target crew member, dealing damage over time.',
    spriteId: 2706
  },
  SelfDestruct: {
    name: 'Kamikaze',
    description: 'Explodes upon death or activation, dealing massive damage to the room and enemies.',
    spriteId: 21296
  },
  None: {
    name: 'No Special Ability',
    description: 'This crew member does not possess any active special ability.',
    spriteId: null
  }
};

// Parse prestige XML into array of {id1, id2, toId}
function parsePrestigeXml(xml) {
  const results = [];
  const regex = /CharacterDesignId1="(\d+)"\s+CharacterDesignId2="(\d+)"\s+ToCharacterDesignId="(\d+)"/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    results.push({ id1: Number(match[1]), id2: Number(match[2]), toId: Number(match[3]) });
  }
  return results;
}

function PrestigeCrewLink({ to, crew, crewId, showPlus = false, isResult = false }) {
  const [thumbnail, setThumbnail] = useState(null);
  const tooltipSrc = thumbnail && thumbnail.crewId === crewId ? thumbnail.src : null;

  return (
    <Button variant="unstyled"
      to={to}
      className="group/prestige-crew relative flex min-w-0 items-center gap-2 rounded px-1 py-1 transition-colors hover:bg-slate-800/50"
    >
      {showPlus && <span aria-hidden="true" className="text-sm font-bold text-slate-400">+</span>}
      {crew && (
        <div
          className="h-10 w-10 shrink-0"
          onLoadCapture={(event) => setThumbnail({ crewId, src: event.target.currentSrc })}
        >
          <SpriteFrame
            spriteId={crew.profileSpriteId}
            fallbackSpriteId={getCrewHeadSpriteId(crew)}
            size="full"
            borderless
          />
        </div>
      )}
      <span className={`min-w-0 break-words text-sm leading-snug transition-colors ${isResult ? 'font-bold text-emerald-400 hover:text-emerald-300' : 'font-medium text-slate-200 hover:text-emerald-400'}`}>
        {crew?.name || `#${crewId}`}
      </span>
      {tooltipSrc && (
        <div aria-hidden="true" className="pointer-events-none absolute bottom-full left-0 z-40 mb-1 hidden rounded-lg border border-slate-700 bg-slate-950 p-2 shadow-xl group-hover/prestige-crew:block group-focus-visible/prestige-crew:block">
          <LoadingImage src={tooltipSrc} alt="" className="h-24 w-24 object-contain [image-rendering:pixelated]" />
        </div>
      )}
    </Button>
  );
}

export function CrewDetail() {
  const { lang, id } = useParams();
  const { search } = useLocation();
  const [crew, setCrew] = useState(null);
  const [allCrew, setAllCrew] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loadedId, setLoadedId] = useState(null);
  const [level, setLevel] = useState(40);
  const [activeId, setActiveId] = useState(id);
  const [prestigeTo, setPrestigeTo] = useState([]); // recipes that produce this crew
  const [prestigeFrom, setPrestigeFrom] = useState([]); // recipes where this crew is an ingredient
  const [prestigeLoading, setPrestigeLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    Promise.all([
      fetch('/data/active/crew.json', { signal }).then(res => res.json()),
      fetch('/data/active/collections.json', { signal }).then(res => res.json())
    ])
      .then(([crewData, collectionsData]) => {
        if (signal.aborted) return;
        setAllCrew(crewData);
        setCollections(collectionsData);
        const found = crewData.find(c => String(c.id) === String(id));
        setCrew(found || null);
        setActiveId(id);
        if (found?.maxLevel) setLevel(found.maxLevel);
        setLoadedId(id);
      })
      .catch(() => {
        if (signal.aborted) return;
        setCrew(null);
        setLoadedId(id);
      });
    return () => controller.abort();
  }, [id]);

  // Fetch prestige paths when activeId changes
  useEffect(() => {
    if (!activeId) return;
    setPrestigeLoading(true);
    setPrestigeTo([]);
    setPrestigeFrom([]);

    Promise.all([
      fetch(pssApiUrl(`/CharacterService/PrestigeCharacterTo?characterDesignId=${activeId}`)).then(r => r.text()).catch(() => ''),
      fetch(pssApiUrl(`/CharacterService/PrestigeCharacterFrom?characterDesignId=${activeId}`)).then(r => r.text()).catch(() => '')
    ]).then(([toXml, fromXml]) => {
      setPrestigeTo(parsePrestigeXml(toXml));
      setPrestigeFrom(parsePrestigeXml(fromXml));
      setPrestigeLoading(false);
    });
  }, [activeId]);

  const handleGradeChange = (targetId) => {
    const found = allCrew.find(c => String(c.id) === String(targetId));
    if (found) {
      setCrew(found);
      setActiveId(targetId);
      if (level > found.maxLevel) setLevel(found.maxLevel);
    }
  };

  // Group droids family members
  let familyGrades = [];
  if (crew) {
    const match = crew.name.match(/\s+(I|II|III|IV|V|VI|VII|VIII|IX|X)$/i);
    if (match) {
      const baseName = crew.name.replace(/\s+(I|II|III|IV|V|VI|VII|VIII|IX|X)$/i, '').trim();
      
      const romanToNum = (roman) => {
        const map = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10 };
        return map[roman.toLowerCase()] || 1;
      };

      familyGrades = allCrew.filter(c => 
        c.name.replace(/\s+(I|II|III|IV|V|VI|VII|VIII|IX|X)$/i, '').trim() === baseName
      ).sort((a, b) => {
        const matchA = a.name.match(/\s+(I|II|III|IV|V|VI|VII|VIII|IX|X)$/i);
        const matchB = b.name.match(/\s+(I|II|III|IV|V|VI|VII|VIII|IX|X)$/i);
        const lvlA = matchA ? romanToNum(matchA[1]) : 1;
        const lvlB = matchB ? romanToNum(matchB[1]) : 1;
        return lvlA - lvlB;
      });
    }
  }

  if (loadedId !== id) return <LoadingSkeleton page variant="detail" />;
  if (!crew) return <div className="p-8 text-center text-rose-400">Crew member #{id} not found.</div>;

  // Calculate scaled stat at selected level (Linear interpolation Level 1 -> MaxLevel)
  const calcStat = (base, final) => {
    if (crew.maxLevel <= 1) return base;
    const ratio = (level - 1) / (crew.maxLevel - 1);
    return Math.round((base + (final - base) * ratio) * 10) / 10;
  };

  const currentHp = calcStat(crew.hp, crew.finalHp);
  const currentAttack = calcStat(crew.attack, crew.finalAttack);
  const currentRepair = calcStat(crew.repair, crew.finalRepair);
  const currentPilot = calcStat(crew.pilot, crew.finalPilot);
  const currentWeapon = calcStat(crew.weapon, crew.finalWeapon);
  const currentScience = calcStat(crew.science, crew.finalScience);

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      
      {/* Back button */}
      {!new URLSearchParams(window.location.search).get('embed') && (
        <Button variant="accentLink"
          to={`/${lang}/library/crew`} 
          className="inline-flex items-center space-x-2 text-xs font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Crew Catalog</span>
        </Button>
      )}

      {/* Hero detail card */}
      <Card variant="unstyled" className="space-y-6 rounded-2xl bg-slate-900/90 p-4 sm:p-8 shadow-lg backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <div className="flex-shrink-0 w-24 h-24 sm:w-32 sm:h-32 bg-slate-950/60 rounded-xl flex items-center justify-center p-2 shadow-inner">
              <CrewSpritePreview key={crew.id} crew={crew} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Text variant="detailTitle">{crew.name}</Text>
                <RarityBadge rarity={crew.rarity} />
              </div>
              <Text variant="caption" as="p" className="mt-1">
                Official Entity ID: <span className="font-mono text-slate-300">#{crew.id}</span>
              </Text>
              {(() => {
                const col = collections.find(x => String(x.id) === String(crew.collectionId));
                if (!col) return null;
                return (
                  <div className="flex items-center space-x-1.5 mt-1 text-xs text-slate-400">
                    <span>Collection:</span>
                    <Button variant="accentLink"
                      to={`/${lang}/library/collections`}
                      state={{ search: col.name }}
                      className="flex items-center space-x-1 hover:text-emerald-350 font-bold"
                    >
                      {col.iconSpriteId && (
                        <SpriteFrame spriteId={col.iconSpriteId} alt={col.name} size="xxs" borderless className="shrink-0 bg-transparent" />
                      )}
                      <span>{col.name}</span>
                    </Button>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Droid Grade/Level Selector */}
        {familyGrades.length > 1 && (
          <Card variant="unstyled" className="rounded-xl bg-slate-950/80 p-4 space-y-3 shadow-inner">
            <div className="text-xs font-semibold text-emerald-400">
              Select Droid Grade / Design
            </div>
            <div className="flex flex-wrap gap-2">
              {familyGrades.map(gradeCrew => {
                const match = gradeCrew.name.match(/\s+(I|II|III|IV|V|VI|VII|VIII|IX|X)$/i);
                const gradeLabel = match ? match[1] : 'Base';
                const isActive = String(gradeCrew.id) === String(activeId);

                return (
                  <Button variant="unstyled"
                    key={gradeCrew.id}
                    onClick={() => handleGradeChange(gradeCrew.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                      isActive 
                        ? 'bg-emerald-600 text-white shadow-md' 
                        : 'bg-slate-900 text-slate-400 hover:text-emerald-400 hover:bg-slate-800'
                    }`}
                  >
                    Grade {gradeLabel}
                  </Button>
                );
              })}
            </div>
          </Card>
        )}

        {/* Level Scaling Slider */}
        <Card variant="unstyled" className="rounded-xl bg-slate-950/80 p-4 space-y-3 shadow-inner">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center space-x-2 text-emerald-400">
              <Sliders className="h-4 w-4" />
              <span>Progression Level Simulator</span>
            </span>
            <span className="font-mono text-slate-100 text-sm">Level {level} / {crew.maxLevel}</span>
          </div>

          <Input variant="unstyled"
            type="range"
            min={1}
            max={crew.maxLevel || 40}
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
            className="w-full h-2 bg-slate-700/80 rounded-lg appearance-none cursor-pointer accent-emerald-400"
          />
        </Card>

        {/* Primary Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="space-y-3">
            <Text variant="h3">Current Level {level} Stats</Text>
            <StatBar label="HP" value={currentHp} maxValue={crew.finalHp || 100} color="emerald" />
            <StatBar label="Attack" value={currentAttack} maxValue={crew.finalAttack || 20} color="rose" />
            <StatBar label="Repair" value={currentRepair} maxValue={crew.finalRepair || 20} color="sky" />
            <StatBar label="Pilot" value={currentPilot} maxValue={crew.finalPilot || 20} color="purple" />
            <StatBar label="Weapon" value={currentWeapon} maxValue={crew.finalWeapon || 20} color="amber" />
            <StatBar label="Science" value={currentScience} maxValue={crew.finalScience || 20} color="emerald" />
          </div>

          <div className="space-y-3">
            <Text variant="h3">Base (L1) vs Max (L{crew.maxLevel}) Range</Text>
            <StatComparisonRow label="HP" baseValue={crew.hp} finalValue={crew.finalHp} />
            <StatComparisonRow label="Attack" baseValue={crew.attack} finalValue={crew.finalAttack} />
            <StatComparisonRow label="Repair" baseValue={crew.repair} finalValue={crew.finalRepair} />
            <StatComparisonRow label="Pilot" baseValue={crew.pilot} finalValue={crew.finalPilot} />
            <StatComparisonRow label="Weapon" baseValue={crew.weapon} finalValue={crew.finalWeapon} />
            <StatComparisonRow label="Science" baseValue={crew.science} finalValue={crew.finalScience} />
          </div>
        </div>

        {/* Special Ability & Slots */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800/30">
          {(() => {
            const mapped = abilityMapping[crew.specialAbilityType] || {
              name: crew.specialAbilityType || 'None',
              description: 'Special active combat utility.',
              spriteId: null
            };
            return (
              <Card variant="sunken" className="p-4 flex items-start space-x-3">
                {mapped.spriteId && (
                  <SpriteFrame spriteId={mapped.spriteId} alt={mapped.name} size="xs" borderless className="shrink-0 bg-transparent mt-0.5" />
                )}
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center space-x-2 text-xs font-bold text-amber-400">
                    <Zap className="h-4 w-4" />
                    <span>Special Ability</span>
                  </div>
                  <div className="text-sm font-bold text-slate-100">{mapped.name}</div>
                  <Text variant="unstyled" as="p" className="text-[11px] text-slate-400 leading-normal">{mapped.description}</Text>
                  {crew.specialAbilityType && crew.specialAbilityType !== 'None' && (
                    <div className="text-[10px] text-emerald-400 font-mono pt-0.5">
                      Stat Modifier: {crew.specialAbilityArgument} → {crew.specialAbilityFinalArgument} (Active: {calcStat(crew.specialAbilityArgument, crew.specialAbilityFinalArgument)})
                    </div>
                  )}
                </div>
              </Card>
            );
          })()}

          <Card variant="sunken" className="p-4 space-y-1">
            <div className="flex items-center space-x-2 text-xs font-bold text-emerald-400">
              <Shield className="h-4 w-4" />
              <span>Equipment Mask Slots</span>
            </div>
            <div className="flex items-center space-x-2 text-xs text-slate-300 font-mono">
              <span>Head: #{crew.parts.head || 'None'}</span>
              <span>• Body: #{crew.parts.body || 'None'}</span>
              <span>• Leg: #{crew.parts.leg || 'None'}</span>
            </div>
          </Card>
        </div>

      </Card>

      {/* Prestige Paths Section */}
      {!prestigeLoading && (prestigeTo.length > 0 || prestigeFrom.length > 0) && (
        <Card variant="unstyled" className="rounded-2xl bg-slate-900/90 p-4 sm:p-6 space-y-6 shadow-lg backdrop-blur-sm">
          <div className="flex items-center space-x-2 text-base font-bold text-amber-400">
            <Award className="h-5 w-5" />
            <span>Prestige Paths</span>
          </div>

          {/* Recipes TO make this crew */}
          {prestigeTo.length > 0 && (
            <div className="space-y-3">
              <Text variant="unstyled" as="h3" className="text-sm font-bold text-emerald-400 tracking-wider uppercase">How to get {crew.name}</Text>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {(() => {
                  const seen = new Set();
                  const unique = prestigeTo.filter(r => {
                    const key = [Math.min(r.id1, r.id2), Math.max(r.id1, r.id2)].join('-');
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                  });
                  return unique.map((recipe, idx) => {
                    const c1 = allCrew.find(c => c.id === recipe.id1);
                    const c2 = allCrew.find(c => c.id === recipe.id2);
                    return (
                      <div key={idx} className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-lg bg-slate-950 px-3 py-2">
                        <PrestigeCrewLink to={`/${lang}/library/crew/${recipe.id1}${search}`} crew={c1} crewId={recipe.id1} />
                        <span className="text-base font-bold text-slate-400">+</span>
                        <PrestigeCrewLink to={`/${lang}/library/crew/${recipe.id2}${search}`} crew={c2} crewId={recipe.id2} />
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}

          {/* Recipes FROM this crew (what it can make) */}
          {prestigeFrom.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-slate-800/30">
              <Text variant="unstyled" as="h3" className="text-sm font-bold text-indigo-400 tracking-wider uppercase">What {crew.name} can make</Text>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {(() => {
                  const seen = new Set();
                  const unique = prestigeFrom.filter(r => {
                    const key = [Math.min(r.id1, r.id2), Math.max(r.id1, r.id2), r.toId].join('-');
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                  });
                  return unique.map((recipe, idx) => {
                    const partnerId = recipe.id1 === Number(activeId) ? recipe.id2 : recipe.id1;
                    const partner = allCrew.find(c => c.id === partnerId);
                    const result = allCrew.find(c => c.id === recipe.toId);
                    return (
                      <div key={idx} className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-lg bg-slate-950 px-3 py-2">
                        <PrestigeCrewLink to={`/${lang}/library/crew/${partnerId}${search}`} crew={partner} crewId={partnerId} showPlus />
                        <span className="text-base font-bold text-slate-400">→</span>
                        <PrestigeCrewLink to={`/${lang}/library/crew/${recipe.toId}${search}`} crew={result} crewId={recipe.toId} isResult />
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}
        </Card>
      )}

      {prestigeLoading && (
        <Card variant="detail" className="p-6 text-center">
          <LoadingSkeleton variant="list" count={3} />
        </Card>
      )}

    </div>
  );
}
