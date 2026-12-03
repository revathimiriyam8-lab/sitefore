import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, RotateCcw } from 'lucide-react';
import {
  generatePageBodyHtml,
  generateProjectCss,
  generateProjectJs,
} from '../engine/codeGenerator.ts';
import { SitePage, SiteProject } from '../types/siteforge.ts';

interface CodeEditorViewProps {
  project: SiteProject;
  page: SitePage;
  onUpdatePageCode: (
    pageId: string,
    patch: { customHtmlOverride?: string | null; customCss?: string; customJs?: string }
  ) => void;
}

type CodeTab = 'html' | 'css' | 'js';

function validateCode(tab: CodeTab, code: string): string[] {
  const issues: string[] = [];
  if (tab === 'html') {
    if (/<script[\s>]/i.test(code)) {
      issues.push('Place scripts inside the JavaScript tab rather than inline <script> tags.');
    }
    const opens = (code.match(/<(div|section|header|footer|article|form|nav)\b/gi) || []).length;
    const closes = (code.match(/<\/(div|section|header|footer|article|form|nav)>/gi) || []).length;
    if (opens !== closes) {
      issues.push(
        `Tag balance check: found ${opens} opening and ${closes} closing structural container tags.`
      );
    }
  } else if (tab === 'css') {
    const openBraces = (code.match(/\{/g) || []).length;
    const closeBraces = (code.match(/\}/g) || []).length;
    if (openBraces !== closeBraces) {
      issues.push(`Unbalanced CSS braces: ${openBraces} "{" vs ${closeBraces} "}".`);
    }
  } else if (tab === 'js') {
    const openParens = (code.match(/\(/g) || []).length;
    const closeParens = (code.match(/\)/g) || []).length;
    const openBraces = (code.match(/\{/g) || []).length;
    const closeBraces = (code.match(/\}/g) || []).length;
    if (openParens !== closeParens) {
      issues.push(`Unbalanced parentheses: ${openParens} "(" vs ${closeParens} ")".`);
    }
    if (openBraces !== closeBraces) {
      issues.push(`Unbalanced braces: ${openBraces} "{" vs ${closeBraces} "}".`);
    }
  }
  return issues;
}

export const CodeEditorView: React.FC<CodeEditorViewProps> = ({
  project,
  page,
  onUpdatePageCode,
}) => {
  const [tab, setTab] = useState<CodeTab>('html');
  const [copied, setCopied] = useState(false);

  const generatedHtml = useMemo(
    () =>
      generatePageBodyHtml(project, { ...page, customHtmlOverride: null }, {
        isHomePage: page.slug === project.pages[0]?.slug,
      }),
    [project, page]
  );

  const generatedCss = useMemo(() => generateProjectCss(project), [project]);
  const generatedJs = useMemo(() => generateProjectJs(project, false), [project]);

  const activeHtml = page.customHtmlOverride ?? generatedHtml;
  const activeCustomCss = page.customCss || '';
  const activeCustomJs = page.customJs || '';

  const currentEditableValue =
    tab === 'html' ? activeHtml : tab === 'css' ? activeCustomCss : activeCustomJs;

  const warnings = useMemo(
    () => validateCode(tab, currentEditableValue),
    [tab, currentEditableValue]
  );

  function handleCopy() {
    const textToCopy =
      tab === 'html'
        ? activeHtml
        : tab === 'css'
        ? generatedCss
        : generatedJs;
    navigator.clipboard?.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full bg-[#FAF8FE] overflow-hidden">
      {/* Code Header Bar */}
      <div className="px-5 py-3 bg-white border-b border-[#E6E0F0] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#F4F1FA] rounded-lg">
          {(
            [
              ['html', 'HTML'],
              ['css', 'CSS'],
              ['js', 'JavaScript'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                tab === id
                  ? 'bg-[#6D28D9] text-white'
                  : 'text-[#5D556E] hover:text-[#1F1B29]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          {tab === 'html' && page.customHtmlOverride !== null && page.customHtmlOverride !== undefined && (
            <button
              type="button"
              onClick={() => onUpdatePageCode(page.id, { customHtmlOverride: null })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#FDF2F8] text-[#BE185D] border border-[#FBCFE8] hover:bg-[#FCE7F3] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Revert to Visual Tree
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-[#DDD5EA] hover:border-[#6D28D9] text-[#1F1B29] cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#6D28D9]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : `Copy ${tab.toUpperCase()}`}
          </button>
        </div>
      </div>

      {/* Sync Notice & Validation Banner */}
      {tab === 'html' && (
        <div className="px-5 py-2.5 bg-[#F3EEFE] border-b border-[#E6E0F0] text-xs text-[#4C1D95] flex items-center justify-between gap-4">
          <span>
            {page.customHtmlOverride
              ? 'Custom HTML mode active: your manual edits are preserved and will not be silently overwritten by visual changes until you click Revert to Visual Tree.'
              : 'Synced live with the visual JSON document tree. Editing here creates a preserved custom HTML override for this page.'}
          </span>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="px-5 py-2 bg-[#FDF2F8] border-b border-[#FBCFE8] text-xs text-[#9D174D] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{warnings.join(' · ')}</span>
        </div>
      )}

      {/* Editor Panes */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 min-h-0 overflow-hidden">
        {/* Left: Editable Pane */}
        <div className="flex flex-col border-r border-[#E6E0F0] min-h-0 bg-white">
          <div className="px-4 py-2 border-b border-[#F0EBF8] text-[11px] font-semibold text-[#5D556E] flex items-center justify-between">
            <span>
              {tab === 'html'
                ? `Editable Page Body HTML — ${page.name}`
                : tab === 'css'
                ? `Custom CSS Extensions — ${page.name}`
                : `Custom JavaScript — ${page.name}`}
            </span>
            <span className="font-mono text-[10px] text-[#7C738F] tabular-nums">
              {currentEditableValue.split('\n').length} lines
            </span>
          </div>
          <textarea
            value={currentEditableValue}
            onChange={(e) => {
              const val = e.target.value;
              if (tab === 'html') {
                onUpdatePageCode(page.id, { customHtmlOverride: val });
              } else if (tab === 'css') {
                onUpdatePageCode(page.id, { customCss: val });
              } else {
                onUpdatePageCode(page.id, { customJs: val });
              }
            }}
            spellCheck={false}
            placeholder={
              tab === 'css'
                ? '/* Add custom CSS rules here (e.g. .sf-page-root h1 { ... }) */'
                : tab === 'js'
                ? '// Add custom client-side JavaScript here'
                : ''
            }
            className="flex-1 w-full p-4 font-mono text-xs leading-relaxed text-[#1F1B29] bg-white focus:outline-none resize-none"
          />
        </div>

        {/* Right: Compiled Output Inspector */}
        <div className="flex flex-col min-h-0 bg-[#1F1B29] text-[#EFEAF8]">
          <div className="px-4 py-2 border-b border-[#342C45] text-[11px] font-semibold text-[#C4B5FD] flex items-center justify-between">
            <span>
              {tab === 'html'
                ? 'Compiled Visual Tree Reference'
                : tab === 'css'
                ? 'Full Generated css/style.css'
                : 'Full Generated js/script.js'}
            </span>
            <span className="font-mono text-[10px] text-[#9B8BB8]">Read-only output</span>
          </div>
          <pre className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words">
            {tab === 'html' ? generatedHtml : tab === 'css' ? generatedCss : generatedJs}
          </pre>
        </div>
      </div>
    </div>
  );
};
