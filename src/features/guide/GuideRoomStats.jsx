import React, { useMemo } from 'react';
import { LANGUAGES } from '../../i18n/languages';
import { useTranslation } from '../../i18n/useTranslation';
import { Card } from '../../components/ui/Card';

export function GuideRoomStats({ stats }) {
  const { t, lang } = useTranslation();
  const locale = LANGUAGES.find(language => language.code === lang).hreflang;
  const formatters = useMemo(() => ({
    number: new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }),
    percent: new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 2 }),
    second: new Intl.NumberFormat(locale, { style: 'unit', unit: 'second', maximumFractionDigits: 3 }),
  }), [locale]);

  return (
    <dl className="grid grid-cols-2 gap-2">
      {stats.map(({ key, value, unit }) => (
        <Card variant="unstyled" key={key} className="min-w-0 rounded-md border border-slate-800 bg-slate-900/70 px-2 py-1.5">
          <dt className="break-words text-xs text-slate-400">{t(`pages.guide.roomStats.${key}`)}</dt>
          <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-100">
            {Array.isArray(value)
              ? value.map(part => formatters.number.format(part)).join(' × ')
              : formatters[unit || 'number'].format(value)}
          </dd>
        </Card>
      ))}
    </dl>
  );
}
