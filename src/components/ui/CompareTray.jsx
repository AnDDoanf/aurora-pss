import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeftRight, Backpack, Trash2 } from 'lucide-react';
import { useTranslation } from '../../i18n/useTranslation';
import { Button } from './Button';
import { Card } from './Card';

export function CompareTray({ selectedIds = [], type = 'crew', onRemove, onClear }) {
  const { lang } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isCrewInventory = type === 'crew';

  if (!selectedIds || selectedIds.length === 0) return null;

  const handleGoToCompare = () => {
    if (isCrewInventory && onClear) onClear();
    navigate(isCrewInventory
      ? `/${lang}/inventory?ids=${selectedIds.join(',')}`
      : `/${lang}/compare/${type}?ids=${selectedIds.join(',')}`);
  };
  const TrayIcon = isCrewInventory ? Backpack : ArrowLeftRight;

  return (
    <div className="fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] left-1/2 z-40 w-full max-w-xl -translate-x-1/2 px-2 sm:bottom-4 sm:px-4">
      <Card variant="unstyled" className="flex flex-col gap-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-3 text-[var(--text-main)] shadow-[0_12px_36px_rgba(30,32,76,0.18)] backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:p-4">
        
        <div className="flex min-w-0 items-center space-x-3">
          <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-500">
            <TrayIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[var(--text-main)]">
              {isCrewInventory
                ? t('common.inventorySelected', { count: selectedIds.length })
                : t('common.comparing', { count: selectedIds.length, type })}
            </div>
            <div className="truncate font-mono text-[10px] text-slate-500">
              {t('common.ids', { ids: selectedIds.join(', ') })}
            </div>
          </div>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          {onClear && (
            <Button variant="unstyled"
              onClick={onClear}
              className="flex min-h-10 min-w-10 items-center justify-center rounded-lg bg-[var(--bg-card-header)] text-slate-500 transition-colors hover:bg-rose-500/10 hover:text-rose-500"
              title={t('common.clearComparison')}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}

          <Button variant="primary" size="compact"
            onClick={handleGoToCompare}
            className="flex min-h-10 flex-1 items-center justify-center space-x-1.5 text-xs font-bold shadow-sm transition-colors sm:flex-none"
          >
            <span>{isCrewInventory ? t('common.addToInventory') : t('common.compareNow')}</span>
          </Button>
        </div>

      </Card>
    </div>
  );
}
