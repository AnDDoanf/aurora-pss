export function isCrewEquipment(item) {
  return item?.itemType === 'Equipment' && /^Equipment(?:Head|Body|Leg|Weapon|Accessory|Pet)$/.test(item.itemSubType);
}

export function getGearBonusSlotCount(item) {
  if (!isCrewEquipment(item)) return 0;

  switch (String(item.rarity).toLowerCase()) {
    case 'legendary':
    case 'legend':
      return 2;
    case 'heroic':
    case 'hero':
      return 1;
    default:
      return 0;
  }
}
