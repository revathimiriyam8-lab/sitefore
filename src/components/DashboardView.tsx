import React, { useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  FolderOpen,
  Layers,
  Pencil,
  Plus,
  Search,
  Sliders,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { WEBSITE_TEMPLATES } from '../data/templates.ts';
import { EditorSettings, ProjectSummary, SiteProject } from '../types/siteforge.ts';

interface DashboardViewProps {
  projects: ProjectSummary[];
  storageDir: string;
  loading: boolean;
  settings: EditorSettings;
  onUpdateSettings: (next: EditorSettings) => void;
  onGoHome: () => void;
  onOpenProject: (slug: string) => void;
  onCreateProject: (name: string, description: string, templateId: string) => Promise<void>;
  onDuplicateProject: (slug: string) => Promise<void>;
  onRenameProject: (slug: string, name: string) => Promise<void>;
  onDeleteProject: (slug: string) => Promise<void>;
  onImportProject: (jsonObj: unknown) => Promise<void>;
  onExportProjectJson: (slug: string) => Promise<void>;
  onQuickCreateFromTemplate: (templateId: string, defaultName: string) => Promise<void>;
}

type DashboardTab = 'projects' | 'templates' | 'settings';

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  projects,
  storageDir,
  loading,
  settings,
  onUpdateSettings,
  onGoHome,
  onOpenProject,
  onCreateProject,
  onDuplicateProject,
  onRenameProject,
  onDeleteProject,
  onImportProject,
  onExportProjectJson,
  onQuickCreateFromTemplate,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('projects');
  const [search, setSearch] = useState('');
  const [templateFilter, setTemplateFilter] = useState<string>('All');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTemplateId, setNewTemplateId] = useState('portfolio');
  const [creating, setCreating] = useState(false);

  const [renamingSlug, setRenamingSlug] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const templateCategories = useMemo(
    () => ['All', ...Array.from(new Set(WEBSITE_TEMPLATES.map((t) => t.category)))],
    []
  );

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
    );
  }, [projects, search]);

  const filteredTemplates = useMemo(() => {
    if (templateFilter === 'All') return WEBSITE_TEMPLATES;
    return WEBSITE_TEMPLATES.filter((t) => t.category === templateFilter);
  }, [templateFilter]);

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim() || creating) return;
    setCreating(true);
    try {
      await onCreateProject(newName.trim(), newDesc.trim(), newTemplateId);
      setCreateModalOpen(false);
      setNewName('');
      setNewDesc('');
    } finally {
      setCreating(false);
    }
  }

  async function handleFileImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const parsed: Partial<SiteProject> = JSON.parse(text);
      await onImportProject(parsed);
    } catch (err) {
      setImportError((err as Error).message || 'Could not parse project JSON file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function submitRename(slug: string) {
    if (!renameValue.trim()) {
      setRenamingSlug(null);
      return;
    }
    await onRenameProject(slug, renameValue.trim());
    setRenamingSlug(null);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4FA] text-[#1F1B29]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E6E0F0]">
        <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className="text-lg font-bold tracking-tight text-[#1F1B29] whitespace-nowrap shrink-0 flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-[#6D28D9] rounded"
          >
            <span className="w-7 h-7 rounded-lg bg-[#6D28D9] text-white inline-flex items-center justify-center text-sm font-extrabold">
              S
            </span>
            <span style={{ fontFamily: 'var(--font-display)' }}>SiteForge</span>
          </button>

          <nav className="flex items-center gap-7 text-sm font-medium text-[#5D556E]" aria-label="Primary">
            <button
              type="button"
              onClick={onGoHome}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#1F1B29] transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('projects')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'projects'
                  ? 'text-[#6D28D9] border-[#6D28D9]'
                  : 'border-transparent hover:text-[#1F1B29]'
              }`}
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'templates'
                  ? 'text-[#6D28D9] border-[#6D28D9]'
                  : 'border-transparent hover:text-[#1F1B29]'
              }`}
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'settings'
                  ? 'text-[#6D28D9] border-[#6D28D9]'
                  : 'border-transparent hover:text-[#1F1B29]'
              }`}
            >
              Settings
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Website
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-8">
        {activeTab === 'projects' && (
          <div className="space-y-8">
            {/* Workspace Header Row */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E6E0F0]">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1F1B29]">
                  Website Projects
                </h1>
                <p className="text-sm text-[#5D556E] mt-1">
                  Local JSON workspace · <span className="font-mono text-xs">{storageDir}</span> ·{' '}
                  <span className="tabular-nums">{projects.length}</span>{' '}
                  {projects.length === 1 ? 'project' : 'projects'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#7C738F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter projects..."
                    aria-label="Filter projects"
                    className="pl-9 pr-3 py-2 text-sm bg-white border border-[#DDD5EA] rounded-lg w-56 focus:outline-none focus:border-[#6D28D9]"
                  />
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileImport}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium bg-white border border-[#DDD5EA] hover:border-[#6D28D9] text-[#1F1B29] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#6D28D9]" />
                  Import JSON
                </button>
              </div>
            </div>

            {importError && (
              <div className="p-3.5 rounded-lg bg-[#FDF2F8] border border-[#FBCFE8] text-sm text-[#9D174D] flex items-center justify-between">
                <span>{importError}</span>
                <button
                  type="button"
                  onClick={() => setImportError(null)}
                  className="text-xs font-semibold underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Projects Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-72 rounded-xl bg-white border border-[#E6E0F0] animate-pulse"
                  />
                ))}
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="bg-white border border-[#E6E0F0] rounded-xl p-12 text-center">
                <FolderOpen className="w-10 h-10 text-[#9B8BB8] mx-auto mb-3" />
                <h2 className="text-lg font-semibold text-[#1F1B29]">
                  {search ? 'No matching projects found' : 'Create your first website project'}
                </h2>
                <p className="text-sm text-[#5D556E] mt-1 max-w-md mx-auto">
                  Start from one of nine editable templates or import an existing SiteForge JSON file.
                </p>
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Create Project
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => (
                  <article
                    key={project.slug}
                    className="group bg-white border border-[#E6E0F0] hover:border-[#C4B5FD] rounded-xl overflow-hidden transition-colors flex flex-col"
                  >
                    {/* Preview Cover */}
                    <button
                      type="button"
                      onClick={() => onOpenProject(project.slug)}
                      className="relative h-44 w-full bg-[#EFEAF8] overflow-hidden text-left cursor-pointer"
                    >
                      {project.previewImage ? (
                        <img
                          src={project.previewImage}
                          alt={project.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F3EEFE] via-[#FAF5FF] to-[#FDF2F8]">
                          <Layers className="w-8 h-8 text-[#9333EA]/50" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1F1B29]/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                        <span className="text-xs font-semibold text-white">
                          Open in Visual Editor →
                        </span>
                      </div>
                    </button>

                    {/* Details */}
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        {renamingSlug === project.slug ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              submitRename(project.slug);
                            }}
                            className="flex items-center gap-1.5 flex-1"
                          >
                            <input
                              type="text"
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              autoFocus
                              onBlur={() => submitRename(project.slug)}
                              className="w-full px-2 py-1 text-sm font-semibold border border-[#6D28D9] rounded focus:outline-none"
                            />
                          </form>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onOpenProject(project.slug)}
                            className="text-left text-base font-bold text-[#1F1B29] hover:text-[#6D28D9] transition-colors truncate cursor-pointer"
                          >
                            {project.name}
                          </button>
                        )}
                      </div>

                      <p className="text-sm text-[#5D556E] mt-1 line-clamp-2 flex-1">
                        {project.description || 'Local SiteForge visual website project.'}
                      </p>

                      {/* Clean unboxed metadata (zero pills) */}
                      <div className="mt-4 pt-3 border-t border-[#F0EBF8] flex items-center justify-between text-xs text-[#7C738F] tabular-nums">
                        <span>
                          {project.pageCount} {project.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                          {project.elementCount} elements
                        </span>
                        <span>{formatRelativeDate(project.updatedAt)}</span>
                      </div>

                      {/* Actions Row */}
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenProject(project.slug)}
                          className="px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[#F3EEFE] hover:bg-[#6D28D9] text-[#5B21B6] hover:text-white transition-colors cursor-pointer"
                        >
                          Edit Site
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Rename project"
                            onClick={() => {
                              setRenamingSlug(project.slug);
                              setRenameValue(project.name);
                            }}
                            className="p-1.5 rounded-md text-[#5D556E] hover:text-[#6D28D9] hover:bg-[#F3EEFE] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Duplicate project"
                            onClick={() => onDuplicateProject(project.slug)}
                            className="p-1.5 rounded-md text-[#5D556E] hover:text-[#6D28D9] hover:bg-[#F3EEFE] transition-colors cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Download project JSON"
                            onClick={() => onExportProjectJson(project.slug)}
                            className="p-1.5 rounded-md text-[#5D556E] hover:text-[#6D28D9] hover:bg-[#F3EEFE] transition-colors cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete project"
                            onClick={() => setConfirmDeleteSlug(project.slug)}
                            className="p-1.5 rounded-md text-[#5D556E] hover:text-[#BE185D] hover:bg-[#FDF2F8] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Quick Template Strip */}
            <section className="pt-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#1F1B29]">Start From an Editable Template</h2>
                  <p className="text-xs text-[#5D556E]">
                    All 9 templates open directly in the visual drag-and-drop builder.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('templates')}
                  className="text-xs font-semibold text-[#6D28D9] hover:underline cursor-pointer"
                >
                  Browse all 9 templates →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {WEBSITE_TEMPLATES.slice(0, 4).map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onQuickCreateFromTemplate(tpl.id, `${tpl.name} Site`)}
                    className="text-left bg-white border border-[#E6E0F0] hover:border-[#6D28D9] rounded-xl overflow-hidden transition-colors cursor-pointer group"
                  >
                    <div className="h-28 bg-[#EFEAF8] overflow-hidden">
                      <img
                        src={tpl.previewImage}
                        alt={tpl.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-3.5">
                      <div className="text-sm font-semibold text-[#1F1B29]">{tpl.name}</div>
                      <div className="text-xs text-[#7C738F] mt-0.5">{tpl.category}</div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TEMPLATE STUDIO TAB */}
        {activeTab === 'templates' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E6E0F0]">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1F1B29]">
                  Template Studio
                </h1>
                <p className="text-sm text-[#5D556E] mt-1">
                  Nine complete responsive starter websites. Every section, style token, and form is editable.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E6E0F0] rounded-lg">
                {templateCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setTemplateFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      templateFilter === cat
                        ? 'bg-[#6D28D9] text-white'
                        : 'text-[#5D556E] hover:text-[#1F1B29]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((tpl) => (
                <article
                  key={tpl.id}
                  className="bg-white border border-[#E6E0F0] hover:border-[#C4B5FD] rounded-xl overflow-hidden flex flex-col transition-colors"
                >
                  <div className="h-44 bg-[#EFEAF8] overflow-hidden">
                    <img
                      src={tpl.previewImage}
                      alt={tpl.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="text-xs text-[#7C738F] font-medium">{tpl.category}</div>
                    <h2 className="text-base font-bold text-[#1F1B29] mt-0.5">{tpl.name}</h2>
                    <p className="text-sm text-[#5D556E] mt-1.5 flex-1">{tpl.description}</p>
                    <div className="mt-4 pt-3 border-t border-[#F0EBF8] flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => onQuickCreateFromTemplate(tpl.id, `${tpl.name} Project`)}
                        className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white transition-colors cursor-pointer"
                      >
                        Use Template
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNewTemplateId(tpl.id);
                          setNewName(`${tpl.name} Site`);
                          setCreateModalOpen(true);
                        }}
                        className="text-xs font-medium text-[#5D556E] hover:text-[#6D28D9] cursor-pointer"
                      >
                        Customize Name
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* GLOBAL SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl space-y-6">
            <div className="pb-5 border-b border-[#E6E0F0]">
              <h1 className="text-2xl font-bold text-[#1F1B29] flex items-center gap-2.5">
                <Sliders className="w-5 h-5 text-[#6D28D9]" />
                Editor & Export Settings
              </h1>
              <p className="text-sm text-[#5D556E] mt-1">
                Preferences persist locally in browser storage. Projects remain plain JSON files on disk.
              </p>
            </div>

            <div className="bg-white border border-[#E6E0F0] rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-[#1F1B29]">Local Project Directory</div>
                  <div className="text-xs text-[#5D556E] mt-0.5">
                    Managed directly by the local SiteForge server without any database.
                  </div>
                </div>
                <span className="font-mono text-xs text-[#5B21B6] bg-[#F3EEFE] px-3 py-1.5 rounded-md">
                  {storageDir}
                </span>
              </div>

              <div className="border-t border-[#F0EBF8] pt-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-[#1F1B29]">Auto-Save Edits</div>
                  <div className="text-xs text-[#5D556E]">
                    Automatically save project JSON changes after brief pauses.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoSave}
                  onChange={(e) => onUpdateSettings({ ...settings, autoSave: e.target.checked })}
                  className="w-4 h-4 accent-[#6D28D9] cursor-pointer"
                />
              </div>

              <div className="border-t border-[#F0EBF8] pt-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-[#1F1B29]">Show Element Outlines</div>
                  <div className="text-xs text-[#5D556E]">
                    Display subtle dashed layout guides around containers on the visual canvas.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showOutlines}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, showOutlines: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#6D28D9] cursor-pointer"
                />
              </div>

              <div className="border-t border-[#F0EBF8] pt-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-[#1F1B29]">Include Generator Comments</div>
                  <div className="text-xs text-[#5D556E]">
                    Add helpful HTML header comments in exported website files.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.exportIncludeComments}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, exportIncludeComments: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#6D28D9] cursor-pointer"
                />
              </div>

              <div className="border-t border-[#F0EBF8] pt-4">
                <div className="text-sm font-semibold text-[#1F1B29] mb-3">
                  Default Responsive Breakpoints (px)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(['desktop', 'laptop', 'tablet', 'mobile'] as const).map((bp) => (
                    <label key={bp} className="block">
                      <span className="text-xs text-[#5D556E] capitalize">{bp}</span>
                      <input
                        type="number"
                        min={320}
                        max={1920}
                        value={settings.defaultBreakpoints[bp]}
                        onChange={(e) =>
                          onUpdateSettings({
                            ...settings,
                            defaultBreakpoints: {
                              ...settings.defaultBreakpoints,
                              [bp]: Number(e.target.value) || settings.defaultBreakpoints[bp],
                            },
                          })
                        }
                        className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono tabular-nums border border-[#DDD5EA] rounded-lg focus:outline-none focus:border-[#6D28D9]"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* New Project Modal */}
      {createModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1B29]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-project-title"
        >
          <div className="bg-white border border-[#E6E0F0] rounded-2xl w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#F0EBF8]">
              <h2 id="create-project-title" className="text-lg font-bold text-[#1F1B29]">
                Create Website Project
              </h2>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="p-1.5 rounded-lg text-[#5D556E] hover:bg-[#F3EEFE] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1F1B29] mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Atelier Solis"
                  className="w-full px-3 py-2 text-sm border border-[#DDD5EA] rounded-lg focus:outline-none focus:border-[#6D28D9]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F1B29] mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Short description of this website"
                  className="w-full px-3 py-2 text-sm border border-[#DDD5EA] rounded-lg focus:outline-none focus:border-[#6D28D9]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F1B29] mb-1.5">
                  Starter Template
                </label>
                <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                  {WEBSITE_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setNewTemplateId(tpl.id)}
                      className={`p-2.5 text-left rounded-lg border text-xs transition-colors cursor-pointer ${
                        newTemplateId === tpl.id
                          ? 'border-[#6D28D9] bg-[#F3EEFE] text-[#4C1D95] font-semibold'
                          : 'border-[#E6E0F0] hover:border-[#C4B5FD] text-[#1F1B29]'
                      }`}
                    >
                      <div className="truncate">{tpl.name}</div>
                      <div className="text-[11px] text-[#7C738F] font-normal mt-0.5">
                        {tpl.category}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[#F0EBF8]">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#5D556E] hover:text-[#1F1B29] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !newName.trim()}
                  className="px-5 py-2 text-sm font-semibold rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-50 text-white cursor-pointer"
                >
                  {creating ? 'Creating...' : 'Create & Open Editor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteSlug && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1B29]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E6E0F0] rounded-2xl w-full max-w-sm p-6 shadow-xl">
            <h2 className="text-base font-bold text-[#1F1B29]">Delete Project?</h2>
            <p className="text-sm text-[#5D556E] mt-2">
              This permanently removes the local folder{' '}
              <span className="font-mono text-xs text-[#1F1B29]">{confirmDeleteSlug}</span> and its
              assets and backups from disk.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteSlug(null)}
                className="px-3.5 py-2 text-sm font-medium text-[#5D556E] hover:text-[#1F1B29] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = confirmDeleteSlug;
                  setConfirmDeleteSlug(null);
                  await onDeleteProject(target);
                }}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#BE185D] hover:bg-[#9D174D] text-white cursor-pointer"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
