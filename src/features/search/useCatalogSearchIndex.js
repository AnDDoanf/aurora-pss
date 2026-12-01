import MiniSearch from 'minisearch';
import { useQuery } from '@tanstack/react-query';
import { publicUrl } from '../../utils/publicUrl';

const catalogs = [
  ['crew', row => ({ category: row.rarity, type: 'Crew', spriteId: row.profileSpriteId })],
  ['rooms', row => ({ category: row.category, type: row.type || 'Room', spriteId: row.levels?.[0]?.imageSpriteId })],
  ['ships', row => ({ category: `Level ${row.shipLevel}`, type: 'Ship' })],
  ['items', row => ({ category: row.rarity, type: row.itemType || 'Item', spriteId: row.imageSpriteId })],
];

async function loadIndex(lang, signal) {
  const groups = await Promise.all(catalogs.map(async ([file, fields]) => {
    const response = await fetch(publicUrl(`data/active/${file}.json`), { signal });
    const rows = response.ok ? await response.json() : [];
    return rows.map(row => {
      const id = file === 'rooms' ? row.rootId : row.id;
      return {
        id: `${file}_${id}`,
        idStr: String(id),
        name: row.name,
        itemKind: file,
        targetPath: `/${lang}/library/${file}/${id}`,
        ...fields(row),
      };
    });
  }));
  const index = new MiniSearch({
    fields: ['name', 'category', 'type', 'rarity', 'idStr'],
    storeFields: ['name', 'category', 'type', 'rarity', 'itemKind', 'targetPath', 'spriteId'],
    searchOptions: { fuzzy: 0.2, prefix: true },
  });
  index.addAll(groups.flat());
  return index;
}

export function useCatalogSearchIndex(lang, enabled = true) {
  return useQuery({
    queryKey: ['catalog-search', lang],
    queryFn: ({ signal }) => loadIndex(lang, signal),
    enabled,
    staleTime: 15 * 60 * 1000,
    retry: false,
  });
}
