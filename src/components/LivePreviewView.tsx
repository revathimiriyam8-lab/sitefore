import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Laptop, Monitor, Smartphone, Tablet } from 'lucide-react';
import { generatePreviewSrcDoc } from '../engine/codeGenerator.ts';
import { Breakpoint, SiteProject } from '../types/siteforge.ts';

interface LivePreviewViewProps {
  project: SiteProject;
  activePageSlug: string;
  onNavigatePageSlug: (slug: string) => void;
  breakpoint: Breakpoint;
  onChangeBreakpoint: (bp: Breakpoint) => void;
}

export const LivePreviewView: React.FC<LivePreviewViewProps> = ({
  project,
  activePageSlug,
  onNavigatePageSlug,
  breakpoint,
  onChangeBreakpoint,
}) => {
  const [blobUrl, setBlobUrl] = useState<string>('');

  const srcDoc = useMemo(
    () => generatePreviewSrcDoc(project, activePageSlug),
    [project, activePageSlug]
  );

  useEffect(() => {
    const blob = new Blob([srcDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    setBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [srcDoc]);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.data && event.data.type === 'siteforge-navigate' && typeof event.data.slug === 'string') {
        onNavigatePageSlug(event.data.slug);
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onNavigatePageSlug]);

  const frameWidth =
    breakpoint === 'desktop' ? '100%' : `${project.breakpoints[breakpoint]}px`;

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full sf-canvas-backdrop overflow-hidden">
      {/* Preview Controls Strip */}
      <div className="px-5 py-2.5 bg-white border-b border-[#E6E0F0] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#5D556E]">Previewing Page:</span>
          <select
            value={activePageSlug}
            onChange={(e) => onNavigatePageSlug(e.target.value)}
            className="px-2.5 py-1 text-xs font-semibold text-[#1F1B29] bg-[#FAF8FE] border border-[#DDD5EA] rounded-md"
          >
            {project.pages.map((p) => (
              <option key={p.id} value={p.slug}>
                {p.name} ({p.slug === project.pages[0]?.slug ? 'index.html' : `pages/${p.slug}.html`})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F4F1FA] rounded-lg">
          {(
            [
              { id: 'desktop', label: 'Desktop', icon: <Monitor className="w-3.5 h-3.5" /> },
              { id: 'laptop', label: 'Laptop', icon: <Laptop className="w-3.5 h-3.5" /> },
              { id: 'tablet', label: 'Tablet', icon: <Tablet className="w-3.5 h-3.5" /> },
              { id: 'mobile', label: 'Mobile', icon: <Smartphone className="w-3.5 h-3.5" /> },
            ] as const
          ).map((vp) => (
            <button
              key={vp.id}
              type="button"
              onClick={() => onChangeBreakpoint(vp.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                breakpoint === vp.id
                  ? 'bg-[#6D28D9] text-white'
                  : 'text-[#5D556E] hover:text-[#1F1B29]'
              }`}
            >
              {vp.icon}
              <span>{vp.label}</span>
            </button>
          ))}
        </div>

        <a
          href={blobUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-[#DDD5EA] hover:border-[#6D28D9] text-[#1F1B29] whitespace-nowrap"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#6D28D9]" />
          Open in New Window
        </a>
      </div>

      {/* Sandboxed Live Preview Frame */}
      <div className="flex-1 overflow-auto p-6 flex justify-center">
        <iframe
          title={`Live preview — ${project.name}`}
          srcDoc={srcDoc}
          sandbox="allow-scripts allow-forms allow-modals"
          style={{ width: frameWidth, maxWidth: '100%' }}
          className="h-full min-h-[720px] bg-white rounded-xl border border-[#DDD5EA] shadow-sm transition-all duration-200"
        />
      </div>
    </div>
  );
};
