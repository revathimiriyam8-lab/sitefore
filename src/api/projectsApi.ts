import { parseApiErrorMessage } from '../engine/apiErrors.ts';
import { ProjectAsset, ProjectBackup, ProjectSummary, SiteProject } from '../types/siteforge.ts';

async function handleJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(parseApiErrorMessage(data, res.status));
  }
  return data as T;
}

export async function listProjects(): Promise<{ projects: ProjectSummary[]; storageDir: string }> {
  const res = await fetch('/api/projects');
  return handleJson(res);
}

export async function createProject(payload: {
  name: string;
  description?: string;
  templateId?: string;
}): Promise<{ project: SiteProject }> {
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function loadProject(
  slug: string
): Promise<{ project: SiteProject; backups: ProjectBackup[] }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(slug)}`);
  return handleJson(res);
}

export async function saveProject(project: SiteProject): Promise<{ project: SiteProject }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(project.slug)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project }),
  });
  return handleJson(res);
}

export async function duplicateProject(slug: string): Promise<{ project: SiteProject }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(slug)}/duplicate`, {
    method: 'POST',
  });
  return handleJson(res);
}

export async function renameProject(slug: string, name: string): Promise<{ project: SiteProject }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(slug)}/rename`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  return handleJson(res);
}

export async function deleteProject(slug: string): Promise<{ deleted: boolean }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
  });
  return handleJson(res);
}

export async function importProjectJson(project: unknown): Promise<{ project: SiteProject }> {
  const res = await fetch('/api/projects/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project }),
  });
  return handleJson(res);
}

export async function createProjectBackup(slug: string): Promise<{ backups: ProjectBackup[] }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(slug)}/backup`, {
    method: 'POST',
  });
  return handleJson(res);
}

export async function restoreProjectBackup(
  slug: string,
  filename: string
): Promise<{ project: SiteProject; backups: ProjectBackup[] }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(slug)}/restore`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename }),
  });
  return handleJson(res);
}

export async function uploadProjectAsset(
  slug: string,
  name: string,
  dataUrl: string
): Promise<{ asset: ProjectAsset; project: SiteProject }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(slug)}/assets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, dataUrl }),
  });
  return handleJson(res);
}

export async function renameProjectAsset(
  slug: string,
  filename: string,
  name: string
): Promise<{ project: SiteProject }> {
  const res = await fetch(
    `/api/projects/${encodeURIComponent(slug)}/assets/${encodeURIComponent(filename)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    }
  );
  return handleJson(res);
}

export async function deleteProjectAsset(
  slug: string,
  filename: string
): Promise<{ deleted: boolean; project: SiteProject }> {
  const res = await fetch(
    `/api/projects/${encodeURIComponent(slug)}/assets/${encodeURIComponent(filename)}`,
    {
      method: 'DELETE',
    }
  );
  return handleJson(res);
}

export async function downloadProjectZip(
  project: SiteProject,
  includeComments = true
): Promise<void> {
  const res = await fetch(`/api/projects/${encodeURIComponent(project.slug)}/export-zip`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project, includeComments }),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(parseApiErrorMessage(errData, res.status));
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${project.slug}-website.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
