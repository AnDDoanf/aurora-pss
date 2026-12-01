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
import { Text } from '../../components/ui/Text';

export function ShipCatalog() {
  const { lang } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [ships, setShips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [sortColumn, setSortColumn] = useState('shipLevel');
  const [sortDirection, setSortDirection] = useState('asc');
  const [comparedIds, setComparedIds] = useState([]);

  useEffect(() => {
    fetch('/data/active/ships.json')
      .then(res => res.json())
      .then(data => {
        setShips(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load ships.json:', err);
        setLoading(false);
      });
  }, []);

  const toggleCompare = (id) => {
    setComparedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : (prev.length < 3 ? [...prev, id] : prev)
    );
  };

  // Grouping logic based on base name and race
  const cleanName = (name) => name
    .replace(/\s*\((Light|Medium|Heavy|Class\s+\d+|MKI+|MK\s+\d+|Retro|Special|Refit|Normal|Extended|Ext|Class\s+[A-Z])\)\s*/i, '')
    .replace(/\s+(Light|Medium|Heavy|Class\s+\d+|MKI+|MK\s+\d+|Retro|Special|Refit|Normal|Extended|Ext)$/i, '')
    .trim();

  const groupsMap = {};
  ships.forEach(s => {
    const baseName = cleanName(s.name);
    const key = `${s.raceId}_${baseName.toLowerCase()}`;
    if (!groupsMap[key]) {
      groupsMap[key] = {
        baseName: baseName,
        raceId: s.raceId,
        levels: []
      };
    }
    groupsMap[key].levels.push(s);
  });

  const groupedShips = Object.values(groupsMap).map(g => {
    g.levels.sort((a, b) => {
      if (a.shipLevel !== b.shipLevel) return a.shipLevel - b.shipLevel;
      return a.id - b.id;
    });
    const topLevel = g.levels[g.levels.length - 1];
    const rootLevel = g.levels[0];
    const spriteCandidate = topLevel.exteriorFileId || 
                            topLevel.miniShipFileId || 
                            rootLevel.exteriorFileId || 
                            rootLevel.miniShipFileId || 
                            topLevel.raw?.MiniShipSpriteId || 
                            topLevel.raw?.LogoSpriteId || 
                            topLevel.raw?.ExteriorSpriteId || 
                            topLevel.spriteId;
    return {
      id: rootLevel.id,
      name: g.baseName,
      rootName: rootLevel.name,
      shipLevel: topLevel.shipLevel,
      minLevel: rootLevel.shipLevel,
      maxLevel: topLevel.shipLevel,
      hp: topLevel.hp,
      columns: topLevel.columns,
      rows: topLevel.rows,
      spriteId: spriteCandidate,
      levels: g.levels
    };
  });

  const filteredGroups = groupedShips.filter(g => {
    if (!search.trim()) return true;
    const query = search.toLowerCase();
    return g.levels.some(levelShip => 
      levelShip.name.toLowerCase().includes(query) || 
      String(levelShip.id).includes(query)
    );
  });

  const sortedGroups = [...filteredGroups].sort((a, b) => {
    let valA = a[sortColumn] ?? 0;
    let valB = b[sortColumn] ?? 0;
    if (sortColumn === 'shipLevel') {
      valA = a.maxLevel;
      valB = b.maxLevel;
    }
    if (typeof valA === 'string') {
      return sortDirection === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return sortDirection === 'asc' ? valA - valB : valB - valA;
  });

  const columns = [
    {
      key: 'name',
      header: 'Ship Hull',
      cell: (s) => (
        <div className="flex items-center space-x-3">
          <SpriteFrame spriteId={s.spriteId} alt={s.name} size="sm" />
          <div>
            <div className="font-bold text-slate-100">{s.name}</div>
            <div className="text-[10px] text-slate-400">Levels {s.minLevel}-{s.maxLevel} • Root ID: {s.id}</div>
          </div>
        </div>
      )
    },
    { key: 'shipLevel', header: 'Max Level', cell: (s) => <span className="font-mono text-emerald-400">Level {s.maxLevel}</span> },
    { key: 'hp', header: 'Max HP', cell: (s) => s.hp },
    { key: 'dimensions', header: 'Grid Size', cell: (s) => <span className="font-mono">{s.columns} x {s.rows}</span> }
  ];

  if (loading) return <LoadingSkeleton page variant="catalog" />;

  return (
    <div className="space-y-6 pb-20">
      <div className="page-header">
        <div>
          <Text variant="h1">{t('pages.shipCatalog.title')}</Text>
          <Text variant="caption" as="p" className="mt-1">{t('pages.shipCatalog.description')}</Text>
        </div>
      </div>

      <FilterDrawer
        searchQuery={search}
        onSearchChange={setSearch}
        rarities={null}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onReset={() => setSearch('')}
        totalResults={sortedGroups.length}
      />

      {viewMode === 'grid' ? (
        <InfiniteGallery
          key={JSON.stringify([search, sortColumn, sortDirection])}
          items={sortedGroups}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          renderItem={(s) => (
            <EntityCard
              key={s.id}
              id={s.id}
              name={s.name}
              category={`${s.columns}×${s.rows}`}
              subtitle={s.levels.length > 1 ? `${s.levels.length} Levels` : '1 Level'}
              spriteId={s.spriteId}
              targetPath={`/${lang}/library/ships/${s.id}`}
              isCompared={comparedIds.includes(s.id)}
              onToggleCompare={toggleCompare}
              stats={[
                { label: 'Max Level', value: s.maxLevel },
                { label: 'Max HP', value: s.hp },
                { label: 'Grid Size', value: `${s.columns}×${s.rows}` }
              ]}
            />
          )}
        />
      ) : (
        <DataTable
          columns={columns}
          data={sortedGroups}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={(col) => {
            if (sortColumn === col) setSortDirection(p => p === 'asc' ? 'desc' : 'asc');
            else { setSortColumn(col); setSortDirection('asc'); }
          }}
          onRowClick={(s) => navigate(`/${lang}/library/ships/${s.id}`)}
        />
      )}

      <CompareTray
        selectedIds={comparedIds}
        type="ships"
        onClear={() => setComparedIds([])}
      />
    </div>
  );
}
