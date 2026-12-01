import React, { useEffect, useState } from 'react';
import { LoadingSkeleton } from '../../components/ui/Skeleton';
import { Database, ShieldCheck, FileText } from 'lucide-react';
import { useTranslation } from '../../i18n/useTranslation';
import { Button } from '../../components/ui/Button';
import { Text } from '../../components/ui/Text';

export function Footer() {
  const { t, lang } = useTranslation();
  const [snapshotMeta, setSnapshotMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/data/active/meta.json')
      .then(res => res.json())
      .then(data => setSnapshotMeta(data))
      .catch(() => setSnapshotMeta(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <footer className="border-t border-slate-800/40 bg-slate-950 text-slate-400 text-xs py-5 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px] space-y-4">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center space-x-2 text-slate-200 font-semibold">
            <ShieldCheck className="h-4 w-4 text-indigo-400" />
            <span>{t('layout.referenceLibrary')}</span>
          </div>

          <div className="flex w-full flex-wrap items-center justify-center gap-x-6 gap-y-2 md:w-auto md:justify-end">
            <div className="flex min-w-0 items-center space-x-1 text-center text-slate-400 font-mono">
              <Database className="h-4 w-4 text-indigo-400" />
              {loading ? <LoadingSkeleton variant="inline" className="w-36" /> : (
                <span>{snapshotMeta ? t(
                  snapshotMeta.collectionsRefreshedAt ? 'layout.collectionsRefreshed' : 'layout.snapshot',
                  { date: new Date(snapshotMeta.collectionsRefreshedAt || snapshotMeta.normalizedAt).toLocaleDateString(lang) }
                ) : t('layout.snapshotActive')}</span>
              )}
            </div>

            <Button variant="link"
              to={`/${lang}/about/data`}
              className="flex items-center space-x-1 font-bold"
            >
              <FileText className="h-4 w-4" />
              <span>{t('nav.aboutData')}</span>
            </Button>
          </div>
        </div>
        <Text variant="micro" as="p" className="border-t border-slate-800/60 pt-4 text-center leading-relaxed">
          {t('layout.attributionDisclaimer')}
        </Text>
      </div>
    </footer>
  );
}
