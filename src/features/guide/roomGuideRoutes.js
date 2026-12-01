const chapters = {
  overview: ['introduction', 'gioi-thieu'],
  laser: ['laser-and-cannon', 'laser-va-dai-phao'],
  missile: ['missiles', 'ten-lua'],
  craft: ['hangars', 'hangar'],
  superweapon: ['super-weapons', 'sieu-vu-khi'],
  antiCraft: ['anti-craft', 'anti-craft'],
  shields: ['shields', 'khien'],
  engines: ['engines', 'dong-co'],
  cloak: ['cloak-and-radar', 'cloak-va-radar'],
  teleport: ['teleport-and-anti-teleport', 'teleport-va-anti-teleport'],
  android: ['androids', 'android'],
  nonCombat: ['non-combat-rooms', 'phong-ngoai-giao-tranh'],
  utility: ['utility-rooms', 'phong-tien-ich'],
};

export function roomGuideChapter(slug) {
  if (!slug) return 'overview';
  return Object.keys(chapters).find(chapter => chapters[chapter].includes(slug));
}

export function localizedRoomGuideSlug(slug, language) {
  if (!slug) return slug;
  const chapter = roomGuideChapter(slug);
  return chapter ? chapters[chapter][language === 'vi' ? 1 : 0] : slug;
}
