import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  Box,
  Copy,
  EyeOff,
  Laptop,
  Lock,
  Monitor,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import { getElementAriaLabel, getNextTreeNavigationId } from '../engine/canvasA11y.ts';
import { computeResizedDimensions, type ResizeAxis } from '../engine/canvasGeometry.ts';
import { formatSpacingOverlay, generateRulerTicks } from '../engine/canvasRulers.ts';
import { canInlineEditElement, sanitizeInlineText } from '../engine/inlineEdit.ts';
import {
  buildCanvasStageTransform,
  clampPanOffset,
  clampZoomPercent,
  stepZoomPercent,
  ZOOM_PRESETS,
  type PanOffset,
} from '../engine/canvasViewport.ts';
import {
  formatDropIndicatorLabel,
  resolveCanvasDropHint,
  resolveParentSelection,
  type CanvasDropHint,
} from '../engine/canvasInteraction.ts';
import { hasBreakpointOverrides } from '../engine/responsiveBreakpoints.ts';
import { sanitizeUrl } from '../engine/codeGenerator.ts';
import {
  DropPosition,
  findElementById,
  resolveEffectiveStyle,
} from '../engine/treeOps.ts';
import {
  Breakpoint,
  ElementStyle,
  SiteElement,
  SitePage,
  SiteProject,
} from '../types/siteforge.ts';

interface VisualCanvasProps {
  project: SiteProject;
  page: SitePage;
  breakpoint: Breakpoint;
  onChangeBreakpoint: (bp: Breakpoint) => void;
  selectedId: string | null;
  showOutlines: boolean;
  onToggleOutlines: () => void;
  onSelectElement: (id: string | null) => void;
  onUpdateElementContent: (id: string, content: string) => void;
  onResizeElement: (id: string, patch: Partial<ElementStyle>) => void;
  onDropNewComponent: (componentId: string, targetId: string | null, pos: DropPosition) => void;
  onDropCustomComponent: (customId: string, targetId: string | null, pos: DropPosition) => void;
  onMoveExistingElement: (sourceId: string, targetId: string, pos: DropPosition) => void;
  onDuplicateElement: (id: string) => void;
  onDeleteElement: (id: string) => void;
  onReorderElement: (id: string, dir: 'up' | 'down') => void;
  onWrapElement: (id: string) => void;
  onToggleHidden: (id: string) => void;
  onToggleLocked: (id: string) => void;
  onSaveAsComponent: (id: string) => void;
}

interface ContextMenuState {
  x: number;
  y: number;
  elementId: string;
}

const RESIZABLE_TYPES = new Set(['image', 'container', 'card', 'form', 'button']);

export const VisualCanvas: React.FC<VisualCanvasProps> = ({
  project,
  page,
  breakpoint,
  onChangeBreakpoint,
  selectedId,
  showOutlines,
  onToggleOutlines,
  onSelectElement,
  onUpdateElementContent,
  onResizeElement,
  onDropNewComponent,
  onDropCustomComponent,
  onMoveExistingElement,
  onDuplicateElement,
  onDeleteElement,
  onReorderElement,
  onWrapElement,
  onToggleHidden,
  onToggleLocked,
  onSaveAsComponent,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dropHint, setDropHint] = useState<CanvasDropHint | null>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [zoom, setZoom] = useState<number>(100);
  const [panOffset, setPanOffset] = useState<PanOffset>({ x: 0, y: 0 });
  const dragSourceIdRef = useRef<string | null>(null);

  const canvasWidthPx = useMemo(() => {
    if (breakpoint === 'desktop') return '100%';
    return `${project.breakpoints[breakpoint]}px`;
  }, [breakpoint, project.breakpoints]);

  const rulerTicks = useMemo(
    () => (showOutlines ? generateRulerTicks(project.breakpoints[breakpoint], 40, 5) : []),
    [showOutlines, project.breakpoints, breakpoint]
  );

  const themeVars = useMemo(
    () =>
      ({
        '--sf-primary': project.theme.primary,
        '--sf-secondary': project.theme.secondary,
        '--sf-accent': project.theme.accent,
        '--sf-bg': project.theme.background,
        '--sf-surface': project.theme.surface,
        '--sf-text': project.theme.text,
        '--sf-muted': project.theme.mutedText,
        '--sf-border': project.theme.border,
        '--sf-font-heading': project.theme.headingFont,
        '--sf-font-body': project.theme.bodyFont,
        '--sf-radius': project.theme.borderRadius,
      }) as React.CSSProperties,
    [project.theme]
  );

  function computeDropHint(
    e: React.DragEvent,
    el: SiteElement
  ): CanvasDropHint | null {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const relY = (e.clientY - rect.top) / Math.max(rect.height, 1);
    return resolveCanvasDropHint(page.elements, dragSourceIdRef.current, el, relY);
  }

  function handleElementDrop(e: React.DragEvent, targetEl: SiteElement) {
    e.preventDefault();
    e.stopPropagation();
    const hint = computeDropHint(e, targetEl);
    setDropHint(null);
    if (!hint) {
      dragSourceIdRef.current = null;
      return;
    }
    const pos = hint.position;

    const compId = e.dataTransfer.getData('application/x-siteforge-component');
    if (compId) {
      onDropNewComponent(compId, targetEl.id, pos);
      return;
    }

    const customId = e.dataTransfer.getData('application/x-siteforge-custom');
    if (customId) {
      onDropCustomComponent(customId, targetEl.id, pos);
      return;
    }

    const existingId =
      e.dataTransfer.getData('application/x-siteforge-element') || dragSourceIdRef.current;
    if (existingId && existingId !== targetEl.id) {
      onMoveExistingElement(existingId, targetEl.id, pos);
    }
    dragSourceIdRef.current = null;
  }

  function startResize(
    e: React.MouseEvent,
    el: SiteElement,
    axis: ResizeAxis
  ) {
    e.preventDefault();
    e.stopPropagation();
    if (el.locked) return;
    const host = (e.currentTarget as HTMLElement).parentElement;
    if (!host) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const startRect = host.getBoundingClientRect();

    function onMove(ev: MouseEvent) {
      const { stylePatch } = computeResizedDimensions(
        startRect.width,
        startRect.height,
        ev.clientX - startX,
        ev.clientY - startY,
        {
          axis,
          preserveAspect: ev.shiftKey,
          snapGrid: showOutlines,
        }
      );
      onResizeElement(el.id, stylePatch);
    }

    function onUp() {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    }

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  function renderCanvasElement(el: SiteElement): React.ReactNode {
    if (el.hidden) return null;

    const effectiveStyle = resolveEffectiveStyle(el, breakpoint);
    const spacingBadge = showOutlines ? formatSpacingOverlay(effectiveStyle) : null;
    const isSelected = selectedId === el.id;
    const isEditing = editingId === el.id;
    const isDropTarget = dropHint?.targetId === el.id;

    // Ensure tablet/mobile grid auto-stacks columns when responsive override isn't explicitly set
    const computedCss: React.CSSProperties = {
      ...(effectiveStyle as unknown as React.CSSProperties),
      position: 'relative',
    };
    if (
      el.type === 'columns' &&
      (breakpoint === 'tablet' || breakpoint === 'mobile') &&
      !el.responsiveStyles?.[breakpoint]?.gridTemplateColumns
    ) {
      computedCss.gridTemplateColumns = '1fr';
    }

    const dropClass = isDropTarget
      ? dropHint.position === 'before'
        ? 'sf-drop-before'
        : dropHint.position === 'after'
        ? 'sf-drop-after'
        : 'sf-drop-inside'
      : '';

    const wrapperClasses = [
      'sf-el-hover transition-shadow',
      showOutlines ? 'sf-el-outline' : '',
      isSelected ? 'sf-el-selected' : '',
      dropClass,
    ]
      .filter(Boolean)
      .join(' ');

    const commonProps = {
      'data-sf-element-id': el.id,
      'aria-label': getElementAriaLabel(el),
      'aria-selected': isSelected,
      tabIndex: isEditing ? undefined : 0,
      draggable: !el.locked && !isEditing,
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation();
        setContextMenu(null);
        onSelectElement(el.id);
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        if (isEditing) return;
        if (e.key === 'Escape') {
          e.stopPropagation();
          onSelectElement(resolveParentSelection(page.elements, el.id));
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          onSelectElement(getNextTreeNavigationId(page.elements, el.id, 'next'));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          onSelectElement(getNextTreeNavigationId(page.elements, el.id, 'prev'));
        } else if (e.key === 'Home') {
          e.preventDefault();
          e.stopPropagation();
          onSelectElement(getNextTreeNavigationId(page.elements, el.id, 'first'));
        } else if (e.key === 'End') {
          e.preventDefault();
          e.stopPropagation();
          onSelectElement(getNextTreeNavigationId(page.elements, el.id, 'last'));
        }
      },
      onDoubleClick: (e: React.MouseEvent) => {
        e.stopPropagation();
        if (canInlineEditElement(el)) {
          setEditingId(el.id);
        }
      },
      onContextMenu: (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onSelectElement(el.id);
        setContextMenu({ x: e.clientX, y: e.clientY, elementId: el.id });
      },
      onDragStart: (e: React.DragEvent) => {
        e.stopPropagation();
        dragSourceIdRef.current = el.id;
        e.dataTransfer.setData('application/x-siteforge-element', el.id);
        e.dataTransfer.effectAllowed = 'move';
      },
      onDragOver: (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const nextHint = computeDropHint(e, el);
        setDropHint((prev) =>
          prev?.targetId === nextHint?.targetId && prev?.position === nextHint?.position
            ? prev
            : nextHint
        );
      },
      onDragLeave: () => {
        setDropHint((prev) => (prev?.targetId === el.id ? null : prev));
      },
      onDrop: (e: React.DragEvent) => handleElementDrop(e, el),
    };

    const toolbarOverlay = isSelected ? (
      <div
        contentEditable={false}
        onClick={(e) => e.stopPropagation()}
        className="absolute -top-7 left-0 z-30 flex items-center gap-0.5 bg-[#6D28D9] text-white rounded-t-md px-1.5 py-0.5 text-[10px] font-medium shadow-sm whitespace-nowrap select-none"
      >
        <span className="pr-1.5 font-semibold">{el.name}</span>
        {spacingBadge && (
          <span className="mr-1 px-1 rounded bg-white/15 text-[9px] font-mono">
            {spacingBadge}
          </span>
        )}
        {hasBreakpointOverrides(el, breakpoint) && (
          <span className="mr-1 px-1 rounded bg-white/20 text-[9px] uppercase">{breakpoint}</span>
        )}
        {el.locked && <Lock className="w-2.5 h-2.5 mr-1 text-[#FBCFE8]" />}
        <button
          type="button"
          title="Move up"
          onClick={() => onReorderElement(el.id, 'up')}
          className="p-0.5 hover:bg-white/20 rounded cursor-pointer"
        >
          <ArrowUp className="w-3 h-3" />
        </button>
        <button
          type="button"
          title="Move down"
          onClick={() => onReorderElement(el.id, 'down')}
          className="p-0.5 hover:bg-white/20 rounded cursor-pointer"
        >
          <ArrowDown className="w-3 h-3" />
        </button>
        <button
          type="button"
          title="Duplicate"
          onClick={() => onDuplicateElement(el.id)}
          className="p-0.5 hover:bg-white/20 rounded cursor-pointer"
        >
          <Copy className="w-3 h-3" />
        </button>
        <button
          type="button"
          title="Save as reusable component"
          onClick={() => onSaveAsComponent(el.id)}
          className="p-0.5 hover:bg-white/20 rounded cursor-pointer"
        >
          <BookmarkPlus className="w-3 h-3" />
        </button>
        <button
          type="button"
          title="Delete"
          onClick={() => onDeleteElement(el.id)}
          className="p-0.5 hover:bg-[#DB2777] rounded cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    ) : null;

    const resizeHandle =
      isSelected && !el.locked && RESIZABLE_TYPES.has(el.type) ? (
        <>
          {el.type !== 'image' && (
            <div
              title="Drag right edge to resize width"
              onMouseDown={(e) => startResize(e, el, 'width')}
              className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-7 bg-[#6D28D9] border border-white rounded-full cursor-ew-resize z-30"
            />
          )}
          <div
            title="Drag bottom edge to resize height"
            onMouseDown={(e) => startResize(e, el, 'height')}
            className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-7 h-2.5 bg-[#6D28D9] border border-white rounded-full cursor-ns-resize z-30"
          />
          <div
            title="Drag corner to resize (hold Shift to lock aspect ratio)"
            onMouseDown={(e) => startResize(e, el, el.type === 'image' ? 'height' : 'both')}
            className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#DB2777] border-2 border-white rounded-tl cursor-nwse-resize z-30"
          />
        </>
      ) : null;

    // 1. Navbar
    if (el.type === 'navbar') {
      const items = el.navItems || [];
      const ctaLabel = String(el.settings?.ctaLabel || '');
      return (
        <header key={el.id} {...commonProps} style={computedCss} className={wrapperClasses}>
          {toolbarOverlay}
          <div className="max-w-[1120px] mx-auto flex items-center justify-between gap-6">
            <span
              className="font-bold text-lg tracking-tight whitespace-nowrap"
              style={{ fontFamily: 'var(--sf-font-heading)' }}
            >
              {el.content || project.name}
            </span>
            {breakpoint === 'mobile' ? (
              <span className="px-2.5 py-1 text-xs border border-[#DDD5EA] rounded-md">Menu</span>
            ) : (
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-5 text-sm font-medium opacity-85">
                  {items.map((item) => (
                    <span key={item.id} className="whitespace-nowrap">
                      {item.label}
                      {item.children && item.children.length > 0 ? ' ▾' : ''}
                    </span>
                  ))}
                </div>
                {ctaLabel && (
                  <span
                    className="px-4 py-2 text-xs font-semibold text-white whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--sf-primary)',
                      borderRadius: 'var(--sf-radius)',
                    }}
                  >
                    {ctaLabel}
                  </span>
                )}
              </div>
            )}
          </div>
        </header>
      );
    }

    // 2. Image
    if (el.type === 'image') {
      return (
        <div
          key={el.id}
          {...commonProps}
          style={{ position: 'relative', width: computedCss.width || '100%' }}
          className={wrapperClasses}
        >
          {toolbarOverlay}
          <img
            src={sanitizeUrl(el.attributes.src, '')}
            alt={el.attributes.alt || el.name}
            referrerPolicy="no-referrer"
            style={{
              width: '100%',
              height: computedCss.height || '320px',
              objectFit: (computedCss.objectFit as React.CSSProperties['objectFit']) || 'cover',
              borderRadius: computedCss.borderRadius || '12px',
              display: 'block',
            }}
          />
          {resizeHandle}
        </div>
      );
    }

    // 3. Divider
    if (el.type === 'divider') {
      return (
        <div key={el.id} {...commonProps} className={`py-2 ${wrapperClasses}`}>
          {toolbarOverlay}
          <hr style={computedCss} />
        </div>
      );
    }

    // 4. Form Field
    if (el.type === 'form-field' && el.formField) {
      const ff = el.formField;
      return (
        <div key={el.id} {...commonProps} style={computedCss} className={wrapperClasses}>
          {toolbarOverlay}
          {ff.fieldType === 'submit' ? (
            <button
              type="button"
              style={{
                backgroundColor: 'var(--sf-primary)',
                borderRadius: 'var(--sf-radius)',
              }}
              className="px-5 py-2.5 text-sm font-semibold text-white pointer-events-none"
            >
              {ff.label || 'Submit'}
            </button>
          ) : ff.fieldType === 'checkbox' ? (
            <label className="flex items-center gap-2 text-sm pointer-events-none">
              <input type="checkbox" readOnly className="accent-[#6D28D9]" />
              <span>{ff.label}</span>
            </label>
          ) : ff.fieldType === 'radio' ? (
            <div className="pointer-events-none">
              <div className="text-xs font-semibold mb-1.5">
                {ff.label}
                {ff.required ? ' *' : ''}
              </div>
              <div className="flex flex-wrap gap-3 text-sm">
                {(ff.options || ['Option A', 'Option B']).map((o) => (
                  <label key={o} className="inline-flex items-center gap-1.5">
                    <input type="radio" readOnly />
                    <span>{o}</span>
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <div className="pointer-events-none">
              <div className="text-xs font-semibold mb-1">
                {ff.label}
                {ff.required ? ' *' : ''}
              </div>
              {ff.fieldType === 'textarea' ? (
                <textarea
                  readOnly
                  rows={3}
                  placeholder={ff.placeholder}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DDD5EA] rounded-lg"
                />
              ) : ff.fieldType === 'select' ? (
                <select
                  disabled
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DDD5EA] rounded-lg"
                >
                  {(ff.options || ['Option 1']).map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input
                  readOnly
                  type={ff.fieldType}
                  placeholder={ff.placeholder}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DDD5EA] rounded-lg"
                />
              )}
            </div>
          )}
        </div>
      );
    }

    // 5. Inline Editable Leaf Elements (Heading, Paragraph, Button, Link)
    if (canInlineEditElement({ ...el, locked: false })) {
      const Tag = (
        el.type === 'heading'
          ? (el.tag as 'h1' | 'h2' | 'h3' | 'h4') || 'h2'
          : el.type === 'paragraph'
          ? 'p'
          : el.type === 'button'
          ? 'div'
          : 'span'
      ) as React.ElementType;

      return (
        <Tag
          key={el.id}
          {...commonProps}
          style={computedCss}
          className={wrapperClasses}
        >
          {toolbarOverlay}
          {isEditing ? (
            <span
              contentEditable
              suppressContentEditableWarning
              autoFocus
              onClick={(e) => e.stopPropagation()}
              onPaste={(e) => {
                e.preventDefault();
                const plain = sanitizeInlineText(e.clipboardData.getData('text/plain'), '');
                if (plain) {
                  document.execCommand('insertText', false, plain);
                }
              }}
              onBlur={(e) => {
                const nextText = sanitizeInlineText(
                  e.currentTarget.textContent || '',
                  el.content || ''
                );
                onUpdateElementContent(el.id, nextText);
                setEditingId(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.stopPropagation();
                  setEditingId(null);
                } else if (e.key === 'Enter' && el.type !== 'paragraph') {
                  e.preventDefault();
                  const nextText = sanitizeInlineText(
                    e.currentTarget.textContent || '',
                    el.content || ''
                  );
                  onUpdateElementContent(el.id, nextText);
                  setEditingId(null);
                }
              }}
              className="outline-none ring-2 ring-[#DB2777] rounded px-0.5 inline-block min-w-[24px]"
            >
              {el.content || ''}
            </span>
          ) : (
            el.content || 'Double-click to edit'
          )}
          {resizeHandle}
        </Tag>
      );
    }

    // 6. Container / Section / Card / Columns / Form / Footer
    return (
      <div key={el.id} {...commonProps} style={computedCss} className={wrapperClasses}>
        {toolbarOverlay}
        {el.children.length === 0 ? (
          <div className="py-6 px-4 text-center text-xs text-[#7C738F] border border-dashed border-[#D5CCE6] rounded-lg">
            Drop components inside {el.name}
          </div>
        ) : (
          el.children.map((child) => renderCanvasElement(child))
        )}
        {resizeHandle}
      </div>
    );
  }

  return (
    <div
      className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative sf-canvas-backdrop"
      onClick={() => {
        onSelectElement(null);
        setContextMenu(null);
      }}
    >
      {/* Scrollable Canvas Stage */}
      <div className="flex-1 overflow-auto p-6 pb-20 flex justify-center items-start">
        <div
          style={{
            width: canvasWidthPx,
            maxWidth: '100%',
            transform: buildCanvasStageTransform(zoom, panOffset),
            transformOrigin: 'top center',
            ...themeVars,
            backgroundColor: project.theme.background,
            color: project.theme.text,
            fontFamily: project.theme.bodyFont,
          }}
          onDragOver={(e) => {
            e.preventDefault();
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDropHint(null);
            const compId = e.dataTransfer.getData('application/x-siteforge-component');
            if (compId) {
              onDropNewComponent(compId, null, 'after');
              return;
            }
            const customId = e.dataTransfer.getData('application/x-siteforge-custom');
            if (customId) {
              onDropCustomComponent(customId, null, 'after');
            }
          }}
          className="min-h-[780px] rounded-xl border border-[#DDD5EA] shadow-sm transition-all duration-200 overflow-visible relative"
        >
          {showOutlines && rulerTicks.length > 0 && (
            <div
              aria-hidden="true"
              className="sf-canvas-ruler relative h-5 border-b border-[#E6E0F0] bg-[#FAF8FD] overflow-hidden select-none rounded-t-xl"
            >
              {rulerTicks.map((tick) => (
                <span
                  key={tick.offsetPx}
                  style={{ left: `${tick.offsetPx}px` }}
                  className={`absolute bottom-0 border-l ${
                    tick.major ? 'h-3 border-[#B9A8D9]' : 'h-1.5 border-[#DDD5EA]'
                  }`}
                >
                  {tick.label && (
                    <span className="absolute -top-2.5 left-1 text-[9px] font-mono text-[#7C738F]">
                      {tick.label}
                    </span>
                  )}
                </span>
              ))}
            </div>
          )}
          {dropHint && (
            <div className="pointer-events-none sticky top-2 z-40 flex justify-center">
              <span className="px-2.5 py-1 rounded-full bg-[#BE185D] text-white text-[11px] font-semibold shadow-sm">
                {formatDropIndicatorLabel(
                  dropHint.position,
                  findElementById(page.elements, dropHint.targetId)?.name || 'Element'
                )}
              </span>
            </div>
          )}
          {page.customHtmlOverride && (
            <div className="bg-[#FDF2F8] border-b border-[#FBCFE8] px-4 py-2 text-xs text-[#9D174D] flex items-center justify-between">
              <span>
                Custom HTML override is active for this page. Visual edits update the JSON tree,
                while Code mode controls final HTML until synced.
              </span>
            </div>
          )}

          {page.elements.length === 0 ? (
            <div className="h-[520px] flex flex-col items-center justify-center p-8 text-center">
              <Box className="w-10 h-10 text-[#9B8BB8] mb-3" />
              <h3 className="text-base font-bold text-[#1F1B29]">Blank Page Canvas</h3>
              <p className="text-sm text-[#5D556E] mt-1 max-w-sm">
                Drag a Hero Section, Navigation Bar, or Grid from the left library onto this canvas.
              </p>
            </div>
          ) : (
            page.elements.map((el) => renderCanvasElement(el))
          )}
        </div>
      </div>

      {/* Floating Bottom Responsive Viewport Control Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 bg-white/95 backdrop-blur-sm border border-[#DDD5EA] rounded-xl px-2.5 py-1.5 shadow-md flex items-center gap-3"
      >
        <div className="flex items-center gap-1">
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
              title={`${vp.label} (${project.breakpoints[vp.id]}px)`}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                breakpoint === vp.id
                  ? 'bg-[#6D28D9] text-white'
                  : 'text-[#5D556E] hover:bg-[#F3EEFE] hover:text-[#1F1B29]'
              }`}
            >
              {vp.icon}
              <span className="hidden sm:inline">{vp.label}</span>
            </button>
          ))}
        </div>

        <span className="h-4 w-px bg-[#E6E0F0]" />

        <span className="text-[11px] font-mono tabular-nums text-[#5D556E]">
          {project.breakpoints[breakpoint]}px
        </span>

        <span className="h-4 w-px bg-[#E6E0F0]" />

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => stepZoomPercent(z, 'out'))}
            className="px-1.5 py-0.5 rounded text-xs font-semibold text-[#5D556E] hover:bg-[#F3EEFE] cursor-pointer"
          >
            -
          </button>
          <select
            aria-label="Canvas zoom"
            value={zoom}
            onChange={(e) => setZoom(clampZoomPercent(Number(e.target.value)))}
            className="text-xs font-mono tabular-nums text-[#1F1B29] bg-transparent focus:outline-none cursor-pointer"
          >
            {ZOOM_PRESETS.map((preset) => (
              <option key={preset} value={preset}>
                {preset}%
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => stepZoomPercent(z, 'in'))}
            className="px-1.5 py-0.5 rounded text-xs font-semibold text-[#5D556E] hover:bg-[#F3EEFE] cursor-pointer"
          >
            +
          </button>
          {(zoom !== 100 || panOffset.x !== 0 || panOffset.y !== 0) && (
            <button
              type="button"
              onClick={() => {
                setZoom(100);
                setPanOffset(clampPanOffset({ x: 0, y: 0 }));
              }}
              className="px-1.5 py-0.5 rounded text-[11px] font-medium text-[#6D28D9] hover:bg-[#F3EEFE] cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        <span className="h-4 w-px bg-[#E6E0F0]" />

        <button
          type="button"
          onClick={onToggleOutlines}
          className={`px-2 py-1 rounded text-xs font-medium cursor-pointer whitespace-nowrap ${
            showOutlines
              ? 'bg-[#F3EEFE] text-[#5B21B6]'
              : 'text-[#5D556E] hover:text-[#1F1B29]'
          }`}
        >
          Guides
        </button>
      </div>

      {/* Right-Click Context Menu */}
      {contextMenu && (
        <div
          style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-50 w-52 bg-white border border-[#DDD5EA] rounded-xl shadow-lg py-1.5 text-xs text-[#1F1B29]"
        >
          <button
            type="button"
            onClick={() => {
              onReorderElement(contextMenu.elementId, 'up');
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-[#F3EEFE] flex items-center gap-2 cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5 text-[#6D28D9]" />
            Move Up
          </button>
          <button
            type="button"
            onClick={() => {
              onReorderElement(contextMenu.elementId, 'down');
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-[#F3EEFE] flex items-center gap-2 cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5 text-[#6D28D9]" />
            Move Down
          </button>
          <button
            type="button"
            onClick={() => {
              onDuplicateElement(contextMenu.elementId);
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-[#F3EEFE] flex items-center gap-2 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-[#6D28D9]" />
            Duplicate Element
          </button>
          <button
            type="button"
            onClick={() => {
              onWrapElement(contextMenu.elementId);
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-[#F3EEFE] flex items-center gap-2 cursor-pointer"
          >
            <Box className="w-3.5 h-3.5 text-[#6D28D9]" />
            Group in Container
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveAsComponent(contextMenu.elementId);
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-[#F3EEFE] flex items-center gap-2 cursor-pointer"
          >
            <BookmarkPlus className="w-3.5 h-3.5 text-[#6D28D9]" />
            Save as Reusable Component
          </button>
          <div className="my-1 border-t border-[#F0EBF8]" />
          <button
            type="button"
            onClick={() => {
              onToggleHidden(contextMenu.elementId);
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-[#F3EEFE] flex items-center gap-2 cursor-pointer"
          >
            <EyeOff className="w-3.5 h-3.5 text-[#5D556E]" />
            Hide Element
          </button>
          <button
            type="button"
            onClick={() => {
              onToggleLocked(contextMenu.elementId);
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-[#F3EEFE] flex items-center gap-2 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#5D556E]" />
            Toggle Lock
          </button>
          <div className="my-1 border-t border-[#F0EBF8]" />
          <button
            type="button"
            onClick={() => {
              onDeleteElement(contextMenu.elementId);
              setContextMenu(null);
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-[#FDF2F8] text-[#BE185D] flex items-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Element
          </button>
        </div>
      )}
    </div>
  );
};
