import React, { useId, useMemo, useState } from 'react';
import { LoadingSkeleton } from '../../components/ui/Skeleton';
import { useQuery } from '@tanstack/react-query';
import { GuideCatalogHeading, guideRefreshInterval } from './GuideCatalogHeading';
import { GuideRoomDetails, guideRoomRow } from './GuideRoomDetails';
import { GuideRoomStats } from './GuideRoomStats';
import { DPS_TYPES, weaponSections } from './weaponDps';
import { loadWeaponGuide, loadWeaponGuideTranslations } from './weaponGuideData';
import { LANGUAGES } from '../../i18n/languages';
import { useTranslation } from '../../i18n/useTranslation';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dropdown } from '../../components/ui/Dropdown';
import { Text } from '../../components/ui/Text';

const evasionMetric = { key: 'tracking', type: 'evasion', color: '#2dd4bf' };
const valueFor = (weapon, key) => key === evasionMetric.key ? weapon.tracking : weapon.dps[key];
const metricInk = ({ type, color }) => `var(--dps-${type}, ${color})`;

const axes = DPS_TYPES.map((_, index) => {
  const angle = 2 * Math.PI * index / DPS_TYPES.length;
  return { x: Math.sin(angle), y: -Math.cos(angle) };
});

function radarPoint(index, fraction) {
  const { x, y } = axes[index];
  return [150 + x * 63 * fraction, 106 + y * 63 * fraction];
}

function DamageRadar({ weapon, maxima, color, damageTypes, numberFormat }) {
  const values = damageTypes.map(({ key }) => weapon.dps[key]);
  const points = values.map((value, index) => radarPoint(index, value / (maxima[index] || 1)));
  return (
    <svg
      viewBox="0 0 300 212"
      className="mx-auto w-full max-w-[20rem]"
      role="img"
      aria-label={`${weapon.name}. ${damageTypes.map(({ label }, index) => `${label} ${numberFormat.format(values[index])} DPS`).join(', ')}.`}
    >
      {[0.25, 0.5, 0.75, 1].map(scale => (
        <polygon
          key={scale}
          points={axes.map((_, index) => radarPoint(index, scale).join(',')).join(' ')}
          className="fill-none stroke-slate-700"
        />
      ))}
      {axes.map((_, index) => {
        const [x, y] = radarPoint(index, 1);
        return <line key={index} x1={150} y1={106} x2={x} y2={y} className="stroke-slate-700" />;
      })}
      <polygon points={points.map(point => point.join(',')).join(' ')} style={{ fill: color, stroke: color }} fillOpacity="0.22" strokeWidth="2" />
      {points.map(([x, y], index) => (
        <circle key={DPS_TYPES[index].key} cx={x} cy={y} r={values[index] > 0 ? 2.75 : 0} style={{ fill: color }} />
      ))}
      {damageTypes.map(({ key, type, label, color: axisColor }, index) => {
        const { x, y } = axes[index];
        const [labelX, labelY] = radarPoint(index, Math.abs(x) < 0.01 ? 1.35 : 1.19);
        return (
          <text
            key={key}
            x={labelX}
            y={labelY - (y < 0 ? 4 : 0)}
            textAnchor={x > 0.01 ? 'start' : x < -0.01 ? 'end' : 'middle'}
            fontSize="11"
            className="font-semibold"
            style={{ fill: metricInk({ type, color: axisColor }) }}
          >
            {type === 'armorPiercing' ? 'AP' : label}
            <tspan x={labelX} dy="14" className="fill-slate-200 font-mono">{numberFormat.format(values[index])}</tspan>
          </text>
        );
      })}
    </svg>
  );
}

function WeaponCard({ weapon, options, onChange, maxima, color, damageTypes, numberFormat, id }) {
  const { t } = useTranslation();
  const selectId = useId();
  const radarMaxima = weapon.ranked ? maxima : maxima.map((max, index) =>
    Math.max(max, weapon.dps[DPS_TYPES[index].key]),
  );
  return (
    <Card variant="overlay" as="article" id={id} tabIndex={id ? -1 : undefined} className={`min-w-0 p-3 ${guideRoomRow} scroll-mt-24`}>
      <div className="min-w-0 space-y-2">
        <GuideRoomDetails
          heading={<Text variant="unstyled" as="h4" className="break-words font-bold text-slate-100">{weapon.roomName}</Text>}
          spriteId={weapon.spriteId}
          fallbackSpriteId={weapon.fallbackSpriteId}
          description={weapon.roomDescription}
        />
        {options.length > 1 && (
          <>
            <label htmlFor={selectId} className="block text-xs font-semibold text-slate-300">{t('pages.guide.dps.ammoOrCraft')}</label>
            <Dropdown variant="chart" id={selectId} className="w-full" value={weapon.id} onChange={event => onChange(event.target.value)}>
              {options.map(option => <option key={option.id} value={option.id}>{option.loadoutName || option.name}</option>)}
            </Dropdown>
          </>
        )}
        {options.length === 1 && weapon.loadoutName && <Text variant="unstyled" as="p" className="text-xs font-semibold text-slate-200">{weapon.loadoutName}</Text>}
        {weapon.loadoutDescription && <Text variant="unstyled" as="p" className="text-xs text-slate-300">{weapon.loadoutDescription}</Text>}
        {weapon.tracking > 0 && <Text variant="unstyled" as="p" className="text-xs text-teal-300">{t('pages.guide.dps.trackingPerShot', { value: numberFormat.format(weapon.tracking) })}</Text>}
      </div>
      <div className="min-w-0 space-y-3">
        <figure className="space-y-2">
          <DamageRadar weapon={weapon} maxima={radarMaxima} color={color} damageTypes={damageTypes} numberFormat={numberFormat} />
          <figcaption className="space-y-1 text-center text-xs leading-relaxed text-slate-400">
            <Text variant="unstyled" as="p">{t(`pages.guide.dps.basis.${weapon.basis}`)}</Text>
            {!weapon.ranked && <Text variant="unstyled" as="p">{t('pages.guide.dps.doomlaserScale')}</Text>}
            {DPS_TYPES.every(({ key }) => weapon.dps[key] === 0) && <Text variant="unstyled" as="p">{t('pages.guide.dps.noDirectDamage')}</Text>}
          </figcaption>
        </figure>
        {weapon.roomStats && <GuideRoomStats stats={weapon.roomStats} />}
      </div>
    </Card>
  );
}

function WeaponCharts({ weapons, showCards }) {
  const { t, lang } = useTranslation();
  const locale = LANGUAGES.find(language => language.code === lang).hreflang;
  const numberFormat = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }), [locale]);
  const damageTypes = DPS_TYPES.map(damage => ({ ...damage, label: t(`pages.guide.dps.damage.${damage.type}`) }));
  const metrics = [...damageTypes, { ...evasionMetric, label: t('pages.guide.dps.evasion') }];
  const [damageKey, setDamageKey] = useState(() =>
    DPS_TYPES.find(({ key }) => weapons.some(weapon => weapon.ranked && weapon.dps[key] > 0))?.key ?? DPS_TYPES[0].key,
  );
  const [weaponId, setWeaponId] = useState('');
  const [roomLoadouts, setRoomLoadouts] = useState({});
  const labelId = useId();
  const activeMetric = metrics.find(({ key }) => key === damageKey);
  const showingEvasion = damageKey === evasionMetric.key;
  const ranked = useMemo(() => weapons
    .filter(weapon => weapon.ranked && valueFor(weapon, damageKey) > 0)
    .sort((a, b) => valueFor(b, damageKey) - valueFor(a, damageKey) || a.name.localeCompare(b.name, locale)),
  [weapons, damageKey, locale]);
  const maxima = useMemo(() => DPS_TYPES.map(({ key }) =>
    weapons.reduce((max, weapon) => weapon.ranked ? Math.max(max, weapon.dps[key]) : max, 0),
  ), [weapons]);
  const selected = weapons.find(weapon => weapon.id === weaponId) ?? ranked[0] ?? weapons[0];
  const weaponRooms = useMemo(() => {
    const rooms = new Map();
    for (const weapon of weapons) {
      if (!rooms.has(weapon.roomId)) rooms.set(weapon.roomId, []);
      rooms.get(weapon.roomId).push(weapon);
    }
    return [...rooms.values()].sort(([a], [b]) => a.roomName.localeCompare(b.roomName, locale));
  }, [weapons, locale]);
  const activeInk = metricInk(activeMetric);
  const cardProps = { maxima, color: activeInk, damageTypes, numberFormat };

  function chooseLoadout(roomId, loadoutId) {
    setWeaponId(loadoutId);
    setRoomLoadouts(loadouts => ({ ...loadouts, [roomId]: loadoutId }));
  }

  return (
    <>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('pages.guide.dps.damageType')}>
        {metrics.map(({ key, label, type, color }) => (
          <Button variant="unstyled"
            key={key}
            type="button"
            aria-pressed={damageKey === key}
            onClick={() => setDamageKey(key)}
            style={damageKey === key ? { color: metricInk({ type, color }), borderColor: metricInk({ type, color }), backgroundColor: `${color}1a` } : undefined}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-400 ${damageKey === key ? '' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'}`}
          >
            {label}
          </Button>
        ))}
      </div>
      <div className="space-y-3">
        <Card variant="overlay" className="min-w-0 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <Text variant="h3">{t(showingEvasion ? 'pages.guide.dps.evasionRanking' : 'pages.guide.dps.ranking')}</Text>
            <Text variant="caption">{t('pages.guide.dps.loadouts', { count: numberFormat.format(ranked.length) })}</Text>
          </div>
          {showingEvasion && <Text variant="caption" as="p" className="mb-2">{t('pages.guide.dps.evasionHelp')}</Text>}
          {ranked.length ? (
            <ol key={damageKey} className="max-h-80 space-y-1 overflow-y-auto pr-1">
              {ranked.map(weapon => (
                <li key={weapon.id}>
                  <Button variant="unstyled"
                    type="button"
                    onClick={() => {
                      chooseLoadout(weapon.roomId, weapon.id);
                      document.getElementById(`${labelId}-weapon-${weapon.roomId}`)?.focus();
                    }}
                    aria-pressed={weapon.id === selected.id}
                    className="block w-full rounded-md px-2 py-1.5 text-left hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400 aria-pressed:bg-slate-800"
                  >
                    <span className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="break-words text-slate-200">{weapon.name}</span>
                      <span className="shrink-0 font-mono tabular-nums" style={{ color: activeInk }}>{numberFormat.format(valueFor(weapon, damageKey))}</span>
                    </span>
                    <span aria-hidden="true" className="mt-1 block h-1.5 rounded-full bg-slate-800">
                      <span className="block h-full rounded-full" style={{
                        width: `${valueFor(weapon, damageKey) / valueFor(ranked[0], damageKey) * 100}%`,
                        backgroundColor: activeInk,
                      }} />
                    </span>
                  </Button>
                </li>
              ))}
            </ol>
          ) : (
            <Text variant="muted">{t(showingEvasion ? 'pages.guide.dps.noTracking' : 'pages.guide.dps.noDamage')}</Text>
          )}
        </Card>
        {!showCards && <div className="min-w-0 space-y-2">
          <label htmlFor={labelId} className="block text-sm font-bold text-slate-200">{t('pages.guide.dps.radar')}</label>
          <Dropdown variant="chart"
            id={labelId}
            value={selected.id}
            onChange={event => setWeaponId(event.target.value)}
            className="w-full"
          >
            {weaponSections.map(section => {
              const options = weapons.filter(weapon => weapon.section === section)
                .sort((a, b) => a.name.localeCompare(b.name, locale));
              return options.length > 0 && (
                <optgroup key={section} label={t(`pages.guide.dps.sections.${section}`)}>
                  {options.map(weapon => <option key={weapon.id} value={weapon.id}>{weapon.name}</option>)}
                </optgroup>
              );
            })}
          </Dropdown>
          <WeaponCard weapon={selected} options={[selected]} {...cardProps} />
        </div>}
      </div>
      {showCards && (
        <div className="space-y-3">
          {weaponRooms.map(options => {
            const [{ roomId }] = options;
            const weapon = options.find(option => option.id === roomLoadouts[roomId]) ?? options[0];
            return (
              <WeaponCard key={roomId} id={`${labelId}-weapon-${roomId}`} weapon={weapon} options={options}
                onChange={id => chooseLoadout(roomId, id)} {...cardProps} />
            );
          })}
        </div>
      )}
      <Text variant="caption" as="p">{t('pages.guide.dps.scale')}</Text>
    </>
  );
}

export function WeaponDpsOverview({ section, children }) {
  const { t, lang } = useTranslation();
  const headingId = useId();
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['guide-weapon-data'],
    queryFn: loadWeaponGuide,
    staleTime: 10 * 60 * 1000,
    refetchInterval: guideRefreshInterval,
  });
  const { data: translations, refetch: refetchTranslations } = useQuery({
    queryKey: ['guide-weapon-translations', lang],
    queryFn: ({ signal }) => loadWeaponGuideTranslations(lang, signal),
    enabled: lang !== 'en',
    staleTime: guideRefreshInterval,
    refetchInterval: guideRefreshInterval,
  });
  const weapons = useMemo(() => data?.weapons
    .filter(weapon => section === 'overview' || weapon.section === section)
    .map(weapon => {
      if (!translations) return weapon;
      const room = translations.rooms.get(weapon.roomId);
      const item = translations.items.get(weapon.loadoutId);
      const roomName = room?.RoomName || weapon.roomName;
      const loadoutName = item?.ItemDesignName || weapon.loadoutName;
      return {
        ...weapon,
        roomName,
        roomDescription: room?.RoomDescription || weapon.roomDescription,
        loadoutName,
        loadoutDescription: item?.ItemDesignDescription || weapon.loadoutDescription,
        name: loadoutName ? `${roomName} · ${loadoutName}` : roomName,
      };
    }), [data, section, translations]);

  return (
    <Card variant="unstyled" as="section" aria-labelledby={headingId} className="space-y-3 rounded-xl border border-slate-700 bg-slate-950/40 p-3 sm:p-4">
      <GuideCatalogHeading id={headingId} title={t('pages.guide.dps.title')} data={data} isFetching={isFetching}
        onRefresh={() => {
          refetch();
          if (lang !== 'en') refetchTranslations();
        }} />
      {isPending && <LoadingSkeleton variant="chart" label={t("pages.guide.dps.loading")} />}
      {isError && (
        <Text variant="muted" role="status">
          {t('pages.guide.dps.loadError')}{' '}
          <Button variant="unstyled" type="button" onClick={() => refetch()} className="font-semibold text-indigo-300 underline">{t('pages.guide.dps.retry')}</Button>
        </Text>
      )}
      {weapons?.length > 0 && <WeaponCharts weapons={weapons} showCards={section !== 'overview'} />}
      {weapons?.length === 0 && <Text variant="muted">{t('pages.guide.dps.empty')}</Text>}
      <Text variant="caption" as="p" className="leading-relaxed">
        {t('pages.guide.dps.method')}{' '}
        <Button variant="unstyled" href="https://blog.pixelstarships.com/2026/08/17/galaxy-patch-notes-v0-999-60/" className="text-indigo-300 underline">{t('pages.guide.dps.patchNotes')}</Button>
      </Text>
      {children}
    </Card>
  );
}
