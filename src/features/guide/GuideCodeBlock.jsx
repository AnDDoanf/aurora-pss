import React, { isValidElement } from 'react';
import { useTranslation } from '../../i18n/useTranslation';
import { Card } from '../../components/ui/Card';

export function GuideCodeBlock({ children, ...props }) {
  const { t } = useTranslation();
  const isAiRuleList = isValidElement(children) && children.props.className === 'language-ai-rules';
  const rules = isAiRuleList && typeof children.props.children === 'string'
    ? children.props.children.trim().split(/\r?\n/).map(line => line.split(' => ').map(part => part.trim()))
    : [];

  if (!rules.length || rules.some(parts => parts.length !== 2 || parts.some(part => !part))) {
    return <pre className="my-4 overflow-x-auto rounded-lg border border-slate-800/40 bg-slate-950 p-4 font-mono text-xs" {...props}>{children}</pre>;
  }

  return (
    <Card variant="unstyled" className="my-4 max-w-full rounded-lg border border-sky-800/80 bg-[#0a2339] px-1.5 pb-1.5 sm:px-2.5 sm:pb-2.5">
      <table className="w-full table-fixed border-separate [border-spacing:0_2px] text-left text-xs leading-snug sm:text-sm">
        <thead className="text-sky-200">
          <tr>
            <th scope="col" className="w-1/2 px-2.5 py-1.5 font-semibold">{t('pages.guide.aiCondition')}</th>
            <th scope="col" className="px-2.5 py-1.5 font-semibold">{t('pages.guide.aiAction')}</th>
          </tr>
        </thead>
        <tbody>
          {rules.map(([condition, action], index) => (
            <tr key={index} className="text-sky-50">
              <th scope="row" className="rounded-l border border-sky-700/70 bg-[#123754] px-2 py-1.5 text-left align-middle font-medium sm:px-3">
                <span className="flex items-baseline gap-1.5">
                  <span className="min-w-5 shrink-0 font-mono text-sky-300 tabular-nums">{index + 1}.</span>
                  <span className="min-w-0 break-words">{condition}</span>
                </span>
              </th>
              <td className="break-words rounded-r border border-l-0 border-sky-700/70 bg-[#102f4a] px-2 py-1.5 align-middle sm:px-3">
                {action}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
