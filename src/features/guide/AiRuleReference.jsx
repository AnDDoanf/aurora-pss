import React, { useId, useState } from 'react';
import { LoadingSkeleton } from '../../components/ui/Skeleton';
import { useQuery } from '@tanstack/react-query';
import { InfiniteGallery } from '../../components/ui/InfiniteGallery';
import { useTranslation } from '../../i18n/useTranslation';
import { LANGUAGES } from '../../i18n/languages';
import { listCatalogDesigns } from '../../services/pssPublicApi';
import { publicUrl } from '../../utils/publicUrl';
import { normalizeAiRules } from './aiRuleCatalog';
import { GuideCatalogHeading, guideRefreshInterval } from './GuideCatalogHeading';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dropdown } from '../../components/ui/Dropdown';
import { SearchInput } from '../../components/ui/Input';
import { Text } from '../../components/ui/Text';

const ruleTypes = ['Condition', 'Action'];
const fieldLayout = 'min-w-0 px-3 py-2 text-sm';
const formatCategory = value => value.replace(/([a-z])([A-Z])/g, '$1 $2');

async function loadRules(type, languageKey, signal) {
  const endpoint = `RoomService/List${type}Types2`;
  const tag = `${type}Type`;
  try {
    const records = await listCatalogDesigns(endpoint, tag, languageKey, signal)
      .catch(error => {
        if (signal.aborted || languageKey === 'en') throw error;
        return listCatalogDesigns(endpoint, tag, 'en', signal);
      });
    const rows = normalizeAiRules(records, type);
    if (rows.some(row => !Number.isInteger(row.id) || !row.name)) throw new Error('Invalid AI rule data');
    return { rows, source: 'live', updatedAt: new Date().toISOString() };
  } catch (error) {
    if (signal.aborted) throw error;
    const response = await fetch(publicUrl('data/active/ai-rules.json'), { signal });
    if (!response.ok) throw error;
    const snapshot = await response.json();
    if (!snapshot[type]?.length) throw error;
    return { rows: snapshot[type], source: 'snapshot', updatedAt: snapshot.updatedAt };
  }
}

function useAiRules(type, locale) {
  return useQuery({
    queryKey: ['guide-ai-rules', type, locale],
    queryFn: ({ signal }) => loadRules(type, locale, signal),
    staleTime: guideRefreshInterval,
  });
}

async function loadResearchNames({ signal }) {
  const response = await fetch(publicUrl('data/active/research.json'), { signal });
  if (!response.ok) throw new Error('Could not load research names');
  const research = await response.json();
  return Object.fromEntries(research.map(row => [row.ResearchDesignId, row.ResearchName]));
}

export function AiRuleReference() {
  const { t, lang } = useTranslation();
  const label = key => t(`pages.guide.aiReference.${key}`);
  const headingId = useId();
  const locale = lang === 'cn' ? 'zh-Hans' : LANGUAGES.find(language => language.code === lang).hreflang;
  const conditions = useAiRules('Condition', locale);
  const actions = useAiRules('Action', locale);
  const queries = { Condition: conditions, Action: actions };
  const [type, setType] = useState('Condition');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [research, setResearch] = useState('');
  const { data: researchNames } = useQuery({
    queryKey: ['guide-ai-research-names'],
    queryFn: loadResearchNames,
    staleTime: guideRefreshInterval,
    retry: false,
  });
  const { data, isPending, isError, isFetching, refetch } = queries[type];
  const rows = data?.rows ?? [];
  const categories = [...new Set(rows.map(row => row.category).filter(Boolean))].sort();
  const researchIds = [...new Set(rows.map(row => row.researchId).filter(Boolean))].sort((a, b) => a - b);
  const researchName = id => researchNames?.[id] || t('pages.guide.aiReference.requiresResearch', { id });
  const showResearchLink = Number(research) > 0;
  const grouped = type === 'Condition';
  const ruleHeading = grouped ? 'h4' : 'h3';
  const order = new Intl.Collator(locale, { numeric: true });
  const terms = search.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const filtered = rows.filter(row => {
    if (category && row.category !== category) return false;
    if (research === 'required' && !row.researchId) return false;
    if (research && research !== 'required' && row.researchId !== Number(research)) return false;
    const searchable = [row.name, row.description, row.key, row.id, formatCategory(row.category || ''), row.roomType, row.roomCategory, row.researchId, researchNames?.[row.researchId]]
      .join(' ').toLocaleLowerCase();
    return terms.every(term => searchable.includes(term));
  }).sort((a, b) => (grouped ? order.compare(a.category || '', b.category || '') : 0)
    || order.compare(a.name, b.name) || a.id - b.id);

  return (
    <section aria-labelledby={headingId} className="space-y-4">
      <GuideCatalogHeading id={headingId} title={label('catalog')} data={data} isFetching={isFetching} onRefresh={() => refetch()} />
      <div role="group" aria-label={label('catalog')} className="flex flex-wrap gap-2">
        {ruleTypes.map(ruleType => (
          <Button variant="unstyled" key={ruleType} type="button" aria-pressed={type === ruleType}
            className={`rounded-md border px-3 py-1.5 text-sm font-semibold ${type === ruleType ? 'border-sky-400 bg-sky-900/60 text-sky-100' : 'border-slate-700 text-slate-300 hover:border-sky-500'}`}
            onClick={() => {
              if (type === ruleType) return;
              setType(ruleType);
              setCategory('');
              setResearch('');
            }}>
            {label(ruleType)}{queries[ruleType].data && ` (${queries[ruleType].data.rows.length})`}
          </Button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <SearchInput variant="field" type="search" aria-label={label('search')} placeholder={label('search')} value={search}
          className={`${fieldLayout} sm:col-span-2 lg:col-span-1`} onChange={event => setSearch(event.target.value)} />
        <Dropdown variant="compact" aria-label={label('category')} className={fieldLayout} value={category}
          onChange={event => setCategory(event.target.value)}>
          <option value="">{label('allCategories')}</option>
          {categories.map(value => <option key={value} value={value}>{formatCategory(value)}</option>)}
        </Dropdown>
        <Dropdown variant="compact" aria-label={label('research')} className={fieldLayout} value={research}
          onChange={event => setResearch(event.target.value)}>
          <option value="">{label('allResearch')}</option>
          <option value="0">{label('noResearch')}</option>
          <option value="required">{label('anyResearch')}</option>
          {researchIds.map(id => <option key={id} value={id}>{researchName(id)}</option>)}
        </Dropdown>
      </div>
      {showResearchLink && (
        <Button variant="unstyled" className="inline-block text-xs text-sky-300 hover:underline" to={`/${lang}/library/research/${research}`}>
          {t('pages.guide.aiReference.viewResearch', { name: researchName(research) })}
        </Button>
      )}
      {isPending && <LoadingSkeleton variant="list" />}
      {isError && <Text variant="unstyled" as="p" role="status" className="text-sm text-rose-300">{label('error')}</Text>}
      {data && (
        <>
          <Text variant="caption" as="p" role="status">{t('pages.guide.aiReference.count', { shown: filtered.length, total: rows.length })}</Text>
          <InfiniteGallery key={`${type}:${category}:${research}:${search}`} items={filtered} batchSize={24} className="space-y-1.5"
            emptyContent={<Text variant="muted">{label('empty')}</Text>}
            renderItem={(rule, index) => (
              <React.Fragment key={rule.id}>
                {grouped && (index === 0 || filtered[index - 1].category !== rule.category) && (
                  <Text variant="unstyled" as="h3" className="px-1 pb-1 pt-3 text-sm font-bold text-sky-200">
                    {formatCategory(rule.category || '') || label('category')}
                  </Text>
                )}
                <Card variant="info" className="grid gap-2 p-2.5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                  <div className="min-w-0">
                    <Text variant="unstyled" as={ruleHeading} className="break-words text-sm font-semibold text-sky-50">{rule.name}</Text>
                    <Text variant="unstyled" as="p" className="mt-1 break-words text-xs text-sky-200">
                      {[`#${rule.id}`, grouped ? '' : rule.category, rule.roomType, rule.roomCategory].filter(Boolean).map(formatCategory).join(' · ')}
                    </Text>
                  </div>
                  <Text variant="unstyled" as="p" className="min-w-0 break-words text-sm text-slate-200">{rule.description}</Text>
                </Card>
              </React.Fragment>
            )} />
        </>
      )}
    </section>
  );
}
