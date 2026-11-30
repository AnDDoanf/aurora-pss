import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Backpack, BookOpen, ChevronDown, Database, LayoutGrid, Wrench, X } from 'lucide-react';
import { useTranslation } from '../../i18n/useTranslation';
import { getCatalogNavItems, getGuideNavItems, getToolNavItems } from './navItems';

function MobileNavGroup({ id, label, icon: Icon, active, children }) {
  const [isExpanded, setIsExpanded] = useState(active);

  return (
    <section className="space-y-1">
      <button
        type="button"
        onClick={() => setIsExpanded((expanded) => !expanded)}
        aria-expanded={isExpanded}
        aria-controls={id}
        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active
          ? 'bg-indigo-950/60 font-semibold text-indigo-400'
          : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
      >
        <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-indigo-400" />
        <span>{label}</span>
        <ChevronDown aria-hidden="true" className={`ml-auto h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>
      <div
        id={id}
        inert={isExpanded ? undefined : ''}
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${isExpanded
          ? 'grid-rows-[1fr] opacity-100'
          : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-1 border-l border-slate-800 pl-1">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function MobileDrawer({ isOpen, onClose }) {
  const { t, lang } = useTranslation();
  const location = useLocation();
  const section = location.pathname.split('/')[2];

  if (!isOpen) return null;

  const renderLink = (link, nested = false) => {
    const Icon = link.icon;
    const isActive = location.pathname.startsWith(link.path);

    return (
      <Link
        key={link.path}
        to={link.path}
        onClick={onClose}
        className={`flex items-center space-x-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
          nested ? 'ml-2' : ''
        } ${
          isActive
            ? 'bg-indigo-950/60 text-indigo-400 font-semibold'
            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
        }`}
      >
        <Icon className="h-5 w-5 shrink-0 text-indigo-400" />
        <span>{link.label}</span>
      </Link>
    );
  };

  return (
    <div className="mobile-drawer fixed inset-0 z-50 flex isolate justify-end lg:hidden">
      <div
        className="mobile-drawer-backdrop fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="mobile-drawer-panel relative z-10 flex h-[100dvh] w-[86%] max-w-xs flex-col overflow-y-auto border-l border-slate-800 bg-slate-900 p-4 shadow-2xl sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label={t('layout.libraryMenu')}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <span className="font-bold text-lg text-indigo-600 uppercase tracking-wider">{t('layout.libraryMenu')}</span>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white" aria-label={t('layout.closeMenu')}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-4 flex flex-col gap-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:mt-6">
          <MobileNavGroup id="mobile-guide-links" label={t('nav.guide')} icon={BookOpen} active={section === 'guide'}>
            {getGuideNavItems(lang, t).map((link) => renderLink(link, true))}
          </MobileNavGroup>

          <MobileNavGroup id="mobile-catalog-links" label={t('layout.catalogs')} icon={LayoutGrid} active={section === 'library'}>
            {getCatalogNavItems(lang, t).map((link) => renderLink(link, true))}
          </MobileNavGroup>

          {renderLink({ label: t('nav.inventory'), path: `/${lang}/inventory`, icon: Backpack })}

          <MobileNavGroup id="mobile-tool-links" label={t('nav.tools')} icon={Wrench} active={section === 'tools'}>
            {getToolNavItems(lang, t).map((link) => renderLink(link, true))}
          </MobileNavGroup>

          <div className="border-t border-slate-800 pt-3">
            {renderLink({ label: t('nav.aboutData'), path: `/${lang}/about/data`, icon: Database })}
          </div>
        </nav>
      </div>
    </div>
  );
}
