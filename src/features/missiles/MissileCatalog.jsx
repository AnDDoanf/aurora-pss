import React, { useState, useEffect } from 'react';
import { LoadingSkeleton } from '../../components/ui/Skeleton';
import { InfiniteGallery } from '../../components/ui/InfiniteGallery';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from '../../i18n/useTranslation';
import { EntityCard } from '../../components/ui/EntityCard';
import { DataTable } from '../../components/ui/DataTable';
import { FilterDrawer } from '../../components/ui/FilterDrawer';
import { SpriteFrame } from '../../components/ui/SpriteFrame';
import { projectileShieldDamage, projectileTracking } from '../../utils/projectileStats';
import { Text } from '../../components/ui/Text';

export function MissileCatalog() {
  const { lang } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [missiles, setMissiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [sortColumn, setSortColumn] = useState('MissileName');
  const [sortDirection, setSortDirection] = useState('asc');

  useEffect(() => {
    fetch('/data/active/missiles.json')
      .then(res => res.json())
      .then(data => {
        setMissiles(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load missiles.json:', err);
        setLoading(false);
      });
  }, []);

  // Grouping logic based on RootMissileDesignId
  const groupsMap = {};
  missiles.forEach(m => {
    const rootId = m.RootMissileDesignId || m.MissileDesignId;
    if (!groupsMap[rootId]) {
      groupsMap[rootId] = {
        rootId: rootId,
        levels: []
      };
    }
    groupsMap[rootId].levels.push(m);
  });

  const groupedMissiles = Object.values(groupsMap).map(g => {
    g.levels.sort((a, b) => a.MissileDesignId - b.MissileDesignId);
    const topLevel = g.levels[g.levels.length - 1];
    const rootLevel = g.levels[0];
    
    const baseName = (rootLevel.MissileDesignName || '').replace(/\s+Lv\d+/i, '').trim();

    return {
      id: rootLevel.MissileDesignId,
      name: baseName || topLevel.MissileDesignName || 'Ammunition',
      spriteId: topLevel.SpriteId || rootLevel.SpriteId,
      maxSystemDamage: topLevel.SystemDamage || 0,
      maxShieldDamage: projectileShieldDamage(topLevel),
      maxTracking: projectileTracking(topLevel),
      maxCharacterDamage: topLevel.CharacterDamage || 0,
      levels: g.levels
    };
  });

  const filteredGroups = groupedMissiles.filter(m => {
    if (!search.trim()) return true;
    const query = search.toLowerCase();
    return m.levels.some(levelMissile => 
      (levelMissile.MissileDesignName || '').toLowerCase().includes(query) ||
      String(levelMissile.MissileDesignId).includes(query)
    );
  });

  const sortedGroups = [...filteredGroups].sort((a, b) => {
    let valA = a[sortColumn] ?? '';
    let valB = b[sortColumn] ?? '';
    if (sortColumn === 'MissileName') {
      valA = a.name;
      valB = b.name;
    }
    if (typeof valA === 'string') {
      return sortDirection === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return sortDirection === 'asc' ? valA - valB : valB - valA;
  });

  const columns = [
    {
      key: 'MissileName',
      header: 'Missile Name',
      cell: (m) => (
        <div className="flex items-center space-x-3">
          <SpriteFrame spriteId={m.spriteId} alt={m.name} size="sm" />
          <div>
            <div className="font-bold text-slate-100">{m.name}</div>
            <div className="text-[10px] text-slate-400">{m.levels.length} Levels • Root ID: {m.id}</div>
          </div>
        </div>
      )
    },
    { key: 'SystemDamage', header: 'Sys Dmg', cell: (m) => m.maxSystemDamage || 0 },
    { key: 'maxShieldDamage', header: t('pages.guide.dps.damage.shield'), cell: (m) => m.maxShieldDamage },
    { key: 'maxTracking', header: t('pages.guide.dps.tracking'), cell: (m) => m.maxTracking },
    { key: 'CharacterDamage', header: 'Crew Dmg', cell: (m) => m.maxCharacterDamage || 0 }
  ];

  if (loading) return <LoadingSkeleton page variant="catalog" />;

  return (
    <div className="space-y-6 pb-20">
      <div className="page-header">
        <div>
          <Text variant="h1">{t('pages.missileCatalog.title')}</Text>
          <Text variant="caption" as="p" className="mt-1">{t('pages.missileCatalog.description')}</Text>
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
          renderItem={(m) => (
            <EntityCard
              key={m.id}
              id={m.id}
              name={m.name}
              category={m.levels.length > 1 ? `${m.levels.length} Levels` : '1 Level'}
              subtitle="Missile"
              spriteId={m.spriteId}
              targetPath={`/${lang}/library/missiles/${m.id}`}
              stats={[
                { label: 'Sys Dmg', value: m.maxSystemDamage || 0 },
                { label: t('pages.guide.dps.damage.shield'), value: m.maxShieldDamage },
                { label: t('pages.guide.dps.tracking'), value: m.maxTracking },
                { label: 'Crew Dmg', value: m.maxCharacterDamage || 0 }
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
          onRowClick={(m) => navigate(`/${lang}/library/missiles/${m.id}`)}
        />
      )}
    </div>
  );
}
