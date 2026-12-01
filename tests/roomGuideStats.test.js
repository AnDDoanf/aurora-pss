import { describe, expect, it } from 'vitest';
import rooms from '../public/data/active/rooms.json';
import { getGuideRoomStats, roomsForChapter, roomStatsSections } from '../src/features/guide/roomGuideStats';

const values = (raw, projectile) =>
  Object.fromEntries(getGuideRoomStats(raw, projectile).map(({ key, value }) => [key, value]));

describe('room guide stats', () => {
  it('lists each chapter and keeps distinct room variants in the same family', () => {
    for (const chapter of roomStatsSections) {
      expect(roomsForChapter(rooms, chapter).length).toBeGreaterThan(0);
    }
    const traps = roomsForChapter(rooms, 'teleport')
      .filter(room => room.rootId === 469)
      .map(room => room.levels.at(-1).name);
    expect(traps).toEqual(expect.arrayContaining([
      expect.stringMatching(/^Zaki Tentacle Garden Lv\d+$/),
      expect.stringMatching(/^Disintegrator Gate Lv\d+$/),
    ]));
    expect(traps).toHaveLength(2);
  });

  it('converts shield and engine values and preserves passive operation and zero evasion capacity', () => {
    expect(values({
      RoomType: 'Shield', RootRoomDesignId: 705, MaxSystemPower: 2, Capacity: 4, ManufactureCapacity: 0,
    })).toMatchObject({ hp: 2, power: 0, shieldCapacity: 4, shieldRestore: 0 });
    expect(values({
      RoomType: 'Engine', Capacity: 0, ManufactureCapacity: 75, CooldownTime: 20,
    })).toMatchObject({ maxEvasion: 0, evasionRestore: 0.0075, evasionInterval: 0.5 });
  });

  it('uses each room type’s units for special stats', () => {
    expect(values({ RoomType: 'Stealth', Capacity: 280 })).toMatchObject({ cloakDuration: 7 });
    expect(values({ RoomType: 'Radar', Capacity: 80 })).toMatchObject({ detectionTime: 2 });
    expect(values({ RoomType: 'Teleport', Range: 3, ReloadTime: 360 })).toMatchObject({ crewPerCharge: 3, reload: 9 });
    expect(values({ RoomType: 'Android', Capacity: 42, Range: 2 })).toMatchObject({ droidCapacity: 42, droidLimit: 2 });
    expect(values({ RoomType: 'AntiCraft', Range: 7500, MinRange: 600 }, { CraftDamage: 0.5, Volley: 4 }))
      .toMatchObject({ minRange: 600, maxRange: 7500, craftDamage: 0.5, volley: 4 });
  });

  it('uses level-specific berths and separates fleet receiving from donation', () => {
    const bedroom = rooms.find(room => room.rootId === 2);
    expect(values(bedroom.levels[0].raw).addedBerths).toBe(1);
    expect(values(bedroom.levels.at(-1).raw).addedBerths).toBeGreaterThan(1);

    const fleet = rooms.find(room => room.rootId === 132);
    expect(values(fleet.levels[0].raw)).toMatchObject({ fleetReceive: 1, fleetDonate: 2 });
    expect(values(fleet.levels.at(-1).raw)).toMatchObject({ fleetReceive: 3, fleetDonate: 5 });
    expect(values(rooms.find(room => room.rootId === 297).levels[0].raw)).not.toHaveProperty('fleetReceive');
  });

  it('lists medical and revival rooms only under utility and excludes destroyed room designs', () => {
    const nonCombat = roomsForChapter(rooms, 'nonCombat').map(room => room.rootId);
    const utility = roomsForChapter(rooms, 'utility').map(room => room.rootId);
    expect(nonCombat).toEqual(expect.arrayContaining([2, 132]));
    expect(nonCombat).not.toContain(204);
    expect(nonCombat).not.toContain(846);
    expect(nonCombat).not.toContain(473);
    expect(utility).toEqual(expect.arrayContaining([204, 421, 493, 846]));
    expect(utility).not.toContain(474);
  });
});
