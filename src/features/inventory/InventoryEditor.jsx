import React from 'react';
import { createPortal } from 'react-dom';
import { Backpack, Dumbbell, Minus, Package, Plus, X } from 'lucide-react';
import { HoldStepButton } from '../../components/ui/HoldStepButton';
import { RarityBadge } from '../../components/ui/RarityBadge';
import { SpriteFrame } from '../../components/ui/SpriteFrame';
import { TRAINING_STATS, getCrisprTrainingBonus } from '../training/trainingCalculations';
import { getCrewHeadSpriteId } from '../../utils/crewSprites';
import { getGearBonusSlotCount } from '../items/gearBonuses';
import { getGearBonusRolls, hasDecimalGearBonus } from './inventoryUtils';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dropdown } from '../../components/ui/Dropdown';
import { Input } from '../../components/ui/Input';
import { Text } from '../../components/ui/Text';

export function InventoryEditor({
  entry,
  crew,
  capacity,
  spent,
  slots,
  statResult,
  itemsBySubtype,
  itemById,
  formatNumber,
  t,
  onClose,
  onUpdate,
  onUpdateCrispr,
  onUpdateTraining
}) {
  if (!entry || !crew) return null;

  return createPortal((
    <div
      className="inventory-editor-backdrop fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/80 p-2 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        className="inventory-editor-modal max-h-[calc(100dvh-1rem)] w-full max-w-4xl overflow-y-auto rounded-lg bg-slate-900 shadow-2xl sm:max-h-[92vh]"
        role="dialog"
        aria-modal="true"
        aria-label={t('pages.inventory.editCrew', { name: entry.nickname || crew.name })}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="sticky top-0 z-10 flex items-start gap-3 border-b border-slate-800 bg-slate-900 p-4 sm:p-5">
          <SpriteFrame spriteId={crew.profileSpriteId} fallbackSpriteId={getCrewHeadSpriteId(crew)} alt={crew.name} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Text variant="unstyled" as="h2" className="truncate text-lg font-black text-slate-100">{entry.nickname || crew.name}</Text>
              <RarityBadge rarity={crew.rarity} />
            </div>
            <Text variant="micro" as="p" className="mt-1 font-mono">#{crew.id} · {crew.specialAbilityType}</Text>
          </div>
          <Button variant="unstyled" size="icon"
            type="button"
            onClick={onClose}
            aria-label={t('pages.inventory.closeEditor')}
            className="bg-slate-950 text-slate-400 transition hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </Button>
        </header>

        <div className="space-y-6 p-4 sm:p-6">
          <label className="block">
            <Text variant="label" className="mb-1.5 block font-black text-slate-500">
              {t('pages.inventory.nickname')}
            </Text>
            <Input variant="unstyled"
              value={entry.nickname}
              onChange={(event) => onUpdate((current) => ({ ...current, nickname: event.target.value }))}
              placeholder={crew.name}
              className="w-full rounded-lg bg-slate-950 px-3 py-2.5 text-sm font-bold text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </label>

          <section>
            <Text variant="unstyled" as="h3" className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
              <Backpack className="h-3.5 w-3.5 text-indigo-400" />
              {t('pages.inventory.totalStats')}
            </Text>
            <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
              {statResult.stats.map((stat) => (
                <div key={stat.key} className="rounded-md bg-slate-950 px-2 py-2 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <SpriteFrame spriteId={stat.spriteId} alt="" size="xxs" borderless />
                    <span className="text-[9px] font-black text-slate-500">{stat.label}</span>
                  </div>
                  <div className="mt-0.5 font-mono text-sm font-black text-slate-100">{formatNumber(stat.total)}</div>
                  {stat.equipmentBonus > 0 && (
                    <div className="font-mono text-[8px] font-bold text-emerald-400">+{formatNumber(stat.equipmentBonus)}</div>
                  )}
                </div>
              ))}
            </div>
            {statResult.extraBonuses.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {statResult.extraBonuses.map((bonus, index) => (
                  <Badge variant="unstyled" key={`${bonus.itemName}-${index}`} className="rounded-full bg-cyan-500/10 px-2 py-1 text-[9px] font-bold text-cyan-300">
                    {bonus.type} +{formatNumber(bonus.value)}
                  </Badge>
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <Text variant="unstyled" as="h3" className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
                <Dumbbell className="h-3.5 w-3.5 text-indigo-400" />
                {t('pages.inventory.training')}
              </Text>
              <span className="font-mono text-[10px] font-bold text-slate-400">
                {t('pages.inventory.trainingRemaining', {
                  remaining: Math.max(capacity - spent, 0),
                  capacity
                })}
              </span>
            </div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-950/60 p-2.5">
              <div>
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  {t('pages.inventory.crispr')}
                </div>
                <div className="mt-0.5 font-mono text-[9px] text-slate-500">
                  {t('pages.inventory.crisprBonus', { bonus: getCrisprTrainingBonus(entry.crisprCount) })}
                </div>
              </div>
              <div className="grid grid-cols-3 overflow-hidden rounded-lg bg-slate-800 p-0.5">
                {[0, 1, 2].map((count) => (
                  <Button variant="unstyled"
                    key={count}
                    type="button"
                    onClick={() => onUpdateCrispr(count)}
                    className={`min-h-8 min-w-10 rounded-md px-2 text-xs font-black transition ${
                      entry.crisprCount === count
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-300'
                    }`}
                    title={t('pages.inventory.crisprUses', { count })}
                  >
                    {count}
                  </Button>
                ))}
              </div>
            </div>
            <div className="grid gap-x-5 gap-y-2 lg:grid-cols-2">
              {[TRAINING_STATS.slice(0, 5), TRAINING_STATS.slice(5)].map((column, columnIndex) => (
                <div key={columnIndex} className="space-y-2">
                  {column.map((stat) => {
                    const value = Number(entry.training?.[stat.key]) || 0;
                    const combinedStat = statResult.stats.find((item) => item.key === stat.key);
                    const canIncrease = spent < capacity && value < capacity;

                    return (
                      <div
                        key={stat.key}
                        className="grid min-w-0 grid-cols-[34px_minmax(52px,1fr)_52px_126px] items-center gap-2"
                      >
                        <SpriteFrame spriteId={stat.spriteId} alt="" size="xs" borderless />
                        <div className="min-w-0">
                          <div className="text-sm font-black leading-none" style={{ color: stat.color }}>
                            {stat.label}
                          </div>
                          <div className="mt-1 font-mono text-sm font-black leading-none text-cyan-300">
                            {combinedStat ? formatNumber(combinedStat.total) : '—'}
                          </div>
                        </div>
                        <div className="whitespace-nowrap text-right font-mono text-[10px] font-black text-slate-500">
                        </div>
                        <Card variant="unstyled" className="grid grid-cols-[36px_54px_36px] overflow-hidden rounded-lg bg-slate-800 shadow-sm">
                          <HoldStepButton
                            direction={-1}
                            disabled={value <= 0}
                            onStep={(delta) => onUpdateTraining(stat.key, value + delta)}
                            className="flex h-9 items-center justify-center text-indigo-300 transition hover:bg-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-30"
                            label={t('training.decrease', { stat: stat.label })}
                          >
                            <Minus className="h-4 w-4" />
                          </HoldStepButton>
                          <Input variant="unstyled"
                            type="number"
                            min="0"
                            max={capacity}
                            value={value}
                            onChange={(event) => onUpdateTraining(stat.key, event.target.value)}
                            className="training-number-input training-stat-input h-9 min-w-0 px-1 text-center font-mono text-base font-black outline-none"
                            aria-label={t('pages.inventory.trainingStat', { stat: stat.label })}
                          />
                          <HoldStepButton
                            direction={1}
                            disabled={!canIncrease}
                            onStep={(delta) => onUpdateTraining(stat.key, value + delta)}
                            className="flex h-9 items-center justify-center text-indigo-300 transition hover:bg-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-30"
                            label={t('training.increase', { stat: stat.label })}
                          >
                            <Plus className="h-4 w-4" />
                          </HoldStepButton>
                        </Card>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </section>

          <section>
            <Text variant="unstyled" as="h3" className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
              <Package className="h-3.5 w-3.5 text-indigo-400" />
              {t('pages.inventory.equipment')}
            </Text>
            {slots.length === 0 ? (
              <Text variant="unstyled" as="p" className="rounded-md bg-slate-950 p-3 text-xs text-slate-500">{t('pages.inventory.noSlots')}</Text>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {slots.map((slot) => {
                  const availableItems = itemsBySubtype.get(slot.subtype) || [];
                  const selectedItem = itemById.get(String(entry.equipment?.[slot.key] || ''));
                  const bonusSlotCount = getGearBonusSlotCount(selectedItem);
                  const rolls = getGearBonusRolls(entry, slot.key, bonusSlotCount);
                  const updateRoll = (index, changes) => onUpdate((current) => {
                    const bonuses = getGearBonusRolls(current, slot.key, bonusSlotCount);
                    bonuses[index] = { statKey: '', value: 0, ...bonuses[index], ...changes };
                    return { ...current, secondaryStats: { ...current.secondaryStats, [slot.key]: bonuses } };
                  });
                  return (
                    <div key={slot.key} className="rounded-md bg-slate-950 p-2.5">
                      <div className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3">
                        <Card variant="unstyled" className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-md border border-slate-800 bg-slate-900">
                          {selectedItem ? (
                            <SpriteFrame spriteId={selectedItem.imageSpriteId} fallbackSpriteId={selectedItem.logoSpriteId} alt={selectedItem.name} size="md" borderless />
                          ) : (
                            <Package className="h-6 w-6 text-slate-600" />
                          )}
                        </Card>
                        <span className="min-w-0">
                          <span className="mb-1 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                            {t(`pages.inventory.slots.${slot.key}`)}
                          </span>
                          <Dropdown variant="unstyled"
                            value={entry.equipment?.[slot.key] || ''}
                            aria-label={t(`pages.inventory.slots.${slot.key}`)}
                            onChange={(event) => {
                              const itemId = event.target.value;
                              onUpdate((current) => {
                                const secondaryStats = { ...current.secondaryStats };
                                const gearBonusOverrides = { ...current.gearBonusOverrides };
                                delete secondaryStats[slot.key];
                                delete gearBonusOverrides[slot.key];
                                return {
                                  ...current,
                                  equipment: { ...current.equipment, [slot.key]: itemId || null },
                                  secondaryStats,
                                  gearBonusOverrides
                                };
                              });
                            }}
                            className="w-full rounded-md bg-slate-800 px-2 py-2 text-[11px] font-bold text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500/40"
                          >
                            <option value="">{t('pages.inventory.emptySlot')}</option>
                            {availableItems.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.name} · {item.enhancementType && item.enhancementType !== 'None'
                                  ? `+${formatNumber(item.enhancementValue)} ${item.enhancementType}`
                                  : t('pages.inventory.noBonus')}
                              </option>
                            ))}
                          </Dropdown>
                        </span>
                      </div>

                      {hasDecimalGearBonus(selectedItem) && (
                        <label className="mt-2 flex items-center justify-between gap-2 border-t border-slate-800 pt-2 text-xs text-slate-300">
                          <span>{t('pages.inventory.gearBonusOverride', { stat: selectedItem.enhancementType === 'Hp' ? 'HP' : 'STA' })}</span>
                          <Input variant="unstyled"
                            key={selectedItem.id}
                            type="number"
                            min="0"
                            step="any"
                            value={entry.gearBonusOverrides?.[slot.key] ?? ''}
                            placeholder={String(selectedItem.enhancementValue ?? 0)}
                            onChange={(event) => {
                              const { value, valueAsNumber } = event.target;
                              if (value && (!Number.isFinite(valueAsNumber) || valueAsNumber < 0)) return;
                              onUpdate((current) => {
                                const gearBonusOverrides = { ...current.gearBonusOverrides };
                                if (value === '') delete gearBonusOverrides[slot.key];
                                else gearBonusOverrides[slot.key] = valueAsNumber;
                                return { ...current, gearBonusOverrides };
                              });
                            }}
                            className="training-number-input w-24 rounded-md bg-slate-800 px-2 py-2 text-center font-mono text-xs text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500/40"
                          />
                        </label>
                      )}

                      {bonusSlotCount > 0 && (
                        <div className="mt-2 space-y-2 border-t border-slate-800 pt-2">
                          {Array.from({ length: bonusSlotCount }, (_, index) => {
                            const roll = rolls[index] || { statKey: '', value: 0 };
                            const label = t('pages.inventory.bonusRoll', { number: index + 1 });
                            return (
                              <div key={index} className="space-y-1">
                                <Text variant="unstyled" as="p" className="text-[9px] font-black uppercase tracking-wider text-amber-400">{label}</Text>
                                <div className="grid grid-cols-[minmax(0,1fr)_96px] gap-2">
                                  <Dropdown variant="unstyled"
                                    value={roll.statKey}
                                    aria-label={`${label} · ${t('pages.inventory.secondaryStat')}`}
                                    onChange={(event) => updateRoll(index, { statKey: event.target.value })}
                                    className="min-w-0 rounded-md bg-slate-800 px-2 py-2 text-[11px] font-bold text-slate-100 outline-none focus:ring-1 focus:ring-amber-500/40"
                                  >
                                    <option value="">{t('pages.inventory.selectSecondaryStat')}</option>
                                    {TRAINING_STATS.map((stat) => (
                                      <option key={stat.key} value={stat.key}>{stat.label}</option>
                                    ))}
                                  </Dropdown>
                                  <Input variant="unstyled"
                                    type="number"
                                    min="0"
                                    max="999"
                                    step={roll.statKey === 'hp' || roll.statKey === 'sta' ? 'any' : '0.1'}
                                    value={roll.value || 0}
                                    disabled={!roll.statKey}
                                    aria-label={`${label} · ${t('pages.inventory.secondaryValue')}`}
                                    onChange={(event) => updateRoll(index, {
                                      value: Math.min(Math.max(Number(event.target.value) || 0, 0), 999)
                                    })}
                                    className="training-number-input rounded-md bg-slate-800 px-2 py-2 text-center font-mono text-xs font-black text-slate-100 outline-none focus:ring-1 focus:ring-amber-500/40 disabled:opacity-40"
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  ), document.body);
}
