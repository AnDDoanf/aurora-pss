import React, { useState, useEffect } from 'react';
import { LoadingSkeleton } from '../../components/ui/Skeleton';
import { InfiniteGallery } from '../../components/ui/InfiniteGallery';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Check } from 'lucide-react';
import { useTranslation } from '../../i18n/useTranslation';
import { DataTable } from '../../components/ui/DataTable';
import { FilterDrawer } from '../../components/ui/FilterDrawer';
import { CompareTray } from '../../components/ui/CompareTray';
import { SpriteFrame } from '../../components/ui/SpriteFrame';
import { CategoryBadge } from '../../components/ui/CategoryBadge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Text } from '../../components/ui/Text';

function RoomCard({ room, isCompared, onToggleCompare, targetPath }) {
  const topLevel = room.levels[room.levels.length - 1] || room.levels[0];
  const firstLevel = room.levels[0];

  return (
    <Card variant="raised" className="group relative flex flex-col items-center gap-3 p-4 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 backdrop-blur-sm w-full">

      {/* Sprite Container — scaled to fit within the card */}
      <Button variant="unstyled" to={targetPath} className="w-full relative block">
        <Card variant="translucent" className="w-full h-52 sm:h-56 flex items-center justify-center p-3 overflow-hidden transition-all relative shadow-inner">
          <SpriteFrame 
            spriteId={topLevel?.imageSpriteId} 
            alt={room.name} 
            size="full" 
            borderless 
            className="w-full h-full max-w-full max-h-full object-contain transition-transform duration-300 group-hover:scale-110" 
          />
        </Card>

        {/* Stat Overlay — slides up from bottom on hover */}
        <div className="absolute inset-0 flex flex-col items-center justify-end rounded-lg overflow-hidden pointer-events-none">
          <div className="w-full translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-slate-950/90 backdrop-blur-md p-3 space-y-1 text-xs font-mono">
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="flex justify-between">
                <span className="text-slate-400">Power:</span>
                <span className="font-bold text-amber-400">{topLevel.powerRequested || 0}kW</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">CD:</span>
                <span className="font-bold text-slate-200">{topLevel.cooldown || 0}s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Min Lv:</span>
                <span className="font-bold text-indigo-400">{firstLevel.minShipLevel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Levels:</span>
                <span className="font-bold text-slate-200">{room.levels.length}</span>
              </div>
            </div>
          </div>
        </div>
      </Button>

      {/* Name & Grid below the sprite */}
      <div className="text-center w-full min-w-0 pt-1">
        <Button variant="unstyled" to={targetPath}>
          <Text variant="unstyled" as="h3" className="font-extrabold text-sm text-slate-100 group-hover:text-indigo-400 transition-colors truncate">
            {room.name}
          </Text>
        </Button>
        <Text variant="caption" as="p" className="font-mono mt-1">
          <span className="text-indigo-400 font-bold">{firstLevel.columns}×{firstLevel.rows}</span>
          {' · '}{room.type}
        </Text>
      </div>

      {/* Compare toggle */}
      {onToggleCompare && (
        <Button variant="unstyled"
          onClick={(e) => { e.preventDefault(); onToggleCompare(room.rootId); }}
          className={`flex items-center space-x-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
            isCompared 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'bg-slate-950 text-slate-300 hover:text-white hover:bg-slate-800 shadow-sm hover:shadow'
          }`}
        >
          {isCompared ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          <span>{isCompared ? 'Compared' : 'Compare'}</span>
        </Button>
      )}
    </Card>
  );
}

export function RoomCatalog() {
  const { lang } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [sortColumn, setSortColumn] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [comparedIds, setComparedIds] = useState([]);

  useEffect(() => {
    fetch('/data/active/rooms.json')
      .then(res => res.json())
      .then(data => { setRooms(data); setLoading(false); })
      .catch(err => { console.error('Failed to load rooms.json:', err); setLoading(false); });
  }, []);

  const toggleCompare = (rootId) => {
    setComparedIds(prev =>
      prev.includes(rootId) ? prev.filter(i => i !== rootId) : (prev.length < 4 ? [...prev, rootId] : prev)
    );
  };

  const filteredRooms = rooms.filter(r =>
    !search.trim() ||
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.type.toLowerCase().includes(search.toLowerCase()) ||
    String(r.rootId).includes(search)
  );

  const sortedRooms = [...filteredRooms].sort((a, b) => {
    let valA = a[sortColumn] ?? '';
    let valB = b[sortColumn] ?? '';
    if (typeof valA === 'string') return sortDirection === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    return sortDirection === 'asc' ? valA - valB : valB - valA;
  });

  const columns = [
    {
      key: 'name',
      header: 'Room System',
      cell: (r) => {
        const topLevel = r.levels[r.levels.length - 1] || r.levels[0];
        return (
          <div className="flex items-center space-x-3">
            <SpriteFrame spriteId={topLevel?.imageSpriteId} alt={r.name} size="sm" />
            <div>
              <div className="font-bold text-slate-100">{r.name}</div>
              <div className="text-[10px] text-slate-400">{r.levels.length} Levels Available</div>
            </div>
          </div>
        );
      }
    },
    {
      key: 'type',
      header: 'Type / Category',
      cell: (r) => (
        <div className="space-x-1">
          <CategoryBadge category={r.type} />
          {r.category && <CategoryBadge category={r.category} />}
        </div>
      )
    },
    {
      key: 'dimensions',
      header: 'Grid Dimensions',
      cell: (r) => {
        const first = r.levels[0];
        return <span className="font-mono text-slate-300">{first?.columns} x {first?.rows}</span>;
      }
    },
    {
      key: 'minShipLevel',
      header: 'Min Ship Lv',
      cell: (r) => <span className="font-mono text-indigo-400">{r.levels[0]?.minShipLevel}</span>
    }
  ];

  if (loading) return <LoadingSkeleton page variant="catalog" />;

  return (
    <div className="space-y-6 pb-20">
      <div className="page-header">
        <div>
          <Text variant="h1">{t('pages.roomCatalog.title')}</Text>
          <Text variant="caption" as="p" className="mt-1">{t('pages.roomCatalog.description')}</Text>
        </div>
      </div>

      <FilterDrawer
        searchQuery={search}
        onSearchChange={setSearch}
        rarities={null}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onReset={() => setSearch('')}
        totalResults={sortedRooms.length}
      />

      {viewMode === 'grid' ? (
        <InfiniteGallery
          key={JSON.stringify([search, sortColumn, sortDirection])}
          items={sortedRooms}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          renderItem={(r) => (
            <RoomCard
              key={r.rootId}
              room={r}
              isCompared={comparedIds.includes(r.rootId)}
              onToggleCompare={toggleCompare}
              targetPath={`/${lang}/library/rooms/${r.rootId}`}
            />
          )}
        />
      ) : (
        <DataTable
          columns={columns}
          data={sortedRooms}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={(col) => {
            if (sortColumn === col) setSortDirection(p => p === 'asc' ? 'desc' : 'asc');
            else { setSortColumn(col); setSortDirection('asc'); }
          }}
          onRowClick={(r) => navigate(`/${lang}/library/rooms/${r.rootId}`)}
        />
      )}

      <CompareTray selectedIds={comparedIds} type="rooms" onClear={() => setComparedIds([])} />
    </div>
  );
}
