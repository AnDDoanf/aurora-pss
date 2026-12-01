import React, { useId, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { InfiniteGallery } from '../../components/ui/InfiniteGallery';
import { useTranslation } from '../../i18n/useTranslation';
import { GuideCatalogHeading, guideRefreshInterval } from './GuideCatalogHeading';
import { GuideRoomDetails, guideRoomRow } from './GuideRoomDetails';
import { GuideRoomStats } from './GuideRoomStats';
import { getGuideRoomStats, roomsForChapter } from './roomGuideStats';
import { loadRoomGuide, loadRoomGuideTranslations } from './weaponGuideData';

function RoomCard({ room, translations }) {
  const { t, lang } = useTranslation();
  const selectId = useId();
  const [levelId, setLevelId] = useState();
  const selected = room.levels.find(level => level.id === levelId) ?? room.levels.at(-1);
  const { raw, id } = selected;
  const translated = translations?.get(id);
  const name = translated?.RoomName || selected.name;
  let description = translated?.RoomDescription || raw.RoomDescription;
  if (raw.RoomType === 'Bedroom') {
    description = t('pages.guide.roomStats.bedroomDescription');
  } else if (room.rootId === 132) {
    description = t('pages.guide.roomStats.fleetCouncilDescription');
  }

  return (
    <article className={`${guideRoomRow} rounded-lg border border-slate-800 bg-slate-950/60 p-3`}>
      <div className="min-w-0 space-y-3">
        <GuideRoomDetails
          heading={<h3 className="break-words font-bold text-slate-100">
            <Link to={`/${lang}/library/rooms/${room.rootId}`} className="hover:text-indigo-300 hover:underline">{name}</Link>
          </h3>}
          spriteId={raw.ImageSpriteId}
          fallbackSpriteId={raw.LogoSpriteId}
          description={description}
        />
        {room.levels.length > 1 && (
          <div className="flex items-center gap-2">
            <label htmlFor={selectId} className="shrink-0 text-xs font-semibold text-slate-300">{t('pages.guide.roomStats.roomLevel')}</label>
            <select id={selectId} value={id} onChange={event => setLevelId(Number(event.target.value))}
              className="min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-400">
              {room.levels.map(level => <option key={level.id} value={level.id}>{translations?.get(level.id)?.RoomName || level.name}</option>)}
            </select>
          </div>
        )}
      </div>
      <GuideRoomStats stats={getGuideRoomStats(raw)} />
    </article>
  );
}

export function RoomStatsOverview({ section, children }) {
  const { t, lang } = useTranslation();
  const headingId = useId();
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['guide-room-data'],
    queryFn: loadRoomGuide,
    staleTime: guideRefreshInterval,
    refetchInterval: guideRefreshInterval,
  });
  const { data: translations, refetch: refreshTranslations } = useQuery({
    queryKey: ['guide-room-translations', lang],
    queryFn: ({ signal }) => loadRoomGuideTranslations(lang, signal),
    enabled: lang !== 'en',
    staleTime: guideRefreshInterval,
    refetchInterval: guideRefreshInterval,
  });
  const rooms = useMemo(() => data ? roomsForChapter(data.rooms, section) : [], [data, section]);

  function refresh() {
    refetch();
    if (lang !== 'en') refreshTranslations();
  }

  return (
    <section aria-labelledby={headingId} className="space-y-3 rounded-xl border border-slate-700 bg-slate-950/40 p-3 sm:p-4">
      <GuideCatalogHeading id={headingId} title={t('pages.guide.roomStats.title')} data={data} isFetching={isFetching} onRefresh={refresh} />
      {isPending && <p role="status" className="text-sm text-slate-400">{t('common.loading')}</p>}
      {isError && <p role="status" className="text-sm text-slate-400">{t('pages.guide.roomStats.loadError')}</p>}
      {data && !rooms.length && <p className="text-sm text-slate-400">{t('pages.guide.roomStats.empty')}</p>}
      <InfiniteGallery items={rooms} batchSize={12} className="space-y-3"
        renderItem={room => <RoomCard key={room.levels[0].id} room={room} translations={translations} />} />
      {children}
    </section>
  );
}
