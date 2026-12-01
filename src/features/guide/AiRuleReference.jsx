import React, { useId, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { InfiniteGallery } from '../../components/ui/InfiniteGallery';
import { useTranslation } from '../../i18n/useTranslation';
import { LANGUAGES } from '../../i18n/languages';
import { listCatalogDesigns } from '../../services/pssPublicApi';
import { publicUrl } from '../../utils/publicUrl';
import { normalizeAiRules } from './aiRuleCatalog';
import { GuideCatalogHeading, guideRefreshInterval } from './GuideCatalogHeading';

const ruleTypes = ['Condition', 'Action'];
const fieldStyle = 'min-w-0 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100';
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
  const RuleHeading = grouped ? 'h4' : 'h3';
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
    <section aria-labelledby={headingId} className="space-y-4 rounded-xl border border-slate-700 bg-slate-950/50 p-3 sm:p-4">
      <GuideCatalogHeading id={headingId} title={label('catalog')} data={data} isFetching={isFetching} onRefresh={() => refetch()} />
      <div role="group" aria-label={label('catalog')} className="flex flex-wrap gap-2">
        {ruleTypes.map(ruleType => (
          <button key={ruleType} type="button" aria-pressed={type === ruleType}
            className={`rounded-md border px-3 py-1.5 text-sm font-semibold ${type === ruleType ? 'border-sky-400 bg-sky-900/60 text-sky-100' : 'border-slate-700 text-slate-300 hover:border-sky-500'}`}
            onClick={() => {
              if (type === ruleType) return;
              setType(ruleType);
              setCategory('');
              setResearch('');
            }}>
            {label(ruleType)}{queries[ruleType].data && ` (${queries[ruleType].data.rows.length})`}
          </button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <input type="search" aria-label={label('search')} placeholder={label('search')} value={search}
          className={`${fieldStyle} sm:col-span-2 lg:col-span-1`} onChange={event => setSearch(event.target.value)} />
        <select aria-label={label('category')} className={fieldStyle} value={category}
          onChange={event => setCategory(event.target.value)}>
          <option value="">{label('allCategories')}</option>
          {categories.map(value => <option key={value} value={value}>{formatCategory(value)}</option>)}
        </select>
        <select aria-label={label('research')} className={fieldStyle} value={research}
          onChange={event => setResearch(event.target.value)}>
          <option value="">{label('allResearch')}</option>
          <option value="0">{label('noResearch')}</option>
          <option value="required">{label('anyResearch')}</option>
          {researchIds.map(id => <option key={id} value={id}>{researchName(id)}</option>)}
        </select>
      </div>
      {showResearchLink && (
        <Link className="inline-block text-xs text-sky-300 hover:underline" to={`/${lang}/library/research/${research}`}>
          {t('pages.guide.aiReference.viewResearch', { name: researchName(research) })}
        </Link>
      )}
      {isPending && <p role="status" className="text-sm text-slate-400">{t('common.loading')}</p>}
      {isError && <p role="status" className="text-sm text-rose-300">{label('error')}</p>}
      {data && (
        <>
          <p role="status" className="text-xs text-slate-400">{t('pages.guide.aiReference.count', { shown: filtered.length, total: rows.length })}</p>
          <InfiniteGallery key={`${type}:${category}:${research}:${search}`} items={filtered} batchSize={24} className="space-y-1.5"
            emptyContent={<p className="text-sm text-slate-400">{label('empty')}</p>}
            renderItem={(rule, index) => (
              <React.Fragment key={rule.id}>
                {grouped && (index === 0 || filtered[index - 1].category !== rule.category) && (
                  <h3 className="px-1 pb-1 pt-3 text-sm font-bold text-sky-200">
                    {formatCategory(rule.category || '') || label('category')}
                  </h3>
                )}
                <div className="grid gap-2 rounded-md border border-sky-800/70 bg-[#102f4a] p-2.5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                  <div className="min-w-0">
                    <RuleHeading className="break-words text-sm font-semibold text-sky-50">{rule.name}</RuleHeading>
                    <p className="mt-1 break-words text-xs text-sky-200">
                      {[`#${rule.id}`, grouped ? '' : rule.category, rule.roomType, rule.roomCategory].filter(Boolean).map(formatCategory).join(' · ')}
                    </p>
                  </div>
                  <p className="min-w-0 break-words text-sm text-slate-200">{rule.description}</p>
                </div>
              </React.Fragment>
            )} />
        </>
      )}
    </section>
  );
}
