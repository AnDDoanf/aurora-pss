import React, { useState, useEffect } from 'react';
import { LoadingSkeleton } from '../../components/ui/Skeleton';
import { InfiniteGallery } from '../../components/ui/InfiniteGallery';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from '../../i18n/useTranslation';
import { EntityCard } from '../../components/ui/EntityCard';
import { DataTable } from '../../components/ui/DataTable';
import { FilterDrawer } from '../../components/ui/FilterDrawer';
import { CompareTray } from '../../components/ui/CompareTray';
import { SpriteFrame } from '../../components/ui/SpriteFrame';
import { RarityBadge } from '../../components/ui/RarityBadge';
import { getGearBonusSlotCount, isCrewEquipment } from './gearBonuses';
import { Button } from '../../components/ui/Button';
import { Dropdown } from '../../components/ui/Dropdown';
import { Text } from '../../components/ui/Text';

const itemTabs = ['equipment', 'otherItems'];

const getItemCategory = (item) => {
  if (item.itemSubType && item.itemSubType !== 'None') return item.itemSubType;
  return item.itemType || 'None';
};

export function ItemCatalog() {
  const { lang } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [itemTab, setItemTab] = useState('equipment');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedRarity, setSelectedRarity] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [sortColumn, setSortColumn] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [comparedIds, setComparedIds] = useState([]);

  useEffect(() => {
    fetch('/data/active/items.json')
      .then(res => res.json())
      .then(data => {
        setItems(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load items.json:', err);
        setLoading(false);
      });
  }, []);

  const toggleCompare = (id) => {
    setComparedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : (prev.length < 4 ? [...prev, id] : prev)
    );
  };

  const romanToNum = (roman) => {
    const map = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10 };
    return map[roman.toLowerCase()] || 1;
  };

  // Group Android items by family name, keep other items individual
  const groupsMap = {};
  items.forEach(item => {
    if (item.itemType === 'Android') {
      const baseName = item.name.replace(/\s+(I|II|III|IV|V|VI|VII|VIII|IX|X)$/i, '').trim();
      if (!groupsMap[baseName]) {
        groupsMap[baseName] = {
          name: baseName,
          isAndroidGroup: true,
          levels: []
        };
      }
      groupsMap[baseName].levels.push(item);
    } else {
      groupsMap[item.id] = {
        name: item.name,
        isAndroidGroup: false,
        levels: [item]
      };
    }
  });

  const groupedItems = Object.values(groupsMap).map(g => {
    g.levels.sort((a, b) => {
      const matchA = a.name.match(/\s+(I|II|III|IV|V|VI|VII|VIII|IX|X)$/i);
      const matchB = b.name.match(/\s+(I|II|III|IV|V|VI|VII|VIII|IX|X)$/i);
      const lvlA = matchA ? romanToNum(matchA[1]) : 1;
      const lvlB = matchB ? romanToNum(matchB[1]) : 1;
      return lvlA - lvlB;
    });

    const rootLevel = g.levels[0];
    const topLevel = g.levels[g.levels.length - 1];

    return {
      id: rootLevel.id,
      name: g.isAndroidGroup ? g.name : rootLevel.name,
      itemType: rootLevel.itemType,
      itemSubType: rootLevel.itemSubType,
      rarity: topLevel.rarity,
      imageSpriteId: topLevel.imageSpriteId,
      logoSpriteId: topLevel.logoSpriteId,
      rank: topLevel.rank,
      enhancementType: topLevel.enhancementType,
      enhancementValue: topLevel.enhancementValue,
      bonusSlots: getGearBonusSlotCount(topLevel),
      fairPrice: topLevel.fairPrice,
      isAndroidGroup: g.isAndroidGroup,
      levels: g.levels
    };
  });

  const tabItems = groupedItems.filter(item => isCrewEquipment(item) === (itemTab === 'equipment'));
  const categories = [...new Set(tabItems.map(getItemCategory))].map(value => ({
    value,
    label: itemTab === 'equipment'
      ? t(`pages.inventory.slots.${value.slice('Equipment'.length).toLowerCase()}`)
      : value.replace(/([a-z\d])([A-Z])/g, '$1 $2')
  })).sort((a, b) => a.label.localeCompare(b.label, lang));

  const filteredItems = tabItems.filter(item => {
    const matchesSearch = !search.trim() || 
      item.name.toLowerCase().includes(search.toLowerCase()) || 
      item.levels.some(l => String(l.id).includes(search) || l.name.toLowerCase().includes(search.toLowerCase()));
    const matchesRarity = selectedRarity === 'All' || item.rarity === selectedRarity;
    return matchesSearch && matchesRarity && (!selectedCategory || getItemCategory(item) === selectedCategory);
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    let valA = a[sortColumn] ?? '';
    let valB = b[sortColumn] ?? '';
    if (typeof valA === 'string') {
      return sortDirection === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return sortDirection === 'asc' ? valA - valB : valB - valA;
  });

  const columns = [
    {
      key: 'name',
      header: 'Item Name',
      cell: (item) => (
        <div className="flex items-center space-x-3">
          <SpriteFrame spriteId={item.imageSpriteId} fallbackSpriteId={item.logoSpriteId} alt={item.name} size="sm" />
          <div>
            <div className="font-bold text-slate-100">{item.name}</div>
            <div className="text-[10px] text-slate-400">
              {item.isAndroidGroup ? `${item.levels.length} Grades • Root ID: ${item.id}` : `ID: ${item.id}`}
            </div>
          </div>
        </div>
      )
    },
    { key: 'rarity', header: 'Rarity', cell: (item) => <RarityBadge rarity={item.rarity} /> },
    { key: 'itemType', header: 'Type / SubType', cell: (item) => `${item.itemType || 'Item'} (${item.itemSubType || 'Default'})` },
    { key: 'enhancementValue', header: 'Enhancement', cell: (item) => (
      <div>
        {item.enhancementType && item.enhancementType !== 'None' ? `${item.enhancementType}: +${item.enhancementValue}` : 'None'}
        {item.bonusSlots > 0 && <div className="text-xs font-semibold text-amber-400">{t('pages.itemCatalog.bonusSlots')} · {item.bonusSlots}</div>}
      </div>
    ) },
    { key: 'fairPrice', header: 'Fair Price', cell: (item) => <span className="font-mono text-amber-400">{item.fairPrice?.toLocaleString() || 0}</span> }
  ];

  if (loading) return <LoadingSkeleton page variant="catalog" />;

  return (
    <div className="space-y-6 pb-20">
      <div className="page-header">
        <div>
          <Text variant="h1">{t('pages.itemCatalog.title')}</Text>
          <Text variant="caption" as="p" className="mt-1">{t('pages.itemCatalog.description')}</Text>
        </div>
      </div>

      <div role="group" aria-label={t('pages.itemCatalog.itemTabs')} className="flex flex-wrap gap-2">
        {itemTabs.map(tab => (
          <Button variant="unstyled"
            key={tab}
            type="button"
            aria-pressed={itemTab === tab}
            onClick={() => {
              if (itemTab === tab) return;
              setItemTab(tab);
              setSelectedCategory('');
              setSelectedRarity('All');
            }}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${itemTab === tab
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
          >
            {t(`pages.itemCatalog.${tab}`)}
          </Button>
        ))}
      </div>

      <FilterDrawer
        searchQuery={search}
        onSearchChange={setSearch}
        selectedRarity={selectedRarity}
        onRarityChange={setSelectedRarity}
        rarities={[...new Set(tabItems.map(({ rarity }) => rarity).filter(Boolean))].sort()}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onReset={() => { setSearch(''); setSelectedRarity('All'); setSelectedCategory(''); }}
        totalResults={sortedItems.length}
      >
        <Dropdown
          aria-label={t('common.category')}
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
          className="min-w-0 max-w-full flex-1 px-3 py-2 text-xs font-medium focus:outline-none sm:flex-none"
        >
          <option value="">{t('pages.itemCatalog.allCategories')}</option>
          {categories.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </Dropdown>
      </FilterDrawer>

      {viewMode === 'grid' ? (
        <InfiniteGallery
          key={JSON.stringify([itemTab, selectedCategory, search, selectedRarity, sortColumn, sortDirection])}
          items={sortedItems}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          renderItem={(item) => (
            <EntityCard
              key={item.id}
              id={item.id}
              name={item.name}
              subtitle={item.isAndroidGroup
                ? `${item.levels.length} Grades Available`
                : item.bonusSlots > 0 ? `${t('pages.itemCatalog.bonusSlots')} · ${item.bonusSlots}` : (item.itemType || 'Equipment')}
              rarity={item.rarity}
              category={item.itemSubType}
              spriteId={item.imageSpriteId}
              fallbackSpriteId={item.logoSpriteId}
              targetPath={`/${lang}/library/items/${item.id}`}
              isCompared={comparedIds.includes(item.id)}
              onToggleCompare={toggleCompare}
              stats={[
                { label: 'Rank', value: item.rank || 0 },
                { label: 'Enhance', value: item.enhancementType && item.enhancementType !== 'None' ? `+${item.enhancementValue}` : '-' },
                { label: 'Fair Price', value: item.fairPrice?.toLocaleString() || 0 }
              ]}
            />
          )}
        />
      ) : (
        <DataTable
          columns={columns}
          data={sortedItems}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={(col) => {
            if (sortColumn === col) setSortDirection(p => p === 'asc' ? 'desc' : 'asc');
            else { setSortColumn(col); setSortDirection('asc'); }
          }}
          onRowClick={(item) => navigate(`/${lang}/library/items/${item.id}`)}
        />
      )}

      <CompareTray
        selectedIds={comparedIds}
        type="items"
        onClear={() => setComparedIds([])}
      />
    </div>
  );
}
