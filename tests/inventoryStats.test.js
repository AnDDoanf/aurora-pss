import { describe, expect, it } from 'vitest';
import { calculateInventoryStats, normalizeInventoryEntry } from '../src/features/inventory/inventoryUtils.js';
import { getGearBonusSlotCount } from '../src/features/items/gearBonuses.js';

const crew = { id: 1, finalHp: 10, raw: { EquipmentMask: 3 } };
const itemById = new Map([
  ['1', { enhancementType: 'Hp', enhancementValue: 1.25 }],
  ['2', { itemType: 'Equipment', itemSubType: 'EquipmentBody', enhancementType: 'Stamina', enhancementValue: 2.375, rarity: 'Hero' }]
]);
const equipment = { head: '1', body: '2' };

describe('Gear Loadout stats', () => {
  it('adds fractional gear bonuses after calculating trained stats', () => {
    const { stats } = calculateInventoryStats(crew, {
      equipment,
      training: { hp: 10, sta: 5 },
      secondaryStats: { body: { statKey: 'hp', value: 0.125 } }
    }, itemById);

    expect(stats.find(({ key }) => key === 'hp')).toMatchObject({ trained: 11, equipmentBonus: 1.375, total: 12.375 });
    expect(stats.find(({ key }) => key === 'sta')).toMatchObject({ trained: 5, equipmentBonus: 2.375, total: 7.375 });
  });

  it('uses saved exact bonuses in place of catalog values', () => {
    const entry = normalizeInventoryEntry({
      equipment,
      gearBonusOverrides: { head: 0, body: 3.625, pet: 1.5 }
    }, crew);
    const { stats } = calculateInventoryStats(crew, entry, itemById);

    expect(entry.gearBonusOverrides).toEqual({ head: 0, body: 3.625 });
    expect(stats.find(({ key }) => key === 'hp').equipmentBonus).toBe(0);
    expect(stats.find(({ key }) => key === 'sta').equipmentBonus).toBe(3.625);
  });

  it('adds both Legendary rolls to the fixed enhancement and respects the Hero slot limit', () => {
    const hero = itemById.get('2');
    const legendary = { ...hero, rarity: 'Legendary' };
    const entry = normalizeInventoryEntry({
      equipment,
      secondaryStats: { body: [{ statKey: 'hp', value: 0.625 }, { statKey: 'sta', value: 1.125 }] }
    }, crew);
    const stats = calculateInventoryStats(crew, entry, new Map([...itemById, ['2', legendary]])).stats;
    expect(stats.find(({ key }) => key === 'hp').equipmentBonus).toBe(1.875);
    expect(stats.find(({ key }) => key === 'sta').equipmentBonus).toBe(3.5);
    expect(calculateInventoryStats(crew, entry, itemById).stats.find(({ key }) => key === 'sta').equipmentBonus).toBe(2.375);
    expect(getGearBonusSlotCount({ ...legendary, itemSubType: 'InstantTraining' })).toBe(0);
  });

  it('loads a legacy single bonus as the first roll and preserves an independently saved second roll', () => {
    const entry = normalizeInventoryEntry({
      equipment,
      secondaryStats: { head: { statKey: 'hp', value: 0.75 }, body: [null, { statKey: 'sta', value: 1.125 }] }
    }, crew);
    expect(entry.secondaryStats).toEqual({
      head: [{ statKey: 'hp', value: 0.75 }],
      body: [null, { statKey: 'sta', value: 1.125 }]
    });
  });
});
