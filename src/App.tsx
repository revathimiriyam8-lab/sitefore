import { useCallback, useEffect, useState } from 'react';
import {
  createProject,
  deleteProject,
  duplicateProject,
  importProjectJson,
  listProjects,
  loadProject,
  renameProject,
} from './api/projectsApi.ts';
import { DashboardView } from './components/DashboardView.tsx';
import { EditorWorkspace } from './components/EditorWorkspace.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { DEFAULT_BREAKPOINTS } from './data/components.ts';
import {
  EditorSettings,
  ProjectBackup,
  ProjectSummary,
  SiteProject,
} from './types/siteforge.ts';

const SETTINGS_STORAGE_KEY = 'siteforge_editor_settings_v1';

const DEFAULT_SETTINGS: EditorSettings = {
  autoSave: true,
  showOutlines: true,
  snapToGrid: true,
  defaultBreakpoints: { ...DEFAULT_BREAKPOINTS },
  exportIncludeComments: true,
  localProjectsDirLabel: 'SiteForgeProjects/',
};

function loadSettings(): EditorSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

interface ToastState {
  id: number;
  message: string;
  tone: 'info' | 'error';
}

export default function App() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [storageDir, setStorageDir] = useState<string>('SiteForgeProjects/');
  const [loadingList, setLoadingList] = useState<boolean>(true);
  const [settings, setSettings] = useState<EditorSettings>(() => loadSettings());

  const [view, setView] = useState<'landing' | 'dashboard'>('landing');
  const [activeProject, setActiveProject] = useState<SiteProject | null>(null);
  const [activeBackups, setActiveBackups] = useState<ProjectBackup[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);

  const notify = useCallback((message: string, tone: 'info' | 'error' = 'info') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const refreshProjects = useCallback(async () => {
    setLoadingList(true);
    try {
      const data = await listProjects();
      setProjects(data.projects);
      setStorageDir(data.storageDir);
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setLoadingList(false);
    }
  }, [notify]);

  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  function handleUpdateSettings(next: EditorSettings) {
    setSettings(next);
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }

  async function handleOpenProject(slug: string) {
    try {
      const data = await loadProject(slug);
      setActiveProject(data.project);
      setActiveBackups(data.backups);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  }

  async function handleCreateProject(name: string, description: string, templateId: string) {
    try {
      const res = await createProject({ name, description, templateId });
      setActiveProject(res.project);
      setActiveBackups([]);
      notify(`Created "${res.project.name}"`);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  }

  async function handleDuplicateProject(slug: string) {
    try {
      const res = await duplicateProject(slug);
      await refreshProjects();
      notify(`Duplicated as "${res.project.name}"`);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  }

  async function handleRenameProject(slug: string, name: string) {
    try {
      await renameProject(slug, name);
      await refreshProjects();
      notify(`Renamed project to "${name}"`);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  }

  async function handleDeleteProject(slug: string) {
    try {
      await deleteProject(slug);
      await refreshProjects();
      notify('Project deleted from local storage');
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  }

  async function handleImportProject(jsonObj: unknown) {
    const res = await importProjectJson(jsonObj);
    await refreshProjects();
    notify(`Imported "${res.project.name}"`);
  }

  async function handleExportProjectJson(slug: string) {
    try {
      const { project } = await loadProject(slug);
      const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project.slug}-project.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      notify(`Downloaded ${project.slug}-project.json`);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  }

  return (
    <>
      {activeProject ? (
        <EditorWorkspace
          key={activeProject.slug}
          initialProject={activeProject}
          initialBackups={activeBackups}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onBackToDashboard={() => {
            setActiveProject(null);
            setActiveBackups([]);
            setView('dashboard');
            refreshProjects();
          }}
          onNotify={notify}
        />
      ) : view === 'landing' ? (
        <LandingPage
          projects={projects}
          onOpenDashboard={() => setView('dashboard')}
          onOpenProject={handleOpenProject}
          onCreateAndOpen={handleCreateProject}
        />
      ) : (
        <DashboardView
          projects={projects}
          storageDir={storageDir}
          loading={loadingList}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onGoHome={() => setView('landing')}
          onOpenProject={handleOpenProject}
          onCreateProject={handleCreateProject}
          onDuplicateProject={handleDuplicateProject}
          onRenameProject={handleRenameProject}
          onDeleteProject={handleDeleteProject}
          onImportProject={handleImportProject}
          onExportProjectJson={handleExportProjectJson}
          onQuickCreateFromTemplate={(templateId, defaultName) =>
            handleCreateProject(defaultName, '', templateId)
          }
        />
      )}

      {/* Clean Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg border transition-all ${
            toast.tone === 'error'
              ? 'bg-[#FDF2F8] border-[#FBCFE8] text-[#9D174D]'
              : 'bg-[#1F1B29] border-[#342C45] text-white'
          }`}
        >
          {toast.message}
        </div>
      )}
    </>
  );
}
