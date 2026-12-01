import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, BookOpen } from 'lucide-react';
import { guideGroups, guides } from '../../content/guide/loader';
import { useTranslation } from '../../i18n/useTranslation';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export function GuideSidebar({ lang, activeSection }) {
  const { t } = useTranslation();
  const guide = guides[lang] || guides.en;
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const menuRef = useRef(null);

  useLayoutEffect(() => {
    if (!isOpen) return;

    const menu = menuRef.current;
    const viewport = window.visualViewport;
    const availableHeight = () => {
      const top = viewport?.offsetTop ?? 0;
      const bottom = top + (viewport?.height ?? window.innerHeight);
      // Leave room for the panel's bottom padding and a gap from the screen edge.
      return bottom - Math.max(top, menu.getBoundingClientRect().top) - 20;
    };
    const resizeMenu = () => {
      menu.style.setProperty('--guide-menu-height', `${Math.max(0, availableHeight())}px`);
    };

    const minimumHeight = Math.min(160, (viewport?.height ?? window.innerHeight) / 2);
    const scrollNeeded = minimumHeight - availableHeight();
    if (scrollNeeded > 0) window.scrollBy({ top: scrollNeeded, behavior: 'instant' });
    resizeMenu();

    window.addEventListener('scroll', resizeMenu, { passive: true });
    window.addEventListener('resize', resizeMenu);
    viewport?.addEventListener('scroll', resizeMenu);
    viewport?.addEventListener('resize', resizeMenu);
    return () => {
      window.removeEventListener('scroll', resizeMenu);
      window.removeEventListener('resize', resizeMenu);
      viewport?.removeEventListener('scroll', resizeMenu);
      viewport?.removeEventListener('resize', resizeMenu);
    };
  }, [isOpen]);

  // Find active section for mobile dropdown button header
  const activeTitle = activeSection?.title || t('pages.guide.topics');

  return (
    <aside className="w-full lg:w-56 shrink-0 lg:sticky lg:top-20">
      <Card className="p-3 lg:p-4 shadow-sm flex flex-col lg:max-h-[calc(100vh-6rem)]">

        {/* Mobile Dropdown Toggle Header */}
        <Button variant="unstyled"
          type="button"
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between lg:hidden text-xs font-bold text-slate-100 p-1"
        >
          <div className="flex items-center space-x-2.5 min-w-0">
            <BookOpen className="h-4 w-4 text-indigo-400 shrink-0" />
            <span className="truncate text-indigo-400 font-extrabold uppercase tracking-wider">{activeTitle}</span>
          </div>
          <ChevronDown className={`h-4 w-4 text-indigo-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </Button>

        {/* Desktop Title Header */}
        <div className="hidden lg:block text-indigo-400 text-xs font-black uppercase tracking-wider border-b border-slate-800/40 pb-3 mb-3 shrink-0">
          {t('pages.guide.topics')}
        </div>

        {/* Navigation Area: Hidden on Mobile unless isOpen, Always Visible on Desktop */}
        <nav id={menuId} ref={menuRef} className={`min-h-0 max-h-[var(--guide-menu-height,50dvh)] lg:max-h-none space-y-4 text-xs overflow-y-auto max-lg:overscroll-y-contain pr-1.5 flex-1 ${isOpen ? 'block mt-3 pt-3 border-t border-slate-800/40' : 'hidden lg:block'}`}>
          {guideGroups.map((group) => {
            const sectionsInGroup = guide.sections.filter(s => s.group === group);
            if (sectionsInGroup.length === 0) return null;

            return (
              <div key={group} className="space-y-1.5">
                <div className="font-extrabold text-slate-200 px-1 py-0.5 uppercase text-[11px] tracking-wider">
                  {t(`pages.guide.sections.${group.toLowerCase()}`)}
                </div>

                <div className="pl-3 space-y-1 border-l border-slate-800/40">
                  {sectionsInGroup.map((sec) => {
                    const path = `/${lang}/guide/${group.toLowerCase()}/${sec.id}`;
                    const isActive = activeSection?.id === sec.id && activeSection.group === group;

                    return (
                      <Button variant="unstyled"
                        key={sec.id}
                        to={path}
                        onClick={() => setIsOpen(false)}
                        className={`block px-2.5 py-1.5 rounded-md transition-all ${isActive
                            ? 'bg-indigo-600 text-white font-bold shadow-sm'
                            : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                          }`}
                      >
                        {sec.title}
                      </Button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>
      </Card>
    </aside>
  );
}
