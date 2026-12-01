import React from 'react';
import { RefreshCw } from 'lucide-react';
import { LANGUAGES } from '../../i18n/languages';
import { useTranslation } from '../../i18n/useTranslation';

export const guideRefreshInterval = 15 * 60 * 1000;

export function GuideCatalogHeading({ id, title, data, isFetching, onRefresh }) {
  const { t, lang } = useTranslation();
  const locale = LANGUAGES.find(language => language.code === lang).hreflang;
  return (
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div>
        <h2 id={id} className="text-lg font-bold text-slate-100">{title}</h2>
        {data && (
          <p className="text-xs text-slate-400" aria-live="polite">
            {t(`pages.guide.dps.source.${data.source}`)}
            {data.updatedAt && <> · <time dateTime={data.updatedAt}>{new Date(data.updatedAt).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' })}</time></>}
          </p>
        )}
      </div>
      <button type="button" disabled={isFetching} onClick={onRefresh}
        className="inline-flex items-center gap-1.5 rounded border border-slate-700 px-2 py-1.5 text-xs text-slate-300 hover:text-white disabled:opacity-50">
        <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin' : ''}`} aria-hidden="true" />
        {t('pages.guide.dps.refresh')}
      </button>
    </div>
  );
}
