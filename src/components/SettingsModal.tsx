import React, { useState } from 'react';
import { ArchiveRestore, Download, History, Save, X } from 'lucide-react';
import {
  EditorSettings,
  ProjectBackup,
  ProjectBreakpoints,
  SiteProject,
} from '../types/siteforge.ts';

interface SettingsModalProps {
  project: SiteProject;
  backups: ProjectBackup[];
  settings: EditorSettings;
  onClose: () => void;
  onUpdateSettings: (next: EditorSettings) => void;
  onUpdateProjectBreakpoints: (bp: ProjectBreakpoints) => void;
  onCreateBackup: () => Promise<void>;
  onRestoreBackup: (filename: string) => Promise<void>;
  onDownloadProjectJson: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  project,
  backups,
  settings,
  onClose,
  onUpdateSettings,
  onUpdateProjectBreakpoints,
  onCreateBackup,
  onRestoreBackup,
  onDownloadProjectJson,
}) => {
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [restoringFile, setRestoringFile] = useState<string | null>(null);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F1B29]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-settings-title"
    >
      <div className="bg-white border border-[#E6E0F0] rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#F0EBF8] flex items-center justify-between">
          <div>
            <h2 id="project-settings-title" className="text-base font-bold text-[#1F1B29]">
              Project Settings & Backups
            </h2>
            <p className="text-xs text-[#5D556E] font-mono mt-0.5">
              SiteForgeProjects/{project.slug}/project.json
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5D556E] hover:bg-[#F3EEFE] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Backup & Recovery Section */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#1F1B29] flex items-center gap-2">
                  <History className="w-4 h-4 text-[#6D28D9]" />
                  Local Backups & Recovery
                </h3>
                <p className="text-xs text-[#5D556E]">
                  Snapshots are saved as standalone JSON files inside this project&apos;s backups folder.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onDownloadProjectJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#DDD5EA] hover:border-[#6D28D9] text-[#1F1B29] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export JSON
                </button>
                <button
                  type="button"
                  disabled={creatingBackup}
                  onClick={async () => {
                    setCreatingBackup(true);
                    try {
                      await onCreateBackup();
                    } finally {
                      setCreatingBackup(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  {creatingBackup ? 'Creating...' : 'Create Snapshot'}
                </button>
              </div>
            </div>

            {backups.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#FAF8FE] border border-[#E6E0F0] text-xs text-[#5D556E]">
                No snapshots yet. Click Create Snapshot before making major layout revisions.
              </div>
            ) : (
              <div className="divide-y divide-[#F0EBF8] border border-[#E6E0F0] rounded-xl overflow-hidden">
                {backups.map((b) => (
                  <div
                    key={b.filename}
                    className="px-4 py-2.5 bg-white flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-[#1F1B29] truncate">{b.filename}</div>
                      <div className="text-[11px] text-[#7C738F] tabular-nums">
                        {new Date(b.createdAt).toLocaleString()} · {(b.size / 1024).toFixed(1)} KB
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={restoringFile === b.filename}
                      onClick={async () => {
                        setRestoringFile(b.filename);
                        try {
                          await onRestoreBackup(b.filename);
                        } finally {
                          setRestoringFile(null);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#F3EEFE] hover:bg-[#6D28D9] text-[#5B21B6] hover:text-white font-semibold transition-colors cursor-pointer shrink-0"
                    >
                      <ArchiveRestore className="w-3.5 h-3.5" />
                      {restoringFile === b.filename ? 'Restoring...' : 'Restore'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Responsive Breakpoints */}
          <section className="pt-5 border-t border-[#F0EBF8] space-y-3">
            <h3 className="text-sm font-bold text-[#1F1B29]">Project Breakpoints (px)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(['desktop', 'laptop', 'tablet', 'mobile'] as const).map((bp) => (
                <label key={bp} className="block">
                  <span className="text-xs text-[#5D556E] capitalize">{bp}</span>
                  <input
                    type="number"
                    min={320}
                    max={1920}
                    value={project.breakpoints[bp]}
                    onChange={(e) =>
                      onUpdateProjectBreakpoints({
                        ...project.breakpoints,
                        [bp]: Number(e.target.value) || project.breakpoints[bp],
                      })
                    }
                    className="mt-1 w-full px-2.5 py-1.5 text-xs font-mono tabular-nums border border-[#DDD5EA] rounded-lg"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* Editor & Export Preferences */}
          <section className="pt-5 border-t border-[#F0EBF8] space-y-3 text-xs">
            <h3 className="text-sm font-bold text-[#1F1B29]">Editor & Export Preferences</h3>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-[#1F1B29]">Auto-save edits to local project.json</span>
              <input
                type="checkbox"
                checked={settings.autoSave}
                onChange={(e) => onUpdateSettings({ ...settings, autoSave: e.target.checked })}
                className="accent-[#6D28D9]"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-[#1F1B29]">Show element guides on visual canvas</span>
              <input
                type="checkbox"
                checked={settings.showOutlines}
                onChange={(e) => onUpdateSettings({ ...settings, showOutlines: e.target.checked })}
                className="accent-[#6D28D9]"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-[#1F1B29]">Include HTML comments in exported ZIP</span>
              <input
                type="checkbox"
                checked={settings.exportIncludeComments}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, exportIncludeComments: e.target.checked })
                }
                className="accent-[#6D28D9]"
              />
            </label>
          </section>
        </div>

        <div className="px-6 py-3.5 border-t border-[#F0EBF8] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
