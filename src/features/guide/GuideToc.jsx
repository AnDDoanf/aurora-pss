import React, { useEffect, useState } from 'react';
import { useTranslation } from '../../i18n/useTranslation';

const headingStyles = {
  H3: 'font-semibold text-slate-300 hover:text-emerald-400',
  H4: 'pl-3 text-slate-400 hover:text-slate-200',
  H5: 'pl-6 text-slate-400 hover:text-slate-200',
};

export function GuideToc({ content, contentRef }) {
  const { t } = useTranslation();
  const [headings, setHeadings] = useState([]);

  useEffect(() => {
    const rendered = contentRef.current?.querySelectorAll(':scope > h3, :scope > h4, :scope > h5') ?? [];
    const ids = new Set();
    const list = Array.from(rendered, heading => {
      const text = heading.textContent.trim();
      const baseId = text.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '').replace(/\s+/g, '-') || 'section';
      let id = baseId;
      for (let suffix = 2; ids.has(id); suffix += 1) id = `${baseId}-${suffix}`;
      ids.add(id);
      heading.id = id;
      return { level: heading.tagName, text, id };
    });
    setHeadings(list);
  }, [content, contentRef]);

  if (headings.length === 0) return null;

  return (
    <div className="hidden xl:block w-56 shrink-0 pl-6 border-l border-slate-800 space-y-3 sticky top-24 max-h-[80vh] overflow-y-auto">
      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">{t('pages.guide.onThisPage')}</h4>
      <nav className="space-y-1 text-xs">
        {headings.map(h => (
          <a
            key={h.id}
            href={`#${h.id}`}
            className={`block py-1 transition-colors ${headingStyles[h.level]}`}
          >
            {h.text}
          </a>
        ))}
      </nav>
    </div>
  );
}
