import { listCatalogDesigns } from '../../services/pssPublicApi';
import { publicUrl } from '../../utils/publicUrl';
import { buildWeaponDps } from './weaponDps';

const roomDesigns = ['RoomService/ListRoomDesigns2', 'RoomDesign'];
const itemDesigns = ['ItemService/ListItemDesigns2', 'ItemDesign'];
const endpoints = [
  roomDesigns,
  ['RoomService/ListMissileDesigns', 'MissileDesign'],
  ['RoomService/ListCraftDesigns', 'CraftDesign'],
  itemDesigns,
];

async function readGuideSnapshot(file) {
  const response = await fetch(publicUrl(`data/active/${file}.json`));
  if (!response.ok) throw new Error(`Failed to load ${file} (${response.status})`);
  return response.json();
}

function groupRooms(designs) {
  const groups = new Map();
  for (const raw of designs) {
    const id = raw.RoomDesignId;
    const rootId = raw.RootRoomDesignId || id;
    if (!groups.has(rootId)) groups.set(rootId, { rootId, levels: [] });
    groups.get(rootId).levels.push({ id, name: raw.RoomName, level: raw.Level, raw });
  }
  return [...groups.values()];
}

export async function loadWeaponGuide({ signal }) {
  try {
    const [rooms, missiles, crafts, items] = await Promise.all(
      endpoints.map(([endpoint, tag]) => listCatalogDesigns(endpoint, tag, 'en', signal)),
    );
    const weapons = buildWeaponDps(groupRooms(rooms), missiles, crafts, items.map(raw => ({ raw })));
    if (!weapons.length) throw new Error('PSS weapon catalog is empty');
    return { weapons, source: 'live', updatedAt: new Date().toISOString() };
  } catch {
    if (signal?.aborted) throw signal.reason;
    const [rooms, missiles, crafts, items, meta] = await Promise.all(
      ['rooms', 'missiles', 'crafts', 'items', 'meta'].map(readGuideSnapshot),
    );
    return { weapons: buildWeaponDps(rooms, missiles, crafts, items), source: 'snapshot', updatedAt: meta.normalizedAt };
  }
}

export async function loadRoomGuide({ signal }) {
  try {
    const designs = await listCatalogDesigns(...roomDesigns, 'en', signal);
    return { rooms: groupRooms(designs), source: 'live', updatedAt: new Date().toISOString() };
  } catch {
    if (signal?.aborted) throw signal.reason;
    const [rooms, meta] = await Promise.all(['rooms', 'meta'].map(readGuideSnapshot));
    return { rooms, source: 'snapshot', updatedAt: meta.normalizedAt };
  }
}

export async function loadRoomGuideTranslations(lang, signal) {
  const languageKey = { jp: 'ja', cn: 'zh-Hans' }[lang] || lang;
  const rooms = await listCatalogDesigns(...roomDesigns, languageKey, signal);
  return new Map(rooms.map(room => [room.RoomDesignId, room]));
}

export async function loadWeaponGuideTranslations(lang, signal) {
  const languageKey = { jp: 'ja', cn: 'zh-Hans' }[lang] || lang;
  const packages = await Promise.allSettled([
    loadRoomGuideTranslations(lang, signal),
    listCatalogDesigns(...itemDesigns, languageKey, signal),
  ]);
  const [rooms, items] = packages.map(result => result.status === 'fulfilled' ? result.value : []);
  if (packages.every(result => result.status === 'rejected')) throw packages[0].reason;
  return {
    rooms: packages[0].status === 'fulfilled' ? rooms : new Map(),
    items: new Map(items.map(item => [item.ItemDesignId, item])),
  };
}
