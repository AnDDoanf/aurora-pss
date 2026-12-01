import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LoadingSkeleton } from '../../components/ui/Skeleton';
import { useSearchParams } from 'react-router-dom';
import { Backpack, Search, UserPlus } from 'lucide-react';
import { InfiniteGallery } from '../../components/ui/InfiniteGallery';
import { useTranslation } from '../../i18n/useTranslation';
import { TRAINING_STATS, clampTrainingAllocation, getTrainingCapacity } from '../training/trainingCalculations';
import { InventoryCard } from './InventoryCard';
import { InventoryEditor } from './InventoryEditor';
import { isCrewEquipment } from '../items/gearBonuses';
import {
  calculateInventoryStats,
  createInventoryEntry,
  getCrewEquipmentSlots,
  getGearBonusRolls,
  loadInventory,
  normalizeInventoryEntry,
  saveInventory
} from './inventoryUtils';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dropdown } from '../../components/ui/Dropdown';
import { SearchInput } from '../../components/ui/Input';
import { Text } from '../../components/ui/Text';

const numberFormatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 6 });
const formatNumber = (value) => numberFormatter.format(Number(value) || 0);

export function InventoryPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [crews, setCrews] = useState([]);
  const [items, setItems] = useState([]);
  const [entries, setEntries] = useState(loadInventory);
  const [crewSearch, setCrewSearch] = useState('');
  const [selectedCrewId, setSelectedCrewId] = useState('');
  const [activeEntryId, setActiveEntryId] = useState(null);
  const [loading, setLoading] = useState(true);
  const importedQueryRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/data/active/crew.json').then((response) => response.json()),
      fetch('/data/active/items.json').then((response) => response.json())
    ]).then(([crewData, itemData]) => {
      if (cancelled) return;
      setCrews(crewData);
      setItems(itemData.filter(isCrewEquipment));
      const crewById = new Map(crewData.map((crew) => [String(crew.id), crew]));
      setEntries((current) => current
        .filter((entry) => crewById.has(String(entry.crewId)))
        .map((entry) => normalizeInventoryEntry(entry, crewById.get(String(entry.crewId)))));
      setLoading(false);
    }).catch(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    saveInventory(entries);
  }, [entries]);

  const crewById = useMemo(
    () => new Map(crews.map((crew) => [String(crew.id), crew])),
    [crews]
  );
  const itemById = useMemo(
    () => new Map(items.map((item) => [String(item.id), item])),
    [items]
  );
  const itemsBySubtype = useMemo(() => {
    const grouped = new Map();
    for (const item of items) {
      const group = grouped.get(item.itemSubType) || [];
      group.push(item);
      grouped.set(item.itemSubType, group);
    }
    for (const group of grouped.values()) {
      group.sort((a, b) => a.name.localeCompare(b.name) || Number(b.rank) - Number(a.rank));
    }
    return grouped;
  }, [items]);

  useEffect(() => {
    if (loading || importedQueryRef.current) return;
    const importedIds = (searchParams.get('ids') || '').split(',').filter((id) => crewById.has(id));
    if (importedIds.length > 0) {
      setEntries((current) => [...current, ...importedIds.map(createInventoryEntry)]);
    }
    importedQueryRef.current = true;
    if (searchParams.has('ids')) setSearchParams({}, { replace: true });
  }, [crewById, loading, searchParams, setSearchParams]);

  const filteredCrews = useMemo(() => {
    const query = crewSearch.trim().toLowerCase();
    return crews
      .filter((crew) => !query || crew.name.toLowerCase().includes(query) || String(crew.id).includes(query))
      .slice(0, 100);
  }, [crewSearch, crews]);

  useEffect(() => {
    if (!selectedCrewId || !filteredCrews.some((crew) => String(crew.id) === selectedCrewId)) {
      setSelectedCrewId(filteredCrews[0] ? String(filteredCrews[0].id) : '');
    }
  }, [filteredCrews, selectedCrewId]);

  useEffect(() => {
    if (!activeEntryId) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setActiveEntryId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeEntryId]);

  const updateEntry = (instanceId, updater) => {
    setEntries((current) => current.map((entry) => (
      entry.instanceId === instanceId ? updater(entry) : entry
    )));
  };

  const addCrew = () => {
    if (!selectedCrewId) return;
    setEntries((current) => [...current, createInventoryEntry(selectedCrewId)]);
  };

  const duplicateCrew = (source) => {
    const duplicate = createInventoryEntry(source.crewId);
    duplicate.nickname = source.nickname;
    duplicate.crisprCount = source.crisprCount;
    duplicate.training = { ...source.training };
    duplicate.equipment = { ...source.equipment };
    duplicate.gearBonusOverrides = { ...source.gearBonusOverrides };
    duplicate.secondaryStats = Object.fromEntries(
      Object.keys(source.secondaryStats || {}).map((slot) => [
        slot, getGearBonusRolls(source, slot, 2).map((bonus) => bonus && { ...bonus })
      ])
    );
    setEntries((current) => [...current, duplicate]);
  };

  const removeCrew = (instanceId) => {
    setEntries((current) => current.filter((entry) => entry.instanceId !== instanceId));
    if (activeEntryId === instanceId) setActiveEntryId(null);
  };

  const updateTraining = (entry, statKey, nextValue) => {
    const crew = crewById.get(String(entry.crewId));
    const capacity = getTrainingCapacity(crew, entry.crisprCount);
    const otherSpent = TRAINING_STATS.reduce((sum, stat) => (
      stat.key === statKey ? sum : sum + (Number(entry.training?.[stat.key]) || 0)
    ), 0);
    const value = Math.min(Math.max(Math.round(Number(nextValue) || 0), 0), Math.max(capacity - otherSpent, 0));
    updateEntry(entry.instanceId, (current) => ({
      ...current,
      training: { ...current.training, [statKey]: value }
    }));
  };

  const updateCrisprCount = (entry, nextCount) => {
    const crew = crewById.get(String(entry.crewId));
    const crisprCount = Math.min(Math.max(Math.trunc(Number(nextCount) || 0), 0), 2);
    const capacity = getTrainingCapacity(crew, crisprCount);
    updateEntry(entry.instanceId, (current) => ({
      ...current,
      crisprCount,
      training: clampTrainingAllocation(current.training, capacity)
    }));
  };

  const activeEntry = entries.find((entry) => entry.instanceId === activeEntryId);
  const activeCrew = activeEntry ? crewById.get(String(activeEntry.crewId)) : null;
  const activeCapacity = activeCrew ? getTrainingCapacity(activeCrew, activeEntry.crisprCount) : 0;
  const activeSpent = activeEntry
    ? TRAINING_STATS.reduce((sum, stat) => sum + (Number(activeEntry.training?.[stat.key]) || 0), 0)
    : 0;

  if (loading) {
    return <LoadingSkeleton page variant="list" />;
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <Text variant="h1">{t('pages.inventory.title')}</Text>
          <Text variant="caption" as="p" className="mt-1">{t('pages.inventory.description')}</Text>
        </div>
      </div>

      <Card as="section" className="p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-black text-slate-100">
          <UserPlus className="h-4 w-4 text-indigo-400" />
          {t('pages.inventory.addCrew')}
        </div>
        <div className="grid gap-2 sm:grid-cols-[minmax(180px,0.8fr)_minmax(220px,1.2fr)_auto]">
          <label className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <SearchInput variant="compact" type="text"
              value={crewSearch}
              onChange={(event) => setCrewSearch(event.target.value)}
              placeholder={t('pages.inventory.searchCrew')}
            />
          </label>
          <Dropdown variant="solid"
            value={selectedCrewId}
            onChange={(event) => setSelectedCrewId(event.target.value)}
            className="w-full px-3 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/30"
          >
            {filteredCrews.map((crew) => (
              <option key={crew.id} value={crew.id}>{crew.name} · #{crew.id} · {crew.rarity}</option>
            ))}
          </Dropdown>
          <Button variant="primary" size="large"
            type="button"
            onClick={addCrew}
            disabled={!selectedCrewId}
            className="inline-flex min-h-10 items-center justify-center gap-2 text-xs font-black transition disabled:opacity-40"
          >
            <UserPlus className="h-4 w-4" />
            {t('pages.inventory.add')}
          </Button>
        </div>
      </Card>

      {entries.length === 0 ? (
        <Card variant="unstyled" className="rounded-lg border border-dashed border-slate-800 bg-slate-900/50 px-6 py-16 text-center">
          <Backpack className="mx-auto h-10 w-10 text-slate-600" />
          <Text variant="body" className="mt-3 font-bold">{t('pages.inventory.empty')}</Text>
          <Text variant="unstyled" as="p" className="mt-1 text-xs text-slate-500">{t('pages.inventory.emptyHint')}</Text>
        </Card>
      ) : (
        <InfiniteGallery
          items={entries}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          renderItem={(entry, index) => {
            const crew = crewById.get(String(entry.crewId));
            if (!crew) return null;
            const capacity = getTrainingCapacity(crew, entry.crisprCount);
            const spent = TRAINING_STATS.reduce((sum, stat) => sum + (Number(entry.training?.[stat.key]) || 0), 0);
            return (
              <InventoryCard
                key={entry.instanceId}
                entry={entry}
                crew={crew}
                copyNumber={index + 1}
                slots={getCrewEquipmentSlots(crew)}
                stats={calculateInventoryStats(crew, entry, itemById).stats}
                spent={spent}
                capacity={capacity}
                itemById={itemById}
                formatNumber={formatNumber}
                t={t}
                onOpen={() => setActiveEntryId(entry.instanceId)}
                onDuplicate={() => duplicateCrew(entry)}
                onRemove={() => removeCrew(entry.instanceId)}
              />
            );
          }}
        />
      )}

      <InventoryEditor
        entry={activeEntry}
        crew={activeCrew}
        capacity={activeCapacity}
        spent={activeSpent}
        slots={activeCrew ? getCrewEquipmentSlots(activeCrew) : []}
        statResult={activeCrew
          ? calculateInventoryStats(activeCrew, activeEntry, itemById)
          : { stats: [], extraBonuses: [] }}
        itemsBySubtype={itemsBySubtype}
        itemById={itemById}
        formatNumber={formatNumber}
        t={t}
        onClose={() => setActiveEntryId(null)}
        onUpdate={(updater) => updateEntry(activeEntry.instanceId, updater)}
        onUpdateCrispr={(value) => updateCrisprCount(activeEntry, value)}
        onUpdateTraining={(statKey, value) => updateTraining(activeEntry, statKey, value)}
      />
    </div>
  );
}

export default InventoryPage;
