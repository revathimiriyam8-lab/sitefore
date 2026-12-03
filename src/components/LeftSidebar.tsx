import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Blocks,
  ChevronDown,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  FilePlus,
  Files,
  Image as ImageIcon,
  Layers,
  Lock,
  Palette,
  Pencil,
  Plus,
  Search,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import { searchComponentDefinitions } from '../data/componentRegistry.ts';
import {
  COMPONENT_CATEGORIES,
  GENERATED_IMAGES,
  THEME_PRESETS,
} from '../data/components.ts';
import { buildComponentGalleryDocs } from '../engine/componentDocs.ts';
import {
  ComponentCategory,
  CustomComponent,
  ProjectAsset,
  SiteElement,
  SitePage,
  SiteProject,
  ThemeTokens,
} from '../types/siteforge.ts';

export type LeftSidebarTab = 'components' | 'layers' | 'pages' | 'assets' | 'theme';

interface LeftSidebarProps {
  width: number;
  activeTab: LeftSidebarTab;
  onChangeTab: (tab: LeftSidebarTab) => void;
  project: SiteProject;
  activePage: SitePage;
  selectedId: string | null;
  onSelectElement: (id: string | null) => void;
  onInsertComponent: (componentId: string) => void;
  onInsertCustomComponent: (custom: CustomComponent) => void;
  onDeleteCustomComponent: (customId: string) => void;
  onToggleElementHidden: (id: string) => void;
  onToggleElementLocked: (id: string) => void;
  onRenameElement: (id: string, name: string) => void;
  onReorderElement: (id: string, dir: 'up' | 'down') => void;
  onDeleteElement: (id: string) => void;
  onSwitchPage: (pageId: string) => void;
  onCreatePage: (name: string) => void;
  onDuplicatePage: (pageId: string) => void;
  onDeletePage: (pageId: string) => void;
  onUpdatePageMeta: (pageId: string, patch: Partial<SitePage>) => void;
  onUploadAsset: (name: string, dataUrl: string) => Promise<void>;
  onRenameAsset: (filename: string, name: string) => Promise<void>;
  onDeleteAsset: (filename: string) => Promise<void>;
  onUseAsset: (url: string, alt: string) => void;
  onUpdateTheme: (theme: ThemeTokens) => void;
}

const BUILTIN_GALLERY: { name: string; url: string }[] = [
  { name: 'Portfolio Studio Desk', url: GENERATED_IMAGES.portfolioHero },
  { name: 'Creative Agency Interior', url: GENERATED_IMAGES.agencyHero },
  { name: 'Seasonal Culinary Dish', url: GENERATED_IMAGES.restaurantHero },
  { name: 'Auralis Acoustic Speaker', url: GENERATED_IMAGES.productHero },
  { name: 'Limestone Atrium', url: GENERATED_IMAGES.businessHero },
  { name: 'Creative Director Portrait', url: GENERATED_IMAGES.avatarDirector },
];

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  width,
  activeTab,
  onChangeTab,
  project,
  activePage,
  selectedId,
  onSelectElement,
  onInsertComponent,
  onInsertCustomComponent,
  onDeleteCustomComponent,
  onToggleElementHidden,
  onToggleElementLocked,
  onRenameElement,
  onReorderElement,
  onDeleteElement,
  onSwitchPage,
  onCreatePage,
  onDuplicatePage,
  onDeletePage,
  onUpdatePageMeta,
  onUploadAsset,
  onRenameAsset,
  onDeleteAsset,
  onUseAsset,
  onUpdateTheme,
}) => {
  const [compSearch, setCompSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<ComponentCategory | 'All'>('All');
  const [collapsedNodes, setCollapsedNodes] = useState<Record<string, boolean>>({});
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [layerNameDraft, setLayerNameDraft] = useState('');

  const [newPageName, setNewPageName] = useState('');
  const [editingPageId, setEditingPageId] = useState<string | null>(null);

  const [uploadingAsset, setUploadingAsset] = useState(false);
  const [assetError, setAssetError] = useState<string | null>(null);
  const [renamingAssetFile, setRenamingAssetFile] = useState<string | null>(null);
  const [assetNameDraft, setAssetNameDraft] = useState('');
  const assetInputRef = useRef<HTMLInputElement>(null);

  const totalGalleryCount = useMemo(() => buildComponentGalleryDocs().length, []);

  const filteredComponents = useMemo(
    () => searchComponentDefinitions(compSearch, activeCategory),
    [compSearch, activeCategory]
  );

  async function handleAssetFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAssetError(null);
    if (!file.type.startsWith('image/')) {
      setAssetError('Please select a PNG, JPG, WebP, or GIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAssetError('Image must be 5 MB or smaller.');
      return;
    }
    setUploadingAsset(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });
      await onUploadAsset(file.name, dataUrl);
    } catch (err) {
      setAssetError((err as Error).message);
    } finally {
      setUploadingAsset(false);
      if (assetInputRef.current) assetInputRef.current.value = '';
    }
  }

  function renderLayerTree(nodes: SiteElement[], depth = 0) {
    return nodes.map((node) => {
      const hasChildren = node.children.length > 0;
      const isCollapsed = !!collapsedNodes[node.id];
      const isSelected = selectedId === node.id;

      return (
        <div key={node.id}>
          <div
            onClick={() => onSelectElement(node.id)}
            style={{ paddingLeft: `${8 + depth * 14}px` }}
            className={`group flex items-center justify-between gap-1 pr-2 py-1.5 text-xs rounded-md cursor-pointer transition-colors ${
              isSelected
                ? 'bg-[#EDE5FC] text-[#4C1D95] font-semibold'
                : 'text-[#1F1B29] hover:bg-[#F5F2FA]'
            } ${node.hidden ? 'opacity-50' : ''}`}
          >
            <div className="flex items-center gap-1 min-w-0 flex-1">
              {hasChildren ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCollapsedNodes((prev) => ({ ...prev, [node.id]: !prev[node.id] }));
                  }}
                  className="p-0.5 text-[#7C738F] hover:text-[#1F1B29]"
                >
                  {isCollapsed ? (
                    <ChevronRight className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                </button>
              ) : (
                <span className="w-4 inline-block shrink-0" />
              )}

              {editingLayerId === node.id ? (
                <input
                  type="text"
                  value={layerNameDraft}
                  onChange={(e) => setLayerNameDraft(e.target.value)}
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                  onBlur={() => {
                    if (layerNameDraft.trim()) onRenameElement(node.id, layerNameDraft.trim());
                    setEditingLayerId(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (layerNameDraft.trim()) onRenameElement(node.id, layerNameDraft.trim());
                      setEditingLayerId(null);
                    }
                  }}
                  className="w-full px-1 py-0.5 text-xs bg-white border border-[#6D28D9] rounded"
                />
              ) : (
                <span
                  className="truncate"
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    setEditingLayerId(node.id);
                    setLayerNameDraft(node.name);
                  }}
                >
                  {node.name}
                </span>
              )}
            </div>

            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
              <button
                type="button"
                title="Move up"
                onClick={(e) => {
                  e.stopPropagation();
                  onReorderElement(node.id, 'up');
                }}
                className="p-0.5 rounded hover:bg-white text-[#5D556E]"
              >
                <ArrowUp className="w-3 h-3" />
              </button>
              <button
                type="button"
                title="Move down"
                onClick={(e) => {
                  e.stopPropagation();
                  onReorderElement(node.id, 'down');
                }}
                className="p-0.5 rounded hover:bg-white text-[#5D556E]"
              >
                <ArrowDown className="w-3 h-3" />
              </button>
              <button
                type="button"
                title={node.hidden ? 'Show element' : 'Hide element'}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleElementHidden(node.id);
                }}
                className="p-0.5 rounded hover:bg-white text-[#5D556E]"
              >
                {node.hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              </button>
              <button
                type="button"
                title={node.locked ? 'Unlock element' : 'Lock element'}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleElementLocked(node.id);
                }}
                className="p-0.5 rounded hover:bg-white text-[#5D556E]"
              >
                {node.locked ? <Lock className="w-3 h-3 text-[#DB2777]" /> : <Unlock className="w-3 h-3" />}
              </button>
              <button
                type="button"
                title="Delete element"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteElement(node.id);
                }}
                className="p-0.5 rounded hover:bg-[#FDF2F8] text-[#BE185D]"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>

          {hasChildren && !isCollapsed && (
            <div>{renderLayerTree(node.children, depth + 1)}</div>
          )}
        </div>
      );
    });
  }

  const railTabs: { id: LeftSidebarTab; label: string; icon: React.ReactNode }[] = [
    { id: 'components', label: 'Add', icon: <Blocks className="w-4 h-4" /> },
    { id: 'layers', label: 'Layers', icon: <Layers className="w-4 h-4" /> },
    { id: 'pages', label: 'Pages', icon: <Files className="w-4 h-4" /> },
    { id: 'assets', label: 'Assets', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'theme', label: 'Theme', icon: <Palette className="w-4 h-4" /> },
  ];

  return (
    <aside
      style={{ width: `${width}px` }}
      className="shrink-0 bg-white border-r border-[#E6E0F0] flex h-full overflow-hidden select-none"
    >
      {/* Left Icon Rail */}
      <div className="w-14 shrink-0 border-r border-[#F0EBF8] bg-[#FAF8FE] flex flex-col items-center py-3 gap-1.5">
        {railTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChangeTab(tab.id)}
            className={`w-11 py-2 rounded-lg flex flex-col items-center gap-1 text-[10px] font-medium transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#6D28D9] text-white'
                : 'text-[#5D556E] hover:bg-[#EDE5FC] hover:text-[#4C1D95]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Active Panel Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* COMPONENTS TAB */}
        {activeTab === 'components' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-[#F0EBF8] space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#1F1B29]">
                <span>Component Library</span>
                <span className="text-[10px] font-mono font-medium text-[#7C738F]">
                  {filteredComponents.length}/{totalGalleryCount}
                </span>
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#7C738F] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={compSearch}
                  onChange={(e) => setCompSearch(e.target.value)}
                  placeholder="Search blocks..."
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#FAF8FE] border border-[#E6E0F0] rounded-md focus:outline-none focus:border-[#6D28D9]"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setActiveCategory('All')}
                  className={`px-2 py-0.5 text-[11px] rounded font-medium cursor-pointer ${
                    activeCategory === 'All'
                      ? 'bg-[#6D28D9] text-white'
                      : 'bg-[#F5F2FA] text-[#5D556E] hover:text-[#1F1B29]'
                  }`}
                >
                  All
                </button>
                {COMPONENT_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-2 py-0.5 text-[11px] rounded font-medium cursor-pointer ${
                      activeCategory === cat
                        ? 'bg-[#6D28D9] text-white'
                        : 'bg-[#F5F2FA] text-[#5D556E] hover:text-[#1F1B29]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              <p className="text-[11px] text-[#7C738F]">
                Drag onto the canvas or click any block to insert.
              </p>

              <div className="grid grid-cols-2 gap-2">
                {filteredComponents.map((comp) => (
                  <div
                    key={comp.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/x-siteforge-component', comp.id);
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    onClick={() => onInsertComponent(comp.id)}
                    title={comp.description}
                    className="p-2.5 rounded-lg border border-[#E6E0F0] bg-white hover:border-[#6D28D9] hover:bg-[#FAF7FF] cursor-grab active:cursor-grabbing transition-colors"
                  >
                    <div className="text-xs font-semibold text-[#1F1B29] truncate">{comp.label}</div>
                    <div className="text-[10px] text-[#7C738F] mt-0.5">{comp.category}</div>
                  </div>
                ))}
              </div>

              {/* Saved Custom Reusable Components */}
              <div className="pt-3 border-t border-[#F0EBF8]">
                <div className="text-xs font-bold text-[#1F1B29] mb-2">
                  Saved Components ({project.customComponents.length})
                </div>
                {project.customComponents.length === 0 ? (
                  <p className="text-[11px] text-[#7C738F]">
                    Select any element on the canvas and click Save Component to reuse it across pages.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {project.customComponents.map((custom) => (
                      <div
                        key={custom.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('application/x-siteforge-custom', custom.id);
                          e.dataTransfer.effectAllowed = 'copy';
                        }}
                        className="flex items-center justify-between p-2 rounded-lg border border-[#E6E0F0] hover:border-[#6D28D9] bg-[#FAF8FE] cursor-grab"
                      >
                        <button
                          type="button"
                          onClick={() => onInsertCustomComponent(custom)}
                          className="text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <div className="text-xs font-semibold text-[#1F1B29] truncate">
                            {custom.name}
                          </div>
                          <div className="text-[10px] text-[#7C738F]">{custom.category}</div>
                        </button>
                        <button
                          type="button"
                          title="Remove saved component"
                          onClick={() => onDeleteCustomComponent(custom.id)}
                          className="p-1 text-[#7C738F] hover:text-[#BE185D] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* LAYERS TAB */}
        {activeTab === 'layers' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-[#F0EBF8] flex items-center justify-between">
              <span className="text-xs font-bold text-[#1F1B29]">Page Hierarchy</span>
              <span className="text-[11px] text-[#7C738F] font-mono tabular-nums">
                {activePage.name}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
              {activePage.elements.length === 0 ? (
                <p className="text-xs text-[#7C738F] p-3">
                  This page is empty. Add components from the Add tab.
                </p>
              ) : (
                renderLayerTree(activePage.elements)
              )}
            </div>
            <div className="p-2.5 border-t border-[#F0EBF8] text-[11px] text-[#7C738F]">
              Double-click a layer name to rename it.
            </div>
          </div>
        )}

        {/* PAGES TAB */}
        {activeTab === 'pages' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-[#F0EBF8]">
              <div className="text-xs font-bold text-[#1F1B29] mb-2">Pages ({project.pages.length})</div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newPageName.trim()) return;
                  onCreatePage(newPageName.trim());
                  setNewPageName('');
                }}
                className="flex gap-1.5"
              >
                <input
                  type="text"
                  value={newPageName}
                  onChange={(e) => setNewPageName(e.target.value)}
                  placeholder="New page name..."
                  className="flex-1 px-2.5 py-1.5 text-xs bg-[#FAF8FE] border border-[#E6E0F0] rounded-md focus:outline-none focus:border-[#6D28D9]"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 bg-[#6D28D9] hover:bg-[#5B21B6] text-white rounded-md cursor-pointer"
                  title="Create page"
                >
                  <FilePlus className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
              {project.pages.map((pg, idx) => {
                const isCurrent = pg.id === activePage.id;
                const isEditing = editingPageId === pg.id;
                return (
                  <div
                    key={pg.id}
                    className={`rounded-lg border p-2.5 transition-colors ${
                      isCurrent
                        ? 'border-[#6D28D9] bg-[#FAF7FF]'
                        : 'border-[#E6E0F0] bg-white hover:border-[#C4B5FD]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSwitchPage(pg.id)}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-[#1F1B29] truncate">
                          {pg.name}
                        </div>
                        <div className="text-[10px] font-mono text-[#7C738F] truncate">
                          {idx === 0 ? '/index.html' : `/pages/${pg.slug}.html`}
                        </div>
                      </button>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          title="Page SEO & Settings"
                          onClick={() => setEditingPageId(isEditing ? null : pg.id)}
                          className="p-1 rounded text-[#5D556E] hover:bg-[#EDE5FC] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          title="Duplicate page"
                          onClick={() => onDuplicatePage(pg.id)}
                          className="p-1 rounded text-[#5D556E] hover:bg-[#EDE5FC] cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        {project.pages.length > 1 && (
                          <button
                            type="button"
                            title="Delete page"
                            onClick={() => onDeletePage(pg.id)}
                            className="p-1 rounded text-[#BE185D] hover:bg-[#FDF2F8] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {isEditing && (
                      <div className="mt-2.5 pt-2.5 border-t border-[#E6E0F0] space-y-2">
                        <label className="block">
                          <span className="text-[10px] font-semibold text-[#5D556E]">Page Name</span>
                          <input
                            type="text"
                            value={pg.name}
                            onChange={(e) => onUpdatePageMeta(pg.id, { name: e.target.value })}
                            className="mt-0.5 w-full px-2 py-1 text-xs bg-white border border-[#DDD5EA] rounded"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[10px] font-semibold text-[#5D556E]">HTML Title</span>
                          <input
                            type="text"
                            value={pg.title}
                            onChange={(e) => onUpdatePageMeta(pg.id, { title: e.target.value })}
                            className="mt-0.5 w-full px-2 py-1 text-xs bg-white border border-[#DDD5EA] rounded"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[10px] font-semibold text-[#5D556E]">
                            Meta Description
                          </span>
                          <textarea
                            rows={2}
                            value={pg.description}
                            onChange={(e) =>
                              onUpdatePageMeta(pg.id, { description: e.target.value })
                            }
                            className="mt-0.5 w-full px-2 py-1 text-xs bg-white border border-[#DDD5EA] rounded resize-none"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ASSETS TAB */}
        {activeTab === 'assets' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-[#F0EBF8] space-y-2">
              <div className="text-xs font-bold text-[#1F1B29]">Asset & Media Library</div>
              <input
                ref={assetInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleAssetFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingAsset}
                onClick={() => assetInputRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                {uploadingAsset ? 'Uploading...' : 'Upload Local Image'}
              </button>
              {assetError && (
                <p className="text-[11px] text-[#BE185D]">{assetError}</p>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {/* Project Uploaded Assets */}
              <div>
                <div className="text-[11px] font-bold text-[#5D556E] mb-2">
                  Project Uploads ({project.assets.length})
                </div>
                {project.assets.length === 0 ? (
                  <p className="text-[11px] text-[#7C738F]">
                    Uploaded images save directly into this project&apos;s local assets folder.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {project.assets.map((asset: ProjectAsset) => (
                      <div
                        key={asset.id}
                        className="rounded-lg border border-[#E6E0F0] overflow-hidden bg-white"
                      >
                        <button
                          type="button"
                          onClick={() => onUseAsset(asset.url, asset.name)}
                          className="w-full h-24 bg-[#F5F2FA] overflow-hidden cursor-pointer block"
                          title="Click to apply to selected image or insert into page"
                        >
                          <img
                            src={asset.url}
                            alt={asset.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <div className="p-2 flex items-center justify-between gap-1">
                          {renamingAssetFile === asset.filename ? (
                            <input
                              type="text"
                              value={assetNameDraft}
                              onChange={(e) => setAssetNameDraft(e.target.value)}
                              autoFocus
                              onBlur={async () => {
                                if (assetNameDraft.trim()) {
                                  await onRenameAsset(asset.filename, assetNameDraft.trim());
                                }
                                setRenamingAssetFile(null);
                              }}
                              onKeyDown={async (e) => {
                                if (e.key === 'Enter') {
                                  if (assetNameDraft.trim()) {
                                    await onRenameAsset(asset.filename, assetNameDraft.trim());
                                  }
                                  setRenamingAssetFile(null);
                                }
                              }}
                              className="w-full text-xs px-1.5 py-0.5 border border-[#6D28D9] rounded"
                            />
                          ) : (
                            <span className="text-[11px] font-medium text-[#1F1B29] truncate">
                              {asset.name}
                            </span>
                          )}
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              title="Insert or apply image"
                              onClick={() => onUseAsset(asset.url, asset.name)}
                              className="p-1 text-[#6D28D9] hover:bg-[#F3EEFE] rounded cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              title="Rename asset"
                              onClick={() => {
                                setRenamingAssetFile(asset.filename);
                                setAssetNameDraft(asset.name);
                              }}
                              className="p-1 text-[#5D556E] hover:bg-[#F5F2FA] rounded cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              title="Delete asset"
                              onClick={() => onDeleteAsset(asset.filename)}
                              className="p-1 text-[#BE185D] hover:bg-[#FDF2F8] rounded cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Starter Editorial Gallery */}
              <div className="pt-3 border-t border-[#F0EBF8]">
                <div className="text-[11px] font-bold text-[#5D556E] mb-2">
                  Built-In Studio Photography
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {BUILTIN_GALLERY.map((item) => (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => onUseAsset(item.url, item.name)}
                      className="text-left rounded-lg border border-[#E6E0F0] hover:border-[#6D28D9] overflow-hidden bg-white cursor-pointer"
                      title="Apply to selected image or insert"
                    >
                      <img
                        src={item.url}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-16 object-cover"
                      />
                      <div className="p-1.5 text-[10px] font-medium text-[#1F1B29] truncate">
                        {item.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* THEME & COLOR MANAGER TAB */}
        {activeTab === 'theme' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-[#F0EBF8]">
              <div className="text-xs font-bold text-[#1F1B29]">Color & Theme Manager</div>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              <div>
                <div className="text-[11px] font-semibold text-[#5D556E] mb-2">Theme Presets</div>
                <div className="grid grid-cols-2 gap-2">
                  {THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onUpdateTheme({ ...preset })}
                      className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        project.theme.id === preset.id
                          ? 'border-[#6D28D9] bg-[#FAF7FF]'
                          : 'border-[#E6E0F0] hover:border-[#C4B5FD] bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-1 mb-1.5">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/10"
                          style={{ background: preset.primary }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/10"
                          style={{ background: preset.accent }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/10"
                          style={{ background: preset.surface }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/10"
                          style={{ background: preset.text }}
                        />
                      </div>
                      <div className="text-[11px] font-semibold text-[#1F1B29] truncate">
                        {preset.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#F0EBF8] space-y-2.5">
                <div className="text-[11px] font-semibold text-[#5D556E]">Design Tokens</div>
                {(
                  [
                    ['primary', 'Primary'],
                    ['secondary', 'Secondary'],
                    ['accent', 'Accent'],
                    ['background', 'Background'],
                    ['surface', 'Surface'],
                    ['text', 'Body Text'],
                    ['mutedText', 'Muted Text'],
                    ['border', 'Border'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#1F1B29]">{label}</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={project.theme[key]}
                        onChange={(e) =>
                          onUpdateTheme({ ...project.theme, [key]: e.target.value })
                        }
                        className="w-6 h-6 rounded border border-[#DDD5EA] cursor-pointer"
                      />
                      <input
                        type="text"
                        value={project.theme[key]}
                        onChange={(e) =>
                          onUpdateTheme({ ...project.theme, [key]: e.target.value })
                        }
                        className="w-20 px-1.5 py-1 text-[11px] font-mono border border-[#E6E0F0] rounded"
                      />
                    </div>
                  </div>
                ))}

                <div className="pt-2 space-y-2">
                  <label className="block">
                    <span className="text-[11px] text-[#5D556E]">Heading Font</span>
                    <select
                      value={project.theme.headingFont}
                      onChange={(e) =>
                        onUpdateTheme({ ...project.theme, headingFont: e.target.value })
                      }
                      className="mt-1 w-full px-2 py-1.5 text-xs bg-white border border-[#E6E0F0] rounded-md"
                    >
                      <option value='"Plus Jakarta Sans", system-ui, sans-serif'>
                        Plus Jakarta Sans
                      </option>
                      <option value='"Playfair Display", Georgia, serif'>Playfair Display</option>
                      <option value='"DM Sans", system-ui, sans-serif'>DM Sans</option>
                      <option value='Georgia, serif'>Georgia Serif</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-[11px] text-[#5D556E]">Body Font</span>
                    <select
                      value={project.theme.bodyFont}
                      onChange={(e) =>
                        onUpdateTheme({ ...project.theme, bodyFont: e.target.value })
                      }
                      className="mt-1 w-full px-2 py-1.5 text-xs bg-white border border-[#E6E0F0] rounded-md"
                    >
                      <option value='"DM Sans", system-ui, sans-serif'>DM Sans</option>
                      <option value='"Plus Jakarta Sans", system-ui, sans-serif'>
                        Plus Jakarta Sans
                      </option>
                      <option value='Georgia, serif'>Georgia Serif</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-[11px] text-[#5D556E]">Default Corner Radius</span>
                    <input
                      type="text"
                      value={project.theme.borderRadius}
                      onChange={(e) =>
                        onUpdateTheme({ ...project.theme, borderRadius: e.target.value })
                      }
                      className="mt-1 w-full px-2 py-1.5 text-xs font-mono border border-[#E6E0F0] rounded-md"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
