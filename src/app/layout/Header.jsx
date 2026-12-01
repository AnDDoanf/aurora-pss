import React, { useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Globe, Menu, Moon, Sun, Search, ChevronDown } from 'lucide-react';
import { useTranslation } from '../../i18n/useTranslation';
import { DirectSearchInput } from '../../features/search/DirectSearchInput';
import { LANGUAGES, replaceLanguageInPath } from '../../i18n/languages';
import { getCatalogNavItems, getGuideNavItems, getToolNavItems } from './navItems';
import { Button } from '../../components/ui/Button';
import { Dropdown, DropdownPanel } from '../../components/ui/Dropdown';
import { NavbarBrand } from './NavbarBrand';

export function Header({ onOpenSearch, onToggleMobileNav, theme, onToggleTheme }) {
  const { t, lang } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const guideButton = useRef(null);

  const changeLanguage = (nextLang) => {
    const newPath = replaceLanguageInPath(location.pathname, nextLang);
    navigate(newPath + location.search + location.hash);
  };

  const catalogItems = getCatalogNavItems(lang, t);
  const toolItems = getToolNavItems(lang, t);

  const isLibraryActive = location.pathname.includes('/library/');
  const isToolsActive = location.pathname.includes('/tools/');
  const isGuideActive = location.pathname.split('/')[2] === 'guide';

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/90 backdrop-blur-md text-slate-100 shadow-sm transition-colors">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        
        {/* Brand Logo */}
        <div className="flex min-w-0 shrink-0 items-center gap-1 sm:gap-3">
          <NavbarBrand lang={lang} />
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-1.5 text-xs font-semibold">
          
          <div
            className="relative"
            onMouseEnter={() => setIsGuideOpen(true)}
            onMouseLeave={(event) => {
              if (!event.currentTarget.querySelector(':focus-visible')) setIsGuideOpen(false);
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setIsGuideOpen(false);
            }}
            onKeyDown={(event) => {
              if (!isGuideOpen || event.key !== 'Escape') return;
              setIsGuideOpen(false);
              guideButton.current.focus();
            }}
          >
            <Button variant={isGuideActive || isGuideOpen ? 'navSelected' : 'nav'}
              ref={guideButton}
              type="button"
              onClick={(event) => setIsGuideOpen((open) => event.detail === 0 ? !open : true)}
              aria-expanded={isGuideOpen}
              aria-controls="desktop-guide-links"
              size="regular" className="flex items-center gap-1 transition-all"
            >
              {t('nav.guide')}
              <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 transition-transform ${isGuideOpen ? 'rotate-180' : ''}`} />
            </Button>
            <div id="desktop-guide-links" hidden={!isGuideOpen} className="absolute left-0 top-full z-50 w-48 pt-1">
              <DropdownPanel className="space-y-1">
                {getGuideNavItems(lang, t).map(({ label, path, icon: Icon }) => {
                  const isActive = location.pathname === path || location.pathname.startsWith(`${path}/`);
                  return (
                    <Button variant={isActive ? 'menuSelected' : 'menu'}
                      key={path}
                      to={path}
                      onClick={() => setIsGuideOpen(false)}
                      aria-current={isActive ? 'location' : undefined}
                      className="flex items-center gap-2 rounded-lg p-2.5"
                    >
                      <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                      {label}
                    </Button>
                  );
                })}
              </DropdownPanel>
            </div>
          </div>

          {/* Hover Catalogs Dropdown */}
          <div 
            className="relative"
            onMouseEnter={() => setIsCatalogOpen(true)}
            onMouseLeave={() => setIsCatalogOpen(false)}
          >
            <Button variant={isLibraryActive || isCatalogOpen ? 'navSelected' : 'nav'}
              size="regular" className="flex items-center space-x-1 transition-all"
            >
              <span>{t('layout.catalogs')}</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isCatalogOpen ? 'rotate-180' : ''}`} />
            </Button>

            {/* Dropdown Menu */}
            {isCatalogOpen && (
              <div className="absolute left-0 top-full pt-1 w-80 z-50">
                <DropdownPanel className="grid grid-cols-1 gap-1">
                  {catalogItems.map(item => {
                    const Icon = item.icon;
                    const isActive = location.pathname.startsWith(item.path);
                    return (
                      <Button variant={isActive ? 'menuSelected' : 'menu'}
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsCatalogOpen(false)}
                        className="flex items-start space-x-3 p-2.5 rounded-lg transition-all"
                      >
                        <div className="p-2 rounded-md bg-indigo-950/60 text-indigo-400 mt-0.5 shrink-0">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-bold text-xs">{item.label}</div>
                          <div className="text-[10px] opacity-80 mt-0.5">{item.desc}</div>
                        </div>
                      </Button>
                    );
                  })}
                </DropdownPanel>
              </div>
            )}
          </div>

          <Button variant={location.pathname.includes('/inventory') ? 'navSelected' : 'nav'}
            to={`/${lang}/inventory`}
            size="regular" className="transition-all"
          >
            {t('nav.inventory')}
          </Button>

          {/* Hover Tools Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setIsToolsOpen(true)}
            onMouseLeave={() => setIsToolsOpen(false)}
          >
            <Button variant={isToolsActive || isToolsOpen ? 'navSelected' : 'nav'}
              type="button"
              onClick={() => setIsToolsOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={isToolsOpen}
              size="regular" className="flex items-center space-x-1 transition-all"
            >
              <span>{t('nav.tools')}</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isToolsOpen ? 'rotate-180' : ''}`} />
            </Button>

            {isToolsOpen && (
              <div className="absolute right-0 top-full z-50 w-72 pt-1">
                <DropdownPanel role="menu" className="grid grid-cols-1 gap-1">
                  {toolItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname.startsWith(item.path);
                    return (
                      <Button variant={isActive ? 'menuSelected' : 'menu'}
                        key={item.path}
                        to={item.path}
                        role="menuitem"
                        onClick={() => setIsToolsOpen(false)}
                        className="flex items-start space-x-3 rounded-lg p-2.5 transition-all"
                      >
                        <div className="mt-0.5 shrink-0 rounded-md bg-indigo-950/60 p-2 text-indigo-400">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold">{item.label}</div>
                          <div className="mt-0.5 text-[10px] opacity-80">{item.desc}</div>
                        </div>
                      </Button>
                    );
                  })}
                </DropdownPanel>
              </div>
            )}
          </div>

        </nav>

        {/* Direct Instant Search Input & Controls */}
        <div className="flex min-w-0 items-center gap-1 sm:gap-2.5">
          <div className="hidden sm:block">
            <DirectSearchInput />
          </div>

          <Button variant="unstyled" size="icon"
            type="button"
            onClick={onOpenSearch}
            className="bg-slate-900 text-indigo-400 transition-colors hover:text-white sm:hidden"
            aria-label={t('nav.searchPlaceholder')}
          >
            <Search className="h-4 w-4" />
          </Button>

          <label className="relative flex shrink-0 items-center rounded-lg bg-slate-900 text-xs font-bold text-slate-200" title={t('layout.switchLanguage')}>
            <Globe className="pointer-events-none absolute left-2 hidden h-3.5 w-3.5 text-indigo-400 min-[360px]:block" />
            <span className="sr-only">{t('layout.switchLanguage')}</span>
            <Dropdown variant="unstyled" value={lang} onChange={(event) => changeLanguage(event.target.value)} className="max-w-[5.25rem] cursor-pointer appearance-none rounded-lg bg-transparent py-2 pl-2 pr-2 text-xs font-bold text-slate-200 outline-none hover:text-indigo-400 min-[360px]:pl-7 sm:max-w-[8rem]">
              {LANGUAGES.map((language) => <option key={language.code} value={language.code} className="bg-slate-900 text-slate-100">{language.label}</option>)}
            </Dropdown>
          </label>

          <Button variant="muted" size="icon"
            onClick={onToggleTheme}
            className="shrink-0 bg-slate-900 transition-colors"
            aria-label={t('layout.toggleTheme')}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-300" />}
          </Button>

          <Button variant="ghost"
            type="button"
            onClick={onToggleMobileNav}
            className="shrink-0 p-2 lg:hidden"
            aria-label={t('layout.openMenu')}
          >
            <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
          </Button>
        </div>

      </div>
    </header>
  );
}
