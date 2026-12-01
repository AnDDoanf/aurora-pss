import { projectileShieldDamage, projectileTracking } from '../../utils/projectileStats.js';
import { getGuideRoomStats, roomVariants } from './roomGuideStats.js';

export const DPS_TYPES = [
  { key: 'SystemDamage', type: 'system', color: '#fb923c' },
  { key: 'HullDamage', type: 'hull', color: '#fb7185' },
  { key: 'ShieldDamage', type: 'shield', color: '#38bdf8' },
  { key: 'CharacterDamage', type: 'crew', color: '#c084fc' },
  { key: 'DirectSystemDamage', type: 'armorPiercing', color: '#facc15' },
  { key: 'CraftDamage', type: 'craft', color: '#34d399' },
];

const ticksPerSecond = 40;
export const weaponSections = ['laser', 'missile', 'craft', 'superweapon', 'antiCraft'];
const weaponGuideOverrides = { 704: 'craft', 839: 'laser' };
const roomTypeSections = {
  Laser: 'laser',
  Cannon: 'laser',
  Missile: 'missile',
  StationMissile: 'missile',
  Carrier: 'craft',
  AntiCraft: 'antiCraft',
};
const attackTypes = new Set(['Fighter', 'Default', 'Bomber', 'Kamikaze']);

function calculateDps(projectile, reload, cooldown, volley, delay) {
  // Cooldown starts at the first shot and runs independently of reload.
  const cycle = Math.max(cooldown, reload + (volley - 1) * delay);
  return Object.fromEntries(DPS_TYPES.map(({ key }) => [
    key, cycle > 0
      ? Math.max(0, (key === 'ShieldDamage' ? projectileShieldDamage(projectile) : projectile[key]) || 0) * volley * ticksPerSecond / cycle
      : 0,
  ]));
}

function getDps(room, projectile, craft, item) {
  const { ReloadTime, CooldownTime = 0 } = room.raw;
  const reload = ReloadTime * 100 / (item?.ReloadModifier || 100);
  const volley = craft?.Volley || projectile?.Volley || 1;
  const delay = craft?.VolleyDelay ?? projectile?.VolleyDelay ?? 0;
  const airborne = craft && craft.CraftAttackType !== 'Kamikaze';
  const basis = airborne ? 'craft' : craft ? 'launch' : 'room';
  return {
    basis,
    tracking: projectileTracking(projectile),
    dps: calculateDps(
      projectile || {},
      airborne ? craft.Reload : reload,
      airborne ? 0 : CooldownTime,
      volley,
      delay,
    ),
  };
}

export function buildWeaponDps(rooms, missiles, crafts, items) {
  const missilesById = new Map(missiles.map(missile => [missile.MissileDesignId, missile]));
  const craftsById = new Map(crafts.map(craft => [craft.CraftDesignId, craft]));
  const loadoutsByRank = new Map();

  for (const { raw: item } of items) {
    if (!item || !['Craft', 'Missile'].includes(item.ItemType)) continue;
    const craft = item.ItemType === 'Craft' ? craftsById.get(item.CraftDesignId) : null;
    const missile = missilesById.get(craft?.MissileDesignId || item.MissileDesignId);
    if (item.ItemType === 'Craft' ? !craft : !missile) continue;
    const rank = `${item.ItemType}:${item.Rank}`;
    if (!loadoutsByRank.has(rank)) loadoutsByRank.set(rank, []);
    loadoutsByRank.get(rank).push({ item, craft, missile });
  }

  return rooms.flatMap(group =>
    roomVariants(group.levels).flatMap(levels => {
      const room = levels.at(-1);
      const { raw } = room;
      const section = weaponGuideOverrides[group.rootId] ?? (raw.CategoryType === 'Superweapon'
        ? 'superweapon'
        : roomTypeSections[raw.RoomType] || roomTypeSections[group.type]);
      if (!section || !(raw.ReloadTime > 0)) return [];

      const addWeapon = (label, missile, craft, item) => ({
        id: item ? `${room.id}:${item.ItemDesignId}` : String(room.id),
        name: label,
        roomId: room.id,
        roomName: room.name,
        roomDescription: raw.RoomDescription,
        spriteId: room.imageSpriteId || raw.ImageSpriteId,
        fallbackSpriteId: raw.LogoSpriteId,
        loadoutId: item?.ItemDesignId,
        loadoutName: item?.ItemDesignName,
        loadoutDescription: item?.ItemDesignDescription,
        roomStats: section === 'antiCraft' ? getGuideRoomStats(raw, missile) : undefined,
        section,
        // Doomlaser has a 10,000-shot volley and 999,999 shield damage in the catalog.
        ranked: group.rootId !== 793,
        ...getDps(room, missile, craft, item),
      });

      const fixedCraft = craftsById.get(room.craftId || raw.CraftDesignId);
      const fixedMissile = missilesById.get(room.missileId || raw.MissileDesignId) || raw.MissileDesign;
      if (fixedCraft) {
        return [addWeapon(room.name, missilesById.get(fixedCraft.MissileDesignId), fixedCraft)];
      }
      if (fixedMissile) return [addWeapon(room.name, fixedMissile)];

      const loadouts = new Map();
      const compatible = loadoutsByRank.get(`${raw.ManufactureType}:${raw.ItemRank}`) ?? [];
      for (const { item, craft, missile } of compatible) {
        if (item.MinRoomLevel > room.level) continue;
        const root = craft
          ? craft.RootCraftDesignId || craft.CraftDesignId
          : missile.RootMissileDesignId || missile.MissileDesignId;
        const previous = loadouts.get(root)?.item;
        if (!previous || previous.Level < item.Level
          || (previous.Level === item.Level && previous.ItemDesignId < item.ItemDesignId)) {
          loadouts.set(root, { item, craft, missile });
        }
      }
      if (loadouts.size === 0 && raw.ManufactureType === 'Craft') {
        return [addWeapon(room.name, null)];
      }
      return [...loadouts.values()].map(({ item, craft, missile }) =>
        addWeapon(`${room.name} · ${item.ItemDesignName}`,
          !craft || attackTypes.has(craft.CraftAttackType) ? missile : null, craft, item),
      );
    }),
  );
}
