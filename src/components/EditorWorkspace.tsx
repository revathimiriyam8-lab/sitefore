import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Code2,
  Download,
  Eye,
  Paintbrush,
  Redo2,
  Save,
  Settings,
  Undo2,
} from 'lucide-react';
import {
  createProjectBackup,
  deleteProjectAsset,
  downloadProjectZip,
  renameProjectAsset,
  restoreProjectBackup,
  saveProject,
  uploadProjectAsset,
} from '../api/projectsApi.ts';
import { COMPONENT_LIBRARY, makeImage } from '../data/components.ts';
import {
  createAutosaveState,
  DEFAULT_AUTOSAVE_DEBOUNCE_MS,
  formatAutosaveStatus,
  markDocumentDirty,
  markSaveFailed,
  markSaveStarted,
  markSaveSucceeded,
  shouldScheduleAutosave,
} from '../engine/autosave.ts';
import {
  canRedo,
  canUndo,
  createHistoryStack,
  pushHistoryState,
  redoHistory,
  replaceHistoryPresent,
  undoHistory,
} from '../engine/history.ts';
import {
  cloneElementWithNewIds,
  createId,
  deleteElementById,
  DropPosition,
  duplicateElementById,
  findElementById,
  insertElementAt,
  moveElement,
  reorderElementSibling,
  updateElementById,
  wrapElementInContainer,
} from '../engine/treeOps.ts';
import {
  AutosaveState,
  Breakpoint,
  CustomComponent,
  EditorSettings,
  ElementStyle,
  HistoryStack,
  ProjectBackup,
  SiteElement,
  SitePage,
  SiteProject,
} from '../types/siteforge.ts';
import { CodeEditorView } from './CodeEditorView.tsx';
import { LeftSidebar, LeftSidebarTab } from './LeftSidebar.tsx';
import { LivePreviewView } from './LivePreviewView.tsx';
import { RightInspector } from './RightInspector.tsx';
import { SettingsModal } from './SettingsModal.tsx';
import { VisualCanvas } from './VisualCanvas.tsx';

interface EditorWorkspaceProps {
  initialProject: SiteProject;
  initialBackups: ProjectBackup[];
  settings: EditorSettings;
  onUpdateSettings: (next: EditorSettings) => void;
  onBackToDashboard: () => void;
  onNotify: (message: string, tone?: 'info' | 'error') => void;
}

type WorkspaceMode = 'design' | 'code' | 'preview';

export const EditorWorkspace: React.FC<EditorWorkspaceProps> = ({
  initialProject,
  initialBackups,
  settings,
  onUpdateSettings,
  onBackToDashboard,
  onNotify,
}) => {
  const [historyState, setHistoryState] = useState<HistoryStack<SiteProject>>(() =>
    createHistoryStack(initialProject)
  );
  const project = historyState.present;
  const [backups, setBackups] = useState<ProjectBackup[]>(initialBackups);

  const [activePageId, setActivePageId] = useState<string>(initialProject.pages[0]?.id || '');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<WorkspaceMode>('design');
  const [leftTab, setLeftTab] = useState<LeftSidebarTab>('components');
  const [breakpoint, setBreakpoint] = useState<Breakpoint>('desktop');

  const [leftWidth, setLeftWidth] = useState<number>(304);
  const [rightWidth, setRightWidth] = useState<number>(308);
  const [autosave, setAutosave] = useState<AutosaveState>(() =>
    createAutosaveState(initialProject.updatedAt || null)
  );
  const [exporting, setExporting] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  const autoSaveTimerRef = useRef<number | null>(null);
  const autosaveRevisionRef = useRef<number>(0);
  autosaveRevisionRef.current = autosave.revision;

  const activePage: SitePage = useMemo(() => {
    return project.pages.find((p) => p.id === activePageId) || project.pages[0];
  }, [project.pages, activePageId]);

  const selectedElement = useMemo(() => {
    if (!selectedId || !activePage) return null;
    return findElementById(activePage.elements, selectedId);
  }, [activePage, selectedId]);

  const commitChange = useCallback((updater: (prev: SiteProject) => SiteProject) => {
    setHistoryState((prevStack) => {
      const next = updater(prevStack.present);
      if (next === prevStack.present) return prevStack;
      setAutosave((prevSave) => markDocumentDirty(prevSave));
      return pushHistoryState(prevStack, { ...next, updatedAt: new Date().toISOString() });
    });
  }, []);

  const handleUndo = useCallback(() => {
    setHistoryState((prevStack) => {
      if (!canUndo(prevStack)) return prevStack;
      setAutosave((prevSave) => markDocumentDirty(prevSave));
      return undoHistory(prevStack);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setHistoryState((prevStack) => {
      if (!canRedo(prevStack)) return prevStack;
      setAutosave((prevSave) => markDocumentDirty(prevSave));
      return redoHistory(prevStack);
    });
  }, []);

  const handleSave = useCallback(
    async (silent = false) => {
      const startedRevision = autosaveRevisionRef.current;
      setAutosave((prevSave) => markSaveStarted(prevSave).next);
      try {
        const res = await saveProject(project);
        setHistoryState((prevStack) => replaceHistoryPresent(prevStack, res.project));
        setAutosave((prevSave) => markSaveSucceeded(prevSave, startedRevision, res.project.updatedAt));
        if (!silent) onNotify('Saved to local project.json');
      } catch (err) {
        const message = (err as Error).message;
        setAutosave((prevSave) => markSaveFailed(prevSave, message));
        onNotify(message, 'error');
      }
    },
    [project, onNotify]
  );

  // Auto-save debounce when enabled
  useEffect(() => {
    if (!shouldScheduleAutosave(autosave, settings.autoSave)) return;
    if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = window.setTimeout(() => {
      handleSave(true);
    }, DEFAULT_AUTOSAVE_DEBOUNCE_MS);
    return () => {
      if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);
    };
  }, [autosave, settings.autoSave, handleSave]);

  // Keyboard shortcuts (Undo, Redo, Save, Delete)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave(false);
        return;
      }
      if (!isInput && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo, handleSave]);

  // Panel resizer drag helper
  function startPanelResize(side: 'left' | 'right', e: React.MouseEvent) {
    e.preventDefault();
    const startX = e.clientX;
    const startW = side === 'left' ? leftWidth : rightWidth;
    function onMove(ev: MouseEvent) {
      const delta = ev.clientX - startX;
      if (side === 'left') {
        setLeftWidth(Math.max(240, Math.min(420, startW + delta)));
      } else {
        setRightWidth(Math.max(260, Math.min(440, startW - delta)));
      }
    }
    function onUp() {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  function updateActivePageElements(updater: (elements: SiteElement[]) => SiteElement[]) {
    commitChange((prev) => ({
      ...prev,
      pages: prev.pages.map((pg) =>
        pg.id === activePage.id ? { ...pg, elements: updater(pg.elements) } : pg
      ),
    }));
  }

  function insertComponentById(componentId: string, targetId: string | null = selectedId, pos: DropPosition = 'after') {
    const def = COMPONENT_LIBRARY.find((c) => c.id === componentId);
    if (!def) return;
    const newEl = def.create();
    updateActivePageElements((els) => insertElementAt(els, targetId, pos, newEl));
    setSelectedId(newEl.id);
    setMode('design');
  }

  function insertCustomComponentByObj(
    custom: CustomComponent,
    targetId: string | null = selectedId,
    pos: DropPosition = 'after'
  ) {
    const cloned = cloneElementWithNewIds(custom.element);
    updateActivePageElements((els) => insertElementAt(els, targetId, pos, cloned));
    setSelectedId(cloned.id);
    setMode('design');
  }

  function handleUpdateStyle(id: string, patch: Partial<ElementStyle>) {
    updateActivePageElements((els) =>
      updateElementById(els, id, (el) => {
        if (breakpoint === 'desktop') {
          return { ...el, styles: { ...el.styles, ...patch } };
        }
        return {
          ...el,
          responsiveStyles: {
            ...el.responsiveStyles,
            [breakpoint]: {
              ...(el.responsiveStyles?.[breakpoint] || {}),
              ...patch,
            },
          },
        };
      })
    );
  }

  function handleResetResponsiveStyle(id: string) {
    if (breakpoint === 'desktop') return;
    updateActivePageElements((els) =>
      updateElementById(els, id, (el) => {
        const nextResp = { ...el.responsiveStyles };
        delete nextResp[breakpoint];
        return { ...el, responsiveStyles: nextResp };
      })
    );
  }

  function handleSaveAsComponent(id: string) {
    const found = findElementById(activePage.elements, id);
    if (!found) return;
    const saved: CustomComponent = {
      id: createId('cmp'),
      name: `${found.name} Block`,
      category: 'Content',
      createdAt: new Date().toISOString(),
      element: cloneElementWithNewIds(found),
    };
    commitChange((prev) => ({
      ...prev,
      customComponents: [saved, ...prev.customComponents],
    }));
    onNotify(`Saved "${saved.name}" to reusable components`);
  }

  function handleUseAsset(url: string, alt: string) {
    if (selectedElement && selectedElement.type === 'image' && !selectedElement.locked) {
      updateActivePageElements((els) =>
        updateElementById(els, selectedElement.id, (el) => ({
          ...el,
          attributes: { ...el.attributes, src: url, alt: alt || el.attributes.alt || 'Image' },
        }))
      );
      onNotify('Updated selected image source');
    } else {
      const imgEl = makeImage(url, alt || 'Uploaded image', '320px');
      updateActivePageElements((els) => insertElementAt(els, selectedId, 'after', imgEl));
      setSelectedId(imgEl.id);
      setMode('design');
    }
  }

  async function handleExportZip() {
    setExporting(true);
    try {
      const startedRevision = autosaveRevisionRef.current;
      await saveProject(project);
      setAutosave((prevSave) => markSaveSucceeded(prevSave, startedRevision));
      await downloadProjectZip(project, settings.exportIncludeComments);
      onNotify('Exported standalone website ZIP archive');
    } catch (err) {
      onNotify((err as Error).message, 'error');
    } finally {
      setExporting(false);
    }
  }

  function handleDownloadJson() {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.slug}-project.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#F6F4FA] text-[#1F1B29]">
      {/* Top Editor Toolbar */}
      <header className="h-14 shrink-0 bg-white border-b border-[#E6E0F0] px-4 flex items-center justify-between gap-4 z-30">
        {/* Left: Back + Project + Page selector */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={async () => {
              if (autosave.dirty) await handleSave(true);
              onBackToDashboard();
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#5D556E] hover:text-[#6D28D9] hover:bg-[#F3EEFE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Projects
          </button>

          <span className="h-4 w-px bg-[#E6E0F0] shrink-0" />

          <div className="min-w-0 flex items-center gap-2">
            <span className="text-sm font-bold text-[#1F1B29] truncate max-w-[180px]">
              {project.name}
            </span>
            <span className="text-[11px] text-[#7C738F] whitespace-nowrap hidden sm:inline">
              {formatAutosaveStatus(autosave)}
            </span>
          </div>

          <select
            aria-label="Active page"
            value={activePage.id}
            onChange={(e) => {
              setActivePageId(e.target.value);
              setSelectedId(null);
            }}
            className="ml-1 px-2.5 py-1 text-xs font-semibold bg-[#FAF8FE] border border-[#DDD5EA] rounded-md text-[#1F1B29] max-w-[150px] cursor-pointer"
          >
            {project.pages.map((p) => (
              <option key={p.id} value={p.id}>
                Page: {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Center: Mode Switcher + Undo/Redo */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-[#F4F1FA] rounded-lg">
            {(
              [
                { id: 'design', label: 'Design', icon: <Paintbrush className="w-3.5 h-3.5" /> },
                { id: 'code', label: 'Code', icon: <Code2 className="w-3.5 h-3.5" /> },
                { id: 'preview', label: 'Preview', icon: <Eye className="w-3.5 h-3.5" /> },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  mode === m.id
                    ? 'bg-[#6D28D9] text-white'
                    : 'text-[#5D556E] hover:text-[#1F1B29]'
                }`}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!canUndo(historyState)}
              onClick={handleUndo}
              title="Undo (Ctrl/Cmd + Z)"
              className="p-1.5 rounded-md border border-[#E6E0F0] text-[#5D556E] hover:text-[#6D28D9] hover:border-[#C4B5FD] disabled:opacity-35 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!canRedo(historyState)}
              onClick={handleRedo}
              title="Redo (Ctrl/Cmd + Shift + Z)"
              className="p-1.5 rounded-md border border-[#E6E0F0] text-[#5D556E] hover:text-[#6D28D9] hover:border-[#C4B5FD] disabled:opacity-35 cursor-pointer"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Settings, Save, Export ZIP */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            title="Project Settings & Backups"
            onClick={() => setSettingsOpen(true)}
            className="p-2 rounded-lg border border-[#E6E0F0] text-[#5D556E] hover:text-[#6D28D9] hover:border-[#C4B5FD] cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            type="button"
            disabled={autosave.saving}
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#DDD5EA] bg-white hover:border-[#6D28D9] text-[#1F1B29] whitespace-nowrap cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#6D28D9]" />
            Save
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={handleExportZip}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            {exporting ? 'Exporting...' : 'Export ZIP'}
          </button>
        </div>
      </header>

      {/* Main Editor Body */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {mode === 'design' && (
          <>
            <LeftSidebar
              width={leftWidth}
              activeTab={leftTab}
              onChangeTab={setLeftTab}
              project={project}
              activePage={activePage}
              selectedId={selectedId}
              onSelectElement={setSelectedId}
              onInsertComponent={(compId) => insertComponentById(compId)}
              onInsertCustomComponent={(custom) => insertCustomComponentByObj(custom)}
              onDeleteCustomComponent={(customId) =>
                commitChange((prev) => ({
                  ...prev,
                  customComponents: prev.customComponents.filter((c) => c.id !== customId),
                }))
              }
              onToggleElementHidden={(id) =>
                updateActivePageElements((els) =>
                  updateElementById(els, id, (el) => ({ ...el, hidden: !el.hidden }))
                )
              }
              onToggleElementLocked={(id) =>
                updateActivePageElements((els) =>
                  updateElementById(els, id, (el) => ({ ...el, locked: !el.locked }))
                )
              }
              onRenameElement={(id, name) =>
                updateActivePageElements((els) =>
                  updateElementById(els, id, (el) => ({ ...el, name }))
                )
              }
              onReorderElement={(id, dir) =>
                updateActivePageElements((els) => reorderElementSibling(els, id, dir))
              }
              onDeleteElement={(id) => {
                updateActivePageElements((els) => deleteElementById(els, id));
                if (selectedId === id) setSelectedId(null);
              }}
              onSwitchPage={(pageId) => {
                setActivePageId(pageId);
                setSelectedId(null);
              }}
              onCreatePage={(name) => {
                const slug =
                  name
                    .toLowerCase()
                    .trim()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-+|-+$/g, '') || `page-${project.pages.length + 1}`;
                const uniqueSlug = project.pages.some((p) => p.slug === slug)
                  ? `${slug}-${project.pages.length + 1}`
                  : slug;
                const hero = COMPONENT_LIBRARY.find((c) => c.id === 'section')!.create();
                const newPage: SitePage = {
                  id: createId('pg'),
                  name,
                  slug: uniqueSlug,
                  title: `${name} — ${project.name}`,
                  description: `${name} page for ${project.name}`,
                  elements: [hero],
                };
                commitChange((prev) => ({ ...prev, pages: [...prev.pages, newPage] }));
                setActivePageId(newPage.id);
                setSelectedId(null);
                onNotify(`Created page "${name}"`);
              }}
              onDuplicatePage={(pageId) => {
                const target = project.pages.find((p) => p.id === pageId);
                if (!target) return;
                const copy: SitePage = {
                  ...target,
                  id: createId('pg'),
                  name: `${target.name} Copy`,
                  slug: `${target.slug}-copy-${Date.now().toString(36).slice(-3)}`,
                  elements: target.elements.map(cloneElementWithNewIds),
                };
                commitChange((prev) => ({ ...prev, pages: [...prev.pages, copy] }));
                setActivePageId(copy.id);
                onNotify(`Duplicated page "${target.name}"`);
              }}
              onDeletePage={(pageId) => {
                if (project.pages.length <= 1) return;
                const remaining = project.pages.filter((p) => p.id !== pageId);
                commitChange((prev) => ({
                  ...prev,
                  pages: prev.pages.filter((p) => p.id !== pageId),
                }));
                if (activePageId === pageId) {
                  setActivePageId(remaining[0].id);
                  setSelectedId(null);
                }
              }}
              onUpdatePageMeta={(pageId, patch) =>
                commitChange((prev) => ({
                  ...prev,
                  pages: prev.pages.map((p) => (p.id === pageId ? { ...p, ...patch } : p)),
                }))
              }
              onUploadAsset={async (name, dataUrl) => {
                const res = await uploadProjectAsset(project.slug, name, dataUrl);
                setHistoryState((prev) =>
                  replaceHistoryPresent(prev, { ...prev.present, assets: res.project.assets })
                );
                onNotify(`Uploaded asset "${res.asset.name}"`);
              }}
              onRenameAsset={async (filename, name) => {
                const res = await renameProjectAsset(project.slug, filename, name);
                setHistoryState((prev) =>
                  replaceHistoryPresent(prev, { ...prev.present, assets: res.project.assets })
                );
              }}
              onDeleteAsset={async (filename) => {
                const res = await deleteProjectAsset(project.slug, filename);
                if (res.project) {
                  setHistoryState((prev) =>
                    replaceHistoryPresent(prev, { ...prev.present, assets: res.project.assets })
                  );
                }
                onNotify('Deleted asset');
              }}
              onUseAsset={handleUseAsset}
              onUpdateTheme={(theme) => commitChange((prev) => ({ ...prev, theme }))}
            />

            {/* Left Resizable Divider */}
            <div
              onMouseDown={(e) => startPanelResize('left', e)}
              title="Drag to resize left panel"
              className="w-1 bg-transparent hover:bg-[#C4B5FD] cursor-col-resize transition-colors shrink-0"
            />

            {/* Center Visual Canvas */}
            <VisualCanvas
              project={project}
              page={activePage}
              breakpoint={breakpoint}
              onChangeBreakpoint={setBreakpoint}
              selectedId={selectedId}
              showOutlines={settings.showOutlines}
              onToggleOutlines={() =>
                onUpdateSettings({ ...settings, showOutlines: !settings.showOutlines })
              }
              onSelectElement={setSelectedId}
              onUpdateElementContent={(id, content) =>
                updateActivePageElements((els) =>
                  updateElementById(els, id, (el) => ({ ...el, content }))
                )
              }
              onResizeElement={handleUpdateStyle}
              onDropNewComponent={(compId, targetId, pos) =>
                insertComponentById(compId, targetId, pos)
              }
              onDropCustomComponent={(customId, targetId, pos) => {
                const custom = project.customComponents.find((c) => c.id === customId);
                if (custom) insertCustomComponentByObj(custom, targetId, pos);
              }}
              onMoveExistingElement={(sourceId, targetId, pos) =>
                updateActivePageElements((els) => moveElement(els, sourceId, targetId, pos))
              }
              onDuplicateElement={(id) => {
                let newDupId: string | null = null;
                updateActivePageElements((els) => {
                  const res = duplicateElementById(els, id);
                  newDupId = res.duplicatedId;
                  return res.tree;
                });
                if (newDupId) setSelectedId(newDupId);
              }}
              onDeleteElement={(id) => {
                updateActivePageElements((els) => deleteElementById(els, id));
                if (selectedId === id) setSelectedId(null);
              }}
              onReorderElement={(id, dir) =>
                updateActivePageElements((els) => reorderElementSibling(els, id, dir))
              }
              onWrapElement={(id) => {
                let wrapperId: string | null = null;
                updateActivePageElements((els) => {
                  const res = wrapElementInContainer(els, id);
                  wrapperId = res.wrapperId;
                  return res.tree;
                });
                if (wrapperId) setSelectedId(wrapperId);
              }}
              onToggleHidden={(id) =>
                updateActivePageElements((els) =>
                  updateElementById(els, id, (el) => ({ ...el, hidden: !el.hidden }))
                )
              }
              onToggleLocked={(id) =>
                updateActivePageElements((els) =>
                  updateElementById(els, id, (el) => ({ ...el, locked: !el.locked }))
                )
              }
              onSaveAsComponent={handleSaveAsComponent}
            />

            {/* Right Resizable Divider */}
            <div
              onMouseDown={(e) => startPanelResize('right', e)}
              title="Drag to resize properties inspector"
              className="w-1 bg-transparent hover:bg-[#C4B5FD] cursor-col-resize transition-colors shrink-0"
            />

            <RightInspector
              width={rightWidth}
              project={project}
              selectedElement={selectedElement}
              breakpoint={breakpoint}
              onUpdateStyle={handleUpdateStyle}
              onResetResponsiveStyle={handleResetResponsiveStyle}
              onUpdateElement={(id, updater) =>
                updateActivePageElements((els) => updateElementById(els, id, updater))
              }
              onOpenAssetsTab={() => setLeftTab('assets')}
            />
          </>
        )}

        {mode === 'code' && (
          <CodeEditorView
            project={project}
            page={activePage}
            onUpdatePageCode={(pageId, patch) =>
              commitChange((prev) => ({
                ...prev,
                pages: prev.pages.map((p) => (p.id === pageId ? { ...p, ...patch } : p)),
              }))
            }
          />
        )}

        {mode === 'preview' && (
          <LivePreviewView
            project={project}
            activePageSlug={activePage.slug}
            onNavigatePageSlug={(slug) => {
              const target = project.pages.find((p) => p.slug === slug);
              if (target) setActivePageId(target.id);
            }}
            breakpoint={breakpoint}
            onChangeBreakpoint={setBreakpoint}
          />
        )}
      </div>

      {/* Settings & Backups Modal */}
      {settingsOpen && (
        <SettingsModal
          project={project}
          backups={backups}
          settings={settings}
          onClose={() => setSettingsOpen(false)}
          onUpdateSettings={onUpdateSettings}
          onUpdateProjectBreakpoints={(bp) =>
            commitChange((prev) => ({ ...prev, breakpoints: bp }))
          }
          onCreateBackup={async () => {
            const startedRevision = autosaveRevisionRef.current;
            await saveProject(project);
            setAutosave((prevSave) => markSaveSucceeded(prevSave, startedRevision));
            const res = await createProjectBackup(project.slug);
            setBackups(res.backups);
            onNotify('Created local backup snapshot');
          }}
          onRestoreBackup={async (filename) => {
            const res = await restoreProjectBackup(project.slug, filename);
            setHistoryState(createHistoryStack(res.project));
            setBackups(res.backups);
            setActivePageId(res.project.pages[0]?.id || '');
            setSelectedId(null);
            setAutosave(createAutosaveState(res.project.updatedAt || null));
            onNotify(`Restored backup ${filename}`);
          }}
          onDownloadProjectJson={handleDownloadJson}
        />
      )}
    </div>
  );
};
