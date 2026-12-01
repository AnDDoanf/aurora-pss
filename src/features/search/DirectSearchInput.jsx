import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Users, LayoutGrid, Rocket, Package, BookOpen, ArrowRight } from 'lucide-react';
import { useCatalogSearchIndex } from './useCatalogSearchIndex';
import { LoadingSkeleton } from '../../components/ui/Skeleton';
import { useTranslation } from '../../i18n/useTranslation';
import { Button } from '../../components/ui/Button';
import { DropdownPanel } from '../../components/ui/Dropdown';
import { SearchInput } from '../../components/ui/Input';

export function DirectSearchInput() {
  const { t, lang } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const { data: miniSearch, isPending } = useCatalogSearchIndex(lang);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // Listen for global Ctrl+K / Cmd+K to focus search input directly
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Instant zero-delay query search
  useEffect(() => {
    if (!query.trim() || !miniSearch) {
      setResults([]);
      return;
    }

    const searchHits = miniSearch.search(query).slice(0, 8);
    setResults(searchHits);
    setIsOpen(true);
  }, [query, miniSearch]);

  const handleSelectResult = (targetPath) => {
    setIsOpen(false);
    setQuery('');
    navigate(targetPath);
  };

  const getIcon = (kind) => {
    switch (kind) {
      case 'crew': return Users;
      case 'rooms': return LayoutGrid;
      case 'ships': return Rocket;
      case 'items': return Package;
      default: return BookOpen;
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-xs sm:max-w-sm">
      <div className="relative flex items-center">
        <Search className="absolute left-3.5 h-4 w-4 text-indigo-400 pointer-events-none" />
        <SearchInput variant="toolbar"
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('nav.searchPlaceholder')}
          className="bg-slate-900 pl-10 pr-12 py-1.5 placeholder-slate-400 shadow-sm"
        />
        {query ? (
          <Button variant="ghost"
            onClick={() => { setQuery(''); setIsOpen(false); }} 
            className="absolute right-3 p-0.5"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <kbd className="absolute right-2.5 hidden sm:inline-block rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 pointer-events-none">
            Ctrl K
          </kbd>
        )}
      </div>

      {/* Instant Dropdown Popover */}
      {isOpen && (query.trim() || results.length > 0) && (
        <DropdownPanel variant="popover" className="absolute left-0 top-full z-50 mt-2 w-full max-w-md divide-y divide-slate-800/40 overflow-hidden">
          {isPending && query.trim() ? (
            <LoadingSkeleton variant="list" count={3} />
          ) : results.length > 0 ? (
            results.map((hit) => {
              const Icon = getIcon(hit.itemKind);
              return (
                <Button variant="unstyled"
                  key={hit.id}
                  onClick={() => handleSelectResult(hit.targetPath)}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg text-left text-xs hover:bg-slate-900 transition-colors group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-md bg-slate-900 text-indigo-400 group-hover:bg-indigo-950/80">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-100 group-hover:text-indigo-300 transition-colors">
                        {hit.name}
                      </div>
                      <div className="text-[10px] text-slate-400 space-x-1.5 font-mono">
                        <span className="capitalize">{hit.type}</span>
                        {hit.category && <span>• {hit.category}</span>}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                </Button>
              );
            })
          ) : query.trim() ? (
            <div className="p-4 text-center text-xs text-slate-400 font-mono">
              {t('common.noResults')}
            </div>
          ) : null}
        </DropdownPanel>
      )}
    </div>
  );
}
