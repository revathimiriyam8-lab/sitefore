import React, { useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Lock,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Unlock,
} from 'lucide-react';
import { GENERATED_IMAGES, makeFormField } from '../data/components.ts';
import { sanitizeElementStylePatch } from '../engine/cssValidation.ts';
import { hasBreakpointOverrides } from '../engine/responsiveBreakpoints.ts';
import { createId, resolveEffectiveStyle } from '../engine/treeOps.ts';
import {
  Breakpoint,
  ElementInteraction,
  ElementStyle,
  FormFieldConfig,
  NavItem,
  SiteElement,
  SiteProject,
} from '../types/siteforge.ts';

interface RightInspectorProps {
  width: number;
  project: SiteProject;
  selectedElement: SiteElement | null;
  breakpoint: Breakpoint;
  onUpdateStyle: (id: string, patch: Partial<ElementStyle>) => void;
  onResetResponsiveStyle: (id: string) => void;
  onUpdateElement: (id: string, updater: (el: SiteElement) => SiteElement) => void;
  onOpenAssetsTab: () => void;
}

type InspectorTab = 'style' | 'content' | 'animate';

const GRADIENT_PRESETS = [
  { label: 'None', value: '' },
  { label: 'Lavender Mist', value: 'linear-gradient(135deg, #F5F3FF 0%, #FDF2F8 100%)' },
  { label: 'Royal Violet', value: 'linear-gradient(135deg, #6D28D9 0%, #9333EA 100%)' },
  { label: 'Violet Rose', value: 'linear-gradient(135deg, #7C3AED 0%, #DB2777 100%)' },
  { label: 'Velvet Plum', value: 'linear-gradient(135deg, #2E1065 0%, #581C87 100%)' },
];

export const RightInspector: React.FC<RightInspectorProps> = ({
  width,
  project,
  selectedElement,
  breakpoint,
  onUpdateStyle,
  onResetResponsiveStyle,
  onUpdateElement,
  onOpenAssetsTab,
}) => {
  const [tab, setTab] = useState<InspectorTab>('style');

  if (!selectedElement) {
    return (
      <aside
        style={{ width: `${width}px` }}
        className="shrink-0 bg-white border-l border-[#E6E0F0] flex flex-col h-full p-5 justify-center text-center"
      >
        <div className="w-10 h-10 rounded-xl bg-[#F3EEFE] text-[#6D28D9] flex items-center justify-center mx-auto mb-3">
          <Sparkles className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-bold text-[#1F1B29]">Properties Inspector</h3>
        <p className="text-xs text-[#5D556E] mt-1.5 leading-relaxed">
          Select any element on the canvas or in the Layers tree to edit layout, typography, colors,
          navigation menus, forms, and interactions.
        </p>
      </aside>
    );
  }

  const effective = resolveEffectiveStyle(selectedElement, breakpoint);
  const hasResponsiveOverride = hasBreakpointOverrides(selectedElement, breakpoint);

  const isLocked = !!selectedElement.locked;

  function patchStyle(patch: Partial<ElementStyle>) {
    if (isLocked) return;
    const sanitized = sanitizeElementStylePatch(patch);
    if (Object.keys(sanitized).length === 0) return;
    onUpdateStyle(selectedElement!.id, sanitized);
  }

  function updateInteraction(patch: Partial<ElementInteraction>) {
    if (isLocked) return;
    onUpdateElement(selectedElement!.id, (el) => ({
      ...el,
      interaction: { ...(el.interaction || {}), ...patch },
    }));
  }

  function updateNavItems(nextItems: NavItem[]) {
    if (isLocked) return;
    onUpdateElement(selectedElement!.id, (el) => ({ ...el, navItems: nextItems }));
  }

  function updateFormField(patch: Partial<FormFieldConfig>) {
    if (isLocked) return;
    onUpdateElement(selectedElement!.id, (el) => ({
      ...el,
      formField: el.formField ? { ...el.formField, ...patch } : undefined,
    }));
  }

  function addFieldToForm(fieldType: FormFieldConfig['fieldType']) {
    if (isLocked) return;
    const labelMap: Record<FormFieldConfig['fieldType'], string> = {
      text: 'Text Field',
      email: 'Email Address',
      number: 'Number',
      select: 'Select Option',
      checkbox: 'I agree to the terms',
      radio: 'Choose One',
      textarea: 'Message',
      submit: 'Submit Form',
    };
    const newField = makeFormField(
      fieldType,
      labelMap[fieldType],
      `${fieldType}_${Date.now().toString(36).slice(-4)}`,
      fieldType === 'email' ? 'name@example.com' : 'Enter value...',
      fieldType === 'email',
      fieldType === 'select' || fieldType === 'radio' ? ['Option 1', 'Option 2'] : undefined
    );
    onUpdateElement(selectedElement!.id, (el) => ({
      ...el,
      children: [...el.children, newField],
    }));
  }

  return (
    <aside
      style={{ width: `${width}px` }}
      className="shrink-0 bg-white border-l border-[#E6E0F0] flex flex-col h-full overflow-hidden"
    >
      {/* Selected Element Header */}
      <div className="px-3.5 py-3 border-b border-[#F0EBF8] flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-bold text-[#1F1B29] truncate">{selectedElement.name}</div>
          <div className="text-[11px] text-[#7C738F] font-mono">
            &lt;{selectedElement.tag}&gt; · {selectedElement.type}
          </div>
        </div>
        <button
          type="button"
          title={isLocked ? 'Unlock element' : 'Lock element'}
          onClick={() =>
            onUpdateElement(selectedElement.id, (el) => ({ ...el, locked: !el.locked }))
          }
          className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
            isLocked
              ? 'border-[#FBCFE8] bg-[#FDF2F8] text-[#BE185D]'
              : 'border-[#E6E0F0] text-[#5D556E] hover:text-[#6D28D9]'
          }`}
        >
          {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Breakpoint Scope Notice */}
      {breakpoint !== 'desktop' && (
        <div className="px-3.5 py-2 bg-[#FAF7FF] border-b border-[#E6E0F0] flex items-center justify-between gap-2 text-[11px]">
          <span className="text-[#5B21B6] font-medium capitalize">
            Editing {breakpoint} override ({project.breakpoints[breakpoint]}px)
          </span>
          {hasResponsiveOverride && (
            <button
              type="button"
              onClick={() => onResetResponsiveStyle(selectedElement.id)}
              title="Clear overrides for this breakpoint"
              className="inline-flex items-center gap-1 text-[#BE185D] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      )}

      {/* Inspector Tabs */}
      <div className="p-2 border-b border-[#F0EBF8] grid grid-cols-3 gap-1 bg-[#FAF8FE]">
        {(['style', 'content', 'animate'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`py-1.5 text-xs font-semibold rounded-md capitalize transition-colors cursor-pointer ${
              tab === t
                ? 'bg-white text-[#6D28D9] shadow-xs border border-[#E6E0F0]'
                : 'text-[#5D556E] hover:text-[#1F1B29]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Inspector Body */}
      <div
        className={`flex-1 overflow-y-auto p-3.5 space-y-5 text-xs ${
          isLocked ? 'opacity-60 pointer-events-none' : ''
        }`}
      >
        {/* STYLE TAB */}
        {tab === 'style' && (
          <>
            {/* Layout & Flex/Grid */}
            <section className="space-y-2.5">
              <div className="text-[11px] font-bold text-[#5D556E]">Layout & Alignment</div>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Display</span>
                  <select
                    value={effective.display || ''}
                    onChange={(e) => patchStyle({ display: e.target.value })}
                    className="mt-1 w-full px-2 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                  >
                    <option value="">Default</option>
                    <option value="block">Block</option>
                    <option value="flex">Flexbox</option>
                    <option value="inline-flex">Inline Flex</option>
                    <option value="grid">CSS Grid</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Gap</span>
                  <input
                    type="text"
                    value={effective.gap || ''}
                    onChange={(e) => patchStyle({ gap: e.target.value })}
                    placeholder="16px"
                    className="mt-1 w-full px-2 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>
              </div>

              {(effective.display === 'flex' || effective.display === 'inline-flex') && (
                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-[11px] text-[#7C738F]">Direction</span>
                    <select
                      value={effective.flexDirection || 'row'}
                      onChange={(e) => patchStyle({ flexDirection: e.target.value })}
                      className="mt-1 w-full px-2 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                    >
                      <option value="row">Row</option>
                      <option value="column">Column</option>
                      <option value="row-reverse">Row Reverse</option>
                      <option value="column-reverse">Column Reverse</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#7C738F]">Justify</span>
                    <select
                      value={effective.justifyContent || ''}
                      onChange={(e) => patchStyle({ justifyContent: e.target.value })}
                      className="mt-1 w-full px-2 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                    >
                      <option value="">Default</option>
                      <option value="flex-start">Start</option>
                      <option value="center">Center</option>
                      <option value="flex-end">End</option>
                      <option value="space-between">Space Between</option>
                    </select>
                  </label>
                  <label className="block col-span-2">
                    <span className="text-[11px] text-[#7C738F]">Align Items</span>
                    <select
                      value={effective.alignItems || ''}
                      onChange={(e) => patchStyle({ alignItems: e.target.value })}
                      className="mt-1 w-full px-2 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                    >
                      <option value="">Default</option>
                      <option value="stretch">Stretch</option>
                      <option value="flex-start">Start</option>
                      <option value="center">Center</option>
                      <option value="flex-end">End</option>
                    </select>
                  </label>
                </div>
              )}

              {effective.display === 'grid' && (
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Grid Columns</span>
                  <select
                    value={effective.gridTemplateColumns || 'repeat(2, minmax(0, 1fr))'}
                    onChange={(e) => patchStyle({ gridTemplateColumns: e.target.value })}
                    className="mt-1 w-full px-2 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                  >
                    <option value="1fr">1 Column</option>
                    <option value="repeat(2, minmax(0, 1fr))">2 Equal Columns</option>
                    <option value="repeat(3, minmax(0, 1fr))">3 Equal Columns</option>
                    <option value="repeat(4, minmax(0, 1fr))">4 Equal Columns</option>
                    <option value="1.1fr 0.9fr">Editorial Split (55 / 45)</option>
                    <option value="0.8fr 1.2fr">Sidebar Split (40 / 60)</option>
                  </select>
                </label>
              )}
            </section>

            {/* Sizing & Spacing */}
            <section className="pt-4 border-t border-[#F0EBF8] space-y-2.5">
              <div className="text-[11px] font-bold text-[#5D556E]">Sizing & Spacing</div>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Width</span>
                  <input
                    type="text"
                    value={effective.width || ''}
                    onChange={(e) => patchStyle({ width: e.target.value })}
                    placeholder="100% / auto"
                    className="mt-1 w-full px-2 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Max Width</span>
                  <input
                    type="text"
                    value={effective.maxWidth || ''}
                    onChange={(e) => patchStyle({ maxWidth: e.target.value })}
                    placeholder="1120px"
                    className="mt-1 w-full px-2 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Height</span>
                  <input
                    type="text"
                    value={effective.height || ''}
                    onChange={(e) => patchStyle({ height: e.target.value })}
                    placeholder="auto"
                    className="mt-1 w-full px-2 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Min Height</span>
                  <input
                    type="text"
                    value={effective.minHeight || ''}
                    onChange={(e) => patchStyle({ minHeight: e.target.value })}
                    placeholder="0px"
                    className="mt-1 w-full px-2 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Padding</span>
                  <input
                    type="text"
                    value={effective.padding || ''}
                    onChange={(e) => patchStyle({ padding: e.target.value })}
                    placeholder="24px"
                    className="mt-1 w-full px-2 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Margin</span>
                  <input
                    type="text"
                    value={effective.margin || ''}
                    onChange={(e) => patchStyle({ margin: e.target.value })}
                    placeholder="0px"
                    className="mt-1 w-full px-2 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>
              </div>
            </section>

            {/* Typography Studio */}
            <section className="pt-4 border-t border-[#F0EBF8] space-y-2.5">
              <div className="text-[11px] font-bold text-[#5D556E]">Typography Studio</div>
              <label className="block">
                <span className="text-[11px] text-[#7C738F]">Font Family</span>
                <select
                  value={effective.fontFamily || ''}
                  onChange={(e) => patchStyle({ fontFamily: e.target.value })}
                  className="mt-1 w-full px-2 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                >
                  <option value="">Inherit Theme</option>
                  <option value="var(--sf-font-heading)">Theme Heading Font</option>
                  <option value="var(--sf-font-body)">Theme Body Font</option>
                  <option value='"Plus Jakarta Sans", system-ui, sans-serif'>Plus Jakarta Sans</option>
                  <option value='"DM Sans", system-ui, sans-serif'>DM Sans</option>
                  <option value='"Playfair Display", Georgia, serif'>Playfair Display</option>
                  <option value='"JetBrains Mono", monospace'>JetBrains Mono</option>
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Size</span>
                  <input
                    type="text"
                    value={effective.fontSize || ''}
                    onChange={(e) => patchStyle({ fontSize: e.target.value })}
                    placeholder="16px"
                    className="mt-1 w-full px-2 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Weight</span>
                  <select
                    value={effective.fontWeight || ''}
                    onChange={(e) => patchStyle({ fontWeight: e.target.value })}
                    className="mt-1 w-full px-2 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                  >
                    <option value="">Default</option>
                    <option value="400">Regular (400)</option>
                    <option value="500">Medium (500)</option>
                    <option value="600">Semibold (600)</option>
                    <option value="700">Bold (700)</option>
                    <option value="800">Extrabold (800)</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Line Height</span>
                  <input
                    type="text"
                    value={effective.lineHeight || ''}
                    onChange={(e) => patchStyle({ lineHeight: e.target.value })}
                    placeholder="1.5"
                    className="mt-1 w-full px-2 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Letter Spacing</span>
                  <input
                    type="text"
                    value={effective.letterSpacing || ''}
                    onChange={(e) => patchStyle({ letterSpacing: e.target.value })}
                    placeholder="-0.02em"
                    className="mt-1 w-full px-2 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 p-0.5 bg-[#FAF8FE] border border-[#E6E0F0] rounded-md">
                  {(
                    [
                      ['left', <AlignLeft className="w-3.5 h-3.5" key="l" />],
                      ['center', <AlignCenter className="w-3.5 h-3.5" key="c" />],
                      ['right', <AlignRight className="w-3.5 h-3.5" key="r" />],
                      ['justify', <AlignJustify className="w-3.5 h-3.5" key="j" />],
                    ] as const
                  ).map(([align, icon]) => (
                    <button
                      key={align}
                      type="button"
                      onClick={() => patchStyle({ textAlign: align })}
                      className={`p-1.5 rounded cursor-pointer ${
                        effective.textAlign === align
                          ? 'bg-[#6D28D9] text-white'
                          : 'text-[#5D556E] hover:text-[#1F1B29]'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>

                <select
                  aria-label="Text decoration"
                  value={effective.textDecoration || 'none'}
                  onChange={(e) => patchStyle({ textDecoration: e.target.value })}
                  className="px-2 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                >
                  <option value="none">No Decoration</option>
                  <option value="underline">Underline</option>
                  <option value="line-through">Strike</option>
                </select>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#7C738F]">Text Color</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={
                      effective.color?.startsWith('#') ? effective.color : project.theme.text
                    }
                    onChange={(e) => patchStyle({ color: e.target.value })}
                    className="w-6 h-6 rounded border border-[#DDD5EA] cursor-pointer"
                  />
                  <input
                    type="text"
                    value={effective.color || ''}
                    onChange={(e) => patchStyle({ color: e.target.value })}
                    placeholder="var(--sf-text)"
                    className="w-28 px-2 py-1 font-mono text-[11px] border border-[#E6E0F0] rounded"
                  />
                </div>
              </div>
            </section>

            {/* Background, Gradients & Borders */}
            <section className="pt-4 border-t border-[#F0EBF8] space-y-2.5">
              <div className="text-[11px] font-bold text-[#5D556E]">Background & Borders</div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#7C738F]">Background</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={
                      effective.backgroundColor?.startsWith('#')
                        ? effective.backgroundColor
                        : '#ffffff'
                    }
                    onChange={(e) => patchStyle({ backgroundColor: e.target.value })}
                    className="w-6 h-6 rounded border border-[#DDD5EA] cursor-pointer"
                  />
                  <input
                    type="text"
                    value={effective.backgroundColor || ''}
                    onChange={(e) => patchStyle({ backgroundColor: e.target.value })}
                    placeholder="transparent"
                    className="w-28 px-2 py-1 font-mono text-[11px] border border-[#E6E0F0] rounded"
                  />
                </div>
              </div>

              <label className="block">
                <span className="text-[11px] text-[#7C738F]">Gradient Fill</span>
                <select
                  value={effective.backgroundImage || ''}
                  onChange={(e) => patchStyle({ backgroundImage: e.target.value })}
                  className="mt-1 w-full px-2 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                >
                  {GRADIENT_PRESETS.map((g) => (
                    <option key={g.label} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Corner Radius</span>
                  <input
                    type="text"
                    value={effective.borderRadius || ''}
                    onChange={(e) => patchStyle({ borderRadius: e.target.value })}
                    placeholder="12px"
                    className="mt-1 w-full px-2 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Border Width</span>
                  <input
                    type="text"
                    value={effective.borderWidth || ''}
                    onChange={(e) =>
                      patchStyle({
                        borderWidth: e.target.value,
                        borderStyle: effective.borderStyle || 'solid',
                      })
                    }
                    placeholder="1px"
                    className="mt-1 w-full px-2 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#7C738F]">Border Color</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={
                      effective.borderColor?.startsWith('#')
                        ? effective.borderColor
                        : project.theme.border
                    }
                    onChange={(e) => patchStyle({ borderColor: e.target.value })}
                    className="w-6 h-6 rounded border border-[#DDD5EA] cursor-pointer"
                  />
                  <input
                    type="text"
                    value={effective.borderColor || ''}
                    onChange={(e) => patchStyle({ borderColor: e.target.value })}
                    placeholder="var(--sf-border)"
                    className="w-28 px-2 py-1 font-mono text-[11px] border border-[#E6E0F0] rounded"
                  />
                </div>
              </div>

              <label className="block">
                <span className="text-[11px] text-[#7C738F]">Shadow</span>
                <select
                  value={effective.boxShadow || ''}
                  onChange={(e) => patchStyle({ boxShadow: e.target.value })}
                  className="mt-1 w-full px-2 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                >
                  <option value="">None</option>
                  <option value="0 2px 8px rgba(31, 27, 41, 0.06)">Subtle Hairline</option>
                  <option value="0 10px 28px rgba(31, 27, 41, 0.10)">Elevated Surface</option>
                  <option value="0 18px 40px rgba(109, 40, 217, 0.14)">Violet Soft Glow</option>
                </select>
              </label>
            </section>
          </>
        )}

        {/* CONTENT TAB */}
        {tab === 'content' && (
          <div className="space-y-4">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#5D556E]">Layer Name</span>
              <input
                type="text"
                value={selectedElement.name}
                onChange={(e) =>
                  onUpdateElement(selectedElement.id, (el) => ({ ...el, name: e.target.value }))
                }
                className="mt-1 w-full px-2.5 py-1.5 border border-[#E6E0F0] rounded-md"
              />
            </label>

            {/* Heading tag selector */}
            {selectedElement.type === 'heading' && (
              <label className="block">
                <span className="text-[11px] font-semibold text-[#5D556E]">Heading Level</span>
                <select
                  value={selectedElement.tag}
                  onChange={(e) =>
                    onUpdateElement(selectedElement.id, (el) => ({ ...el, tag: e.target.value }))
                  }
                  className="mt-1 w-full px-2.5 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                >
                  <option value="h1">H1 — Page Title</option>
                  <option value="h2">H2 — Section Heading</option>
                  <option value="h3">H3 — Card Heading</option>
                  <option value="h4">H4 — Small Heading</option>
                </select>
              </label>
            )}

            {/* Text content */}
            {['heading', 'paragraph', 'button', 'link', 'navbar'].includes(
              selectedElement.type
            ) && (
              <label className="block">
                <span className="text-[11px] font-semibold text-[#5D556E]">
                  {selectedElement.type === 'navbar' ? 'Brand Wordmark' : 'Text Content'}
                </span>
                <textarea
                  rows={selectedElement.type === 'paragraph' ? 4 : 2}
                  value={selectedElement.content || ''}
                  onChange={(e) =>
                    onUpdateElement(selectedElement.id, (el) => ({
                      ...el,
                      content: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-2.5 py-1.5 border border-[#E6E0F0] rounded-md resize-y"
                />
              </label>
            )}

            {/* Link / Button destination */}
            {(selectedElement.type === 'button' || selectedElement.type === 'link') && (
              <div className="space-y-2 pt-2 border-t border-[#F0EBF8]">
                <label className="block">
                  <span className="text-[11px] font-semibold text-[#5D556E]">Link Target URL</span>
                  <input
                    type="text"
                    value={selectedElement.attributes.href || ''}
                    onChange={(e) =>
                      onUpdateElement(selectedElement.id, (el) => ({
                        ...el,
                        attributes: { ...el.attributes, href: e.target.value },
                      }))
                    }
                    placeholder="#contact or https://..."
                    className="mt-1 w-full px-2.5 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Or Link to Site Page</span>
                  <select
                    value={
                      selectedElement.attributes.href?.startsWith('#page:')
                        ? selectedElement.attributes.href
                        : ''
                    }
                    onChange={(e) => {
                      if (!e.target.value) return;
                      onUpdateElement(selectedElement.id, (el) => ({
                        ...el,
                        attributes: { ...el.attributes, href: e.target.value },
                      }));
                    }}
                    className="mt-1 w-full px-2 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                  >
                    <option value="">Choose a page...</option>
                    {project.pages.map((p) => (
                      <option key={p.id} value={`#page:${p.slug}`}>
                        {p.name} ({p.slug})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}

            {/* Image Properties */}
            {selectedElement.type === 'image' && (
              <div className="space-y-3 pt-2 border-t border-[#F0EBF8]">
                <label className="block">
                  <span className="text-[11px] font-semibold text-[#5D556E]">Image Source</span>
                  <input
                    type="text"
                    value={selectedElement.attributes.src || ''}
                    onChange={(e) =>
                      onUpdateElement(selectedElement.id, (el) => ({
                        ...el,
                        attributes: { ...el.attributes, src: e.target.value },
                      }))
                    }
                    className="mt-1 w-full px-2 py-1.5 font-mono text-[11px] border border-[#E6E0F0] rounded-md"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-semibold text-[#5D556E]">Alt Description</span>
                  <input
                    type="text"
                    value={selectedElement.attributes.alt || ''}
                    onChange={(e) =>
                      onUpdateElement(selectedElement.id, (el) => ({
                        ...el,
                        attributes: { ...el.attributes, alt: e.target.value },
                      }))
                    }
                    className="mt-1 w-full px-2 py-1.5 border border-[#E6E0F0] rounded-md"
                  />
                </label>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-[#7C738F]">Quick Pick Image</span>
                  <button
                    type="button"
                    onClick={onOpenAssetsTab}
                    className="text-[11px] font-semibold text-[#6D28D9] hover:underline cursor-pointer"
                  >
                    Open Asset Library →
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {Object.values(GENERATED_IMAGES).map((src) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() =>
                        onUpdateElement(selectedElement.id, (el) => ({
                          ...el,
                          attributes: { ...el.attributes, src },
                        }))
                      }
                      className="h-12 rounded border border-[#E6E0F0] hover:border-[#6D28D9] overflow-hidden cursor-pointer"
                    >
                      <img src={src} alt="Option" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* NAVIGATION BUILDER (Module 12) */}
            {selectedElement.type === 'navbar' && (
              <div className="space-y-3 pt-3 border-t border-[#F0EBF8]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#1F1B29]">Navigation Builder</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateNavItems([
                        ...(selectedElement.navItems || []),
                        { id: createId('ni'), label: 'New Link', href: '#' },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#F3EEFE] text-[#5B21B6] font-semibold cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    Add Item
                  </button>
                </div>

                <div className="space-y-2.5">
                  {(selectedElement.navItems || []).map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-lg border border-[#E6E0F0] bg-[#FAF8FE] space-y-2"
                    >
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={item.label}
                          onChange={(e) => {
                            const next = [...(selectedElement.navItems || [])];
                            next[idx] = { ...item, label: e.target.value };
                            updateNavItems(next);
                          }}
                          placeholder="Label"
                          className="flex-1 px-2 py-1 text-xs bg-white border border-[#E6E0F0] rounded"
                        />
                        <button
                          type="button"
                          title="Remove menu item"
                          onClick={() => {
                            const next = (selectedElement.navItems || []).filter(
                              (n) => n.id !== item.id
                            );
                            updateNavItems(next);
                          }}
                          className="p-1 text-[#BE185D] hover:bg-[#FDF2F8] rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={item.href}
                          onChange={(e) => {
                            const next = [...(selectedElement.navItems || [])];
                            next[idx] = { ...item, href: e.target.value };
                            updateNavItems(next);
                          }}
                          placeholder="#page:index or #section"
                          className="flex-1 px-2 py-1 text-[11px] font-mono bg-white border border-[#E6E0F0] rounded"
                        />
                        <select
                          aria-label="Pick internal page"
                          value=""
                          onChange={(e) => {
                            if (!e.target.value) return;
                            const next = [...(selectedElement.navItems || [])];
                            next[idx] = { ...item, href: e.target.value };
                            updateNavItems(next);
                          }}
                          className="w-20 px-1 py-1 text-[11px] bg-white border border-[#E6E0F0] rounded"
                        >
                          <option value="">Page</option>
                          {project.pages.map((p) => (
                            <option key={p.id} value={`#page:${p.slug}`}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Dropdown Sub-Items */}
                      <div className="pl-2 border-l border-[#DDD5EA] space-y-1.5">
                        {(item.children || []).map((sub, sIdx) => (
                          <div key={sub.id} className="flex items-center gap-1">
                            <input
                              type="text"
                              value={sub.label}
                              onChange={(e) => {
                                const next = [...(selectedElement.navItems || [])];
                                const subs = [...(item.children || [])];
                                subs[sIdx] = { ...sub, label: e.target.value };
                                next[idx] = { ...item, children: subs };
                                updateNavItems(next);
                              }}
                              className="w-24 px-1.5 py-0.5 text-[11px] bg-white border border-[#E6E0F0] rounded"
                            />
                            <input
                              type="text"
                              value={sub.href}
                              onChange={(e) => {
                                const next = [...(selectedElement.navItems || [])];
                                const subs = [...(item.children || [])];
                                subs[sIdx] = { ...sub, href: e.target.value };
                                next[idx] = { ...item, children: subs };
                                updateNavItems(next);
                              }}
                              className="flex-1 px-1.5 py-0.5 text-[11px] font-mono bg-white border border-[#E6E0F0] rounded"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = [...(selectedElement.navItems || [])];
                                const subs = (item.children || []).filter((s) => s.id !== sub.id);
                                next[idx] = { ...item, children: subs };
                                updateNavItems(next);
                              }}
                              className="p-0.5 text-[#BE185D] cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...(selectedElement.navItems || [])];
                            const subs = [
                              ...(item.children || []),
                              { id: createId('sub'), label: 'Sub Link', href: '#' },
                            ];
                            next[idx] = { ...item, children: subs };
                            updateNavItems(next);
                          }}
                          className="text-[11px] text-[#6D28D9] hover:underline cursor-pointer"
                        >
                          + Add Dropdown Sub-item
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Navbar CTA Button */}
                <div className="pt-2 border-t border-[#F0EBF8] space-y-2">
                  <span className="text-[11px] font-semibold text-[#5D556E]">Header CTA Button</span>
                  <input
                    type="text"
                    value={String(selectedElement.settings?.ctaLabel || '')}
                    onChange={(e) =>
                      onUpdateElement(selectedElement.id, (el) => ({
                        ...el,
                        settings: { ...(el.settings || {}), ctaLabel: e.target.value },
                      }))
                    }
                    placeholder="Button label (leave empty to hide)"
                    className="w-full px-2 py-1.5 border border-[#E6E0F0] rounded-md"
                  />
                  <input
                    type="text"
                    value={String(selectedElement.settings?.ctaHref || '')}
                    onChange={(e) =>
                      onUpdateElement(selectedElement.id, (el) => ({
                        ...el,
                        settings: { ...(el.settings || {}), ctaHref: e.target.value },
                      }))
                    }
                    placeholder="CTA link (#contact or #page:about)"
                    className="w-full px-2 py-1.5 font-mono text-[11px] border border-[#E6E0F0] rounded-md"
                  />
                </div>
              </div>
            )}

            {/* FORM BUILDER — Container Form (Module 13) */}
            {selectedElement.type === 'form' && (
              <div className="space-y-3 pt-3 border-t border-[#F0EBF8]">
                <div className="text-[11px] font-bold text-[#1F1B29]">Form Builder — Add Field</div>
                <p className="text-[11px] text-[#5D556E]">
                  Forms include client-side validation. Connect your own server endpoint after
                  export to deliver emails.
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['text', 'Text Input'],
                      ['email', 'Email Input'],
                      ['number', 'Number'],
                      ['select', 'Select Menu'],
                      ['checkbox', 'Checkbox'],
                      ['radio', 'Radio Group'],
                      ['textarea', 'Text Area'],
                      ['submit', 'Submit Button'],
                    ] as const
                  ).map(([ft, label]) => (
                    <button
                      key={ft}
                      type="button"
                      onClick={() => addFieldToForm(ft)}
                      className="px-2 py-1.5 text-left text-[11px] font-medium bg-[#FAF8FE] hover:bg-[#EDE5FC] text-[#4C1D95] border border-[#E6E0F0] rounded-md cursor-pointer"
                    >
                      + {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* FORM BUILDER — Individual Form Field */}
            {selectedElement.type === 'form-field' && selectedElement.formField && (
              <div className="space-y-2.5 pt-3 border-t border-[#F0EBF8]">
                <div className="text-[11px] font-bold text-[#1F1B29]">Form Field Settings</div>
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Field Type</span>
                  <select
                    value={selectedElement.formField.fieldType}
                    onChange={(e) =>
                      updateFormField({
                        fieldType: e.target.value as FormFieldConfig['fieldType'],
                      })
                    }
                    className="mt-1 w-full px-2 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                  >
                    <option value="text">Text</option>
                    <option value="email">Email</option>
                    <option value="number">Number</option>
                    <option value="select">Select</option>
                    <option value="checkbox">Checkbox</option>
                    <option value="radio">Radio Group</option>
                    <option value="textarea">Text Area</option>
                    <option value="submit">Submit Button</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Label</span>
                  <input
                    type="text"
                    value={selectedElement.formField.label}
                    onChange={(e) => updateFormField({ label: e.target.value })}
                    className="mt-1 w-full px-2 py-1.5 border border-[#E6E0F0] rounded-md"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Field Name</span>
                  <input
                    type="text"
                    value={selectedElement.formField.name}
                    onChange={(e) => updateFormField({ name: e.target.value })}
                    className="mt-1 w-full px-2 py-1.5 font-mono border border-[#E6E0F0] rounded-md"
                  />
                </label>

                {selectedElement.formField.fieldType !== 'submit' &&
                  selectedElement.formField.fieldType !== 'checkbox' &&
                  selectedElement.formField.fieldType !== 'radio' &&
                  selectedElement.formField.fieldType !== 'select' && (
                    <label className="block">
                      <span className="text-[11px] text-[#7C738F]">Placeholder</span>
                      <input
                        type="text"
                        value={selectedElement.formField.placeholder || ''}
                        onChange={(e) => updateFormField({ placeholder: e.target.value })}
                        className="mt-1 w-full px-2 py-1.5 border border-[#E6E0F0] rounded-md"
                      />
                    </label>
                  )}

                {(selectedElement.formField.fieldType === 'select' ||
                  selectedElement.formField.fieldType === 'radio') && (
                  <label className="block">
                    <span className="text-[11px] text-[#7C738F]">Options (one per line)</span>
                    <textarea
                      rows={3}
                      value={(selectedElement.formField.options || []).join('\n')}
                      onChange={(e) =>
                        updateFormField({
                          options: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="mt-1 w-full px-2 py-1.5 border border-[#E6E0F0] rounded-md"
                    />
                  </label>
                )}

                {selectedElement.formField.fieldType !== 'submit' && (
                  <label className="flex items-center gap-2 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!selectedElement.formField.required}
                      onChange={(e) => updateFormField({ required: e.target.checked })}
                      className="accent-[#6D28D9]"
                    />
                    <span>Required field validation</span>
                  </label>
                )}
              </div>
            )}
          </div>
        )}

        {/* ANIMATE & INTERACTION STUDIO TAB (Module 14) */}
        {tab === 'animate' && (
          <div className="space-y-4">
            <div className="text-[11px] font-bold text-[#5D556E]">Hover & Scroll Effects</div>

            <label className="block">
              <span className="text-[11px] text-[#7C738F]">Hover Effect</span>
              <select
                value={selectedElement.interaction?.hoverEffect || 'none'}
                onChange={(e) =>
                  updateInteraction({
                    hoverEffect: e.target.value as ElementInteraction['hoverEffect'],
                  })
                }
                className="mt-1 w-full px-2.5 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
              >
                <option value="none">None</option>
                <option value="lift">Subtle Lift (-4px)</option>
                <option value="scale">Gentle Scale (1.03x)</option>
                <option value="glow">Soft Violet Glow</option>
                <option value="tint">Surface Tint</option>
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] text-[#7C738F]">Scroll Entrance Effect</span>
              <select
                value={selectedElement.interaction?.scrollEffect || 'none'}
                onChange={(e) =>
                  updateInteraction({
                    scrollEffect: e.target.value as ElementInteraction['scrollEffect'],
                  })
                }
                className="mt-1 w-full px-2.5 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
              >
                <option value="none">None (Immediate)</option>
                <option value="fade-up">Fade Up on Scroll</option>
                <option value="fade-in">Fade In on Scroll</option>
                <option value="slide-left">Slide Left on Scroll</option>
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] text-[#7C738F]">
                Transition Duration ({selectedElement.interaction?.transitionMs || 180}ms)
              </span>
              <input
                type="range"
                min={80}
                max={600}
                step={20}
                value={selectedElement.interaction?.transitionMs || 180}
                onChange={(e) => updateInteraction({ transitionMs: Number(e.target.value) })}
                className="mt-1 w-full accent-[#6D28D9]"
              />
            </label>

            <div className="pt-3 border-t border-[#F0EBF8] space-y-2.5">
              <div className="text-[11px] font-bold text-[#5D556E]">Click Interaction</div>
              <label className="block">
                <span className="text-[11px] text-[#7C738F]">On Click Action</span>
                <select
                  value={selectedElement.interaction?.clickAction || 'none'}
                  onChange={(e) =>
                    updateInteraction({
                      clickAction: e.target.value as ElementInteraction['clickAction'],
                    })
                  }
                  className="mt-1 w-full px-2.5 py-1.5 bg-white border border-[#E6E0F0] rounded-md"
                >
                  <option value="none">Default Link / None</option>
                  <option value="scroll-top">Scroll Smoothly to Top</option>
                  <option value="toggle-message">Toggle Inline Message</option>
                </select>
              </label>

              {selectedElement.interaction?.clickAction === 'toggle-message' && (
                <label className="block">
                  <span className="text-[11px] text-[#7C738F]">Inline Message Text</span>
                  <input
                    type="text"
                    value={selectedElement.interaction?.clickTarget || ''}
                    onChange={(e) => updateInteraction({ clickTarget: e.target.value })}
                    placeholder="Thanks for clicking!"
                    className="mt-1 w-full px-2.5 py-1.5 border border-[#E6E0F0] rounded-md"
                  />
                </label>
              )}
            </div>

            <div className="pt-3 border-t border-[#F0EBF8] space-y-2">
              <div className="text-[11px] font-bold text-[#5D556E]">Visibility</div>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Hide element on page</span>
                <input
                  type="checkbox"
                  checked={!!selectedElement.hidden}
                  onChange={(e) =>
                    onUpdateElement(selectedElement.id, (el) => ({
                      ...el,
                      hidden: e.target.checked,
                    }))
                  }
                  className="accent-[#6D28D9]"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
