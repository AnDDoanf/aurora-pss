import { describe, expect, it } from 'vitest';
import { buildWeaponDps, DPS_TYPES } from '../src/features/guide/weaponDps';
import { localizedRoomGuideSlug, roomGuideChapter } from '../src/features/guide/roomGuideRoutes';
import { replaceLanguageInPath } from '../src/i18n/languages';
import rooms from '../public/data/active/rooms.json';
import missiles from '../public/data/active/missiles.json';
import crafts from '../public/data/active/crafts.json';
import items from '../public/data/active/items.json';
import { projectileShieldDamage, projectileTracking } from '../src/utils/projectileStats';
import { calculateWeaponMetrics } from '../src/features/tools/utils/capacityCalculations';

describe('room guide DPS', () => {
  const weapons = buildWeaponDps(rooms, missiles, crafts, items);

  it('keeps platform variants and uses compatible ammunition at its highest tier', () => {
    const missilePod = weapons.filter(weapon => weapon.name.startsWith('Missile Pod'));
    expect(missilePod.map(weapon => weapon.name)).toEqual(expect.arrayContaining([
      expect.stringMatching(/^Missile Pod Lv\d+ · Rocket Lv\d+$/),
    ]));
    expect(missilePod.every(weapon => !weapon.name.includes('Torpedo'))).toBe(true);
    expect(weapons.map(weapon => weapon.name)).toEqual(expect.arrayContaining([
      ...['Railgun', 'Laser Blaster', 'Photon Disruptor', 'Coilgun'].map(name =>
        expect.stringMatching(new RegExp(`^${name} Lv\\d+$`)),
      ),
    ]));
    expect(new Set(weapons.map(weapon => weapon.id)).size).toBe(weapons.length);
  });

  it('uses room cycles for single-use craft and attack cycles for flying craft', () => {
    const rocketRoom = rooms.find(room => room.rootId === 518);
    const { raw: room } = rocketRoom.levels.reduce((a, b) => a.level > b.level ? a : b);
    const craft = crafts.find(craft => craft.CraftDesignId === room.CraftDesignId);
    const projectile = missiles.find(missile => missile.MissileDesignId === craft.MissileDesignId);
    const [rocket] = buildWeaponDps([rocketRoom], [projectile], [craft], []);
    expect(rocket.basis).toBe('launch');
    expect(rocket.dps.HullDamage).toBeCloseTo(
      projectile.HullDamage * craft.Volley * 40 / Math.max(room.CooldownTime, room.ReloadTime),
    );
    const interceptor = weapons.find(weapon => /^Hangar Lv\d+ · Interceptor/.test(weapon.name));
    expect(interceptor.basis).toBe('craft');
    expect(DPS_TYPES.some(({ key }) => interceptor.dps[key] > 0)).toBe(true);
    expect(weapons.find(weapon => weapon.name.startsWith('Doomlaser')).ranked).toBe(false);
  });

  it('excludes tracking from shield DPS for rockets and cruise missiles', () => {
    const affected = weapons.filter(weapon => /Tracker Barrage|Wildling Rockets|Mimic Lv|Cruise Missile Launcher/.test(weapon.name));
    expect(affected).toHaveLength(4);
    expect(affected.every(weapon => weapon.dps.ShieldDamage === 0)).toBe(true);
    expect(affected.every(weapon => weapon.tracking > 0)).toBe(true);
    expect(affected.find(weapon => weapon.name.includes('Tracker Barrage')).dps.SystemDamage).toBeGreaterThan(0);
    expect(weapons.find(weapon => weapon.name.startsWith('Laser Blaster')).dps.ShieldDamage).toBeGreaterThan(0);
    expect(weapons.find(weapon => /Hangar Lv\d+ · Shieldbuster/.test(weapon.name)).dps.ShieldDamage).toBeGreaterThan(0);
  });

  it('keeps tracking per projectile separate from damage in capacity calculations', () => {
    const rocket = { MissileType: 'Rocket', ShieldDamage: 8, SystemDamage: 1, Volley: 6 };
    expect(projectileTracking(rocket)).toBe(8);
    expect(projectileTracking({ ...rocket, TrackingDamage: 2 })).toBe(2);
    expect(projectileShieldDamage(rocket)).toBe(0);
    const metrics = calculateWeaponMetrics({
      assignedPower: 1, maxPower: 1, selectedAmmo: rocket, baseStats: { ReloadTime: 120 },
    });
    expect(metrics.shieldDmgRate).toBe(0);
    expect(metrics.systemDmgRate).toBeGreaterThan(0);
  });

  it('includes the room sprite and description on cards for damaging and support loadouts', () => {
    const decoys = weapons.filter(weapon => weapon.roomName.startsWith('Decoy Drone Bay'));
    expect(decoys.length).toBeGreaterThan(0);
    expect(decoys.every(weapon => weapon.spriteId > 0 && weapon.roomDescription && weapon.loadoutName)).toBe(true);
    expect(decoys.every(weapon => DPS_TYPES.every(({ key }) => weapon.dps[key] === 0))).toBe(true);
  });

  it('preserves the room chapter when switching locales', () => {
    expect(localizedRoomGuideSlug('ten-lua', 'es')).toBe('missiles');
    expect(localizedRoomGuideSlug('missiles', 'vi')).toBe('ten-lua');
    expect(roomGuideChapter(localizedRoomGuideSlug('gioi-thieu', 'jp'))).toBe('overview');
    expect(replaceLanguageInPath('/vi/guide/rooms/ten-lua', 'es')).toBe('/es/guide/rooms/missiles');
    expect(replaceLanguageInPath('/en/guide/rooms', 'vi')).toBe('/vi/guide/rooms');
  });
});
