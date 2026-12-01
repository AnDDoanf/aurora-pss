const sectionsByType = {
  Shield: 'shields',
  Engine: 'engines',
  Stealth: 'cloak',
  Radar: 'cloak',
  AntiCraft: 'antiCraft',
  Teleport: 'teleport',
  AntiTeleport: 'teleport',
  Trap: 'teleport',
  Android: 'android',
  Bedroom: 'nonCombat',
  Council: 'nonCombat',
  Training: 'nonCombat',
  Command: 'nonCombat',
  Research: 'nonCombat',
  Storage: 'nonCombat',
  Mineral: 'nonCombat',
  Gas: 'nonCombat',
  Printer: 'nonCombat',
  Supply: 'nonCombat',
  Recycling: 'nonCombat',
  Medical: 'utility',
  Reviver: 'utility',
  Booster: 'utility',
  Reactor: 'utility',
  Bridge: 'utility',
  Lift: 'utility',
  Corridor: 'utility',
};

export const roomStatsSections = new Set(Object.values(sectionsByType));
const ticksPerSecond = 40;
const roomTypeOrder = Object.keys(sectionsByType);

export function roomVariants(levels) {
  const variants = new Map();
  for (const room of levels) {
    const name = room.name.replace(/\s+Lv\.?\s*\d+$/i, '');
    if (!variants.has(name)) variants.set(name, []);
    variants.get(name).push(room);
  }
  return [...variants.entries()]
    .filter(([name]) => !name.endsWith(' Base') || !variants.has(name.slice(0, -5)))
    .map(([, rooms]) => rooms.sort((a, b) => a.level - b.level));
}

export function roomsForChapter(groups, chapter) {
  const rooms = groups.flatMap(group => roomVariants(group.levels).flatMap(levels => {
    const room = levels.at(-1);
    const section = sectionsByType[room.raw.RoomType]
      || (room.raw.ManufactureType === 'Android' ? 'android' : undefined);
    return section === chapter && !room.name.startsWith('Destroyed ') ? [{ rootId: group.rootId, levels }] : [];
  }));
  if (chapter === 'nonCombat' || chapter === 'utility') {
    rooms.sort((a, b) => roomTypeOrder.indexOf(a.levels.at(-1).raw.RoomType)
      - roomTypeOrder.indexOf(b.levels.at(-1).raw.RoomType));
  }
  return rooms;
}

export function getGuideRoomStats(room, projectile) {
  const stats = [];
  function add(key, value, unit) {
    if (Number.isFinite(value)) stats.push({ key, value, unit });
  }

  if (room.Columns > 0 && room.Rows > 0) {
    stats.push({ key: 'size', value: [room.Columns, room.Rows] });
  }
  if (room.MaxSystemPower > 0) add('hp', room.MaxSystemPower);
  // Shield Capacitors use the power field for their HP, but operate passively.
  if (room.RootRoomDesignId === 705 || room.RoomDesignId === 705) add('power', 0);
  else if (room.MaxSystemPower > 0) add('power', room.MaxSystemPower);
  if (room.MinShipLevel > 0) add('shipLevel', room.MinShipLevel);
  if (room.DefaultDefenceBonus > 0) add('defense', room.DefaultDefenceBonus);
  if (room.ReloadTime > 0) add('reload', room.ReloadTime / ticksPerSecond, 'second');
  if (room.CooldownTime > 0) {
    add(room.RoomType === 'Engine' ? 'evasionInterval' : 'cooldown', room.CooldownTime / ticksPerSecond, 'second');
  }

  switch (room.RoomType) {
    case 'Shield':
      add('shieldCapacity', room.Capacity);
      add('shieldRestore', room.ManufactureCapacity / 100);
      break;
    case 'Engine':
      add('maxEvasion', room.Capacity / 100, 'percent');
      add('evasionRestore', room.ManufactureCapacity / 10000, 'percent');
      break;
    case 'Stealth':
      add('cloakDuration', room.Capacity / ticksPerSecond, 'second');
      break;
    case 'Radar':
      add('detectionTime', room.Capacity / ticksPerSecond, 'second');
      break;
    case 'AntiCraft':
      add('minRange', room.MinRange);
      if (room.Range > 0) add('maxRange', room.Range);
      add('craftDamage', projectile?.CraftDamage);
      if (projectile?.Volley > 0) add('volley', projectile.Volley);
      break;
    case 'Teleport':
      if (room.Range > 0) add('crewPerCharge', room.Range);
      break;
    case 'AntiTeleport':
      if (room.Capacity > 0) add('stunDuration', room.Capacity / ticksPerSecond, 'second');
      break;
    case 'Trap':
      add('trapDamage', room.Capacity);
      break;
    case 'Android':
      add('droidCapacity', room.Capacity);
      if (room.Range > 0) add('droidLimit', room.Range);
      break;
    case 'Bedroom':
      add('addedBerths', room.Capacity);
      break;
    case 'Council':
      // Station Council and Starfleet Headquarters use Capacity for other purposes.
      if (room.RootRoomDesignId === 132 || room.RoomDesignId === 132) {
        add('fleetReceive', room.Capacity);
        add('fleetDonate', room.ManufactureCapacity);
      }
      break;
    case 'Command':
      add('aiCommands', room.Capacity);
      break;
    case 'Storage':
      add('storageCapacity', room.Capacity);
      break;
    case 'Mineral':
    case 'Gas':
    case 'Printer':
    case 'Supply':
      if (room.ManufactureCapacity > 0) add('storageCapacity', room.ManufactureCapacity);
      break;
    case 'Reactor':
      if (room.MaxPowerGenerated > 0) add('powerGenerated', room.MaxPowerGenerated);
      break;
  }
  return stats;
}
