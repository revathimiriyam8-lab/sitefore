import express from 'express';
import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import { createServer as createViteServer } from 'vite';
import {
  generateDefaultFaviconSvg,
  generateExportReadme,
  generatePageHtml,
  generateProjectCss,
  generateProjectJs,
} from './src/engine/codeGenerator.ts';
import { collectElementImages, countTreeElements } from './src/engine/treeOps.ts';
import { WEBSITE_TEMPLATES } from './src/data/templates.ts';
import { ProjectAsset, ProjectBackup, ProjectSummary, SiteProject } from './src/types/siteforge.ts';

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const PROJECTS_DIR = path.resolve(ROOT_DIR, 'SiteForgeProjects');
const BUILTIN_IMAGES_DIR = path.resolve(ROOT_DIR, 'src', 'assets', 'images');

const SLUG_RE = /^[a-zA-Z0-9_-]{1,64}$/;
const SAFE_FILE_RE = /^[a-zA-Z0-9._-]{1,120}$/;
const ALLOWED_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

function ensureDir(dirPath: string) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function resolveConfined(baseDir: string, ...segments: string[]): string {
  const normalizedBase = path.resolve(baseDir);
  const resolved = path.resolve(normalizedBase, ...segments);
  if (!resolved.startsWith(normalizedBase + path.sep)) {
    throw new Error('Invalid file path');
  }
  return resolved;
}

function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || `project-${Date.now().toString(36)}`;
}

function validateSlug(slug: string): string {
  if (!slug || !SLUG_RE.test(slug) || slug.includes('..')) {
    throw new Error('Invalid project identifier');
  }
  return slug;
}

function validateFilename(filename: string): string {
  if (!filename || !SAFE_FILE_RE.test(filename) || filename.includes('..') || filename.startsWith('.')) {
    throw new Error('Invalid filename');
  }
  return filename;
}

function getProjectPaths(slug: string) {
  const validSlug = validateSlug(slug);
  const dir = resolveConfined(PROJECTS_DIR, validSlug);
  return {
    slug: validSlug,
    dir,
    jsonFile: resolveConfined(dir, 'project.json'),
    assetsDir: resolveConfined(dir, 'assets'),
    backupsDir: resolveConfined(dir, 'backups'),
    exportsDir: resolveConfined(dir, 'exports'),
  };
}

function isValidProjectShape(data: unknown): data is SiteProject {
  if (!data || typeof data !== 'object') return false;
  const p = data as Partial<SiteProject>;
  return (
    typeof p.name === 'string' &&
    p.name.trim().length > 0 &&
    Array.isArray(p.pages) &&
    p.pages.length > 0 &&
    typeof p.theme === 'object' &&
    p.theme !== null
  );
}

function writeProjectToDisk(project: SiteProject) {
  const paths = getProjectPaths(project.slug);
  ensureDir(paths.dir);
  ensureDir(paths.assetsDir);
  ensureDir(paths.backupsDir);
  ensureDir(paths.exportsDir);
  const payload = JSON.stringify(project, null, 2);
  fs.writeFileSync(paths.jsonFile, payload, 'utf-8');
}

function readProjectFromDisk(slug: string): SiteProject | null {
  const paths = getProjectPaths(slug);
  if (!fs.existsSync(paths.jsonFile)) return null;
  const raw = fs.readFileSync(paths.jsonFile, 'utf-8');
  const parsed = JSON.parse(raw);
  if (!isValidProjectShape(parsed)) return null;
  return parsed;
}

function listProjectBackups(slug: string): ProjectBackup[] {
  const paths = getProjectPaths(slug);
  if (!fs.existsSync(paths.backupsDir)) return [];
  return fs
    .readdirSync(paths.backupsDir)
    .filter((f) => f.endsWith('.json') && SAFE_FILE_RE.test(f))
    .map((filename) => {
      const full = resolveConfined(paths.backupsDir, filename);
      const stat = fs.statSync(full);
      return {
        filename,
        createdAt: stat.mtime.toISOString(),
        size: stat.size,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function seedStarterProjectsIfEmpty() {
  ensureDir(PROJECTS_DIR);
  const existing = fs
    .readdirSync(PROJECTS_DIR)
    .filter((entry) => fs.existsSync(path.join(PROJECTS_DIR, entry, 'project.json')));
  if (existing.length > 0) return;

  const portfolioTpl = WEBSITE_TEMPLATES.find((t) => t.id === 'portfolio');
  const productTpl = WEBSITE_TEMPLATES.find((t) => t.id === 'product');

  if (portfolioTpl) {
    const p1 = portfolioTpl.createProject('Clara Vance Studio', 'clara-vance-studio');
    writeProjectToDisk(p1);
  }
  if (productTpl) {
    const p2 = productTpl.createProject('Auralis One Launch', 'auralis-one-launch');
    writeProjectToDisk(p2);
  }
}

async function startServer() {
  seedStarterProjectsIfEmpty();

  const app = express();
  app.use(express.json({ limit: '12mb' }));

  // 1. List local projects
  app.get('/api/projects', (_req, res) => {
    try {
      ensureDir(PROJECTS_DIR);
      const entries = fs.readdirSync(PROJECTS_DIR, { withFileTypes: true });
      const summaries: ProjectSummary[] = [];

      for (const entry of entries) {
        if (!entry.isDirectory() || !SLUG_RE.test(entry.name)) continue;
        try {
          const project = readProjectFromDisk(entry.name);
          if (!project) continue;
          const elementCount = project.pages.reduce(
            (sum, pg) => sum + countTreeElements(pg.elements),
            0
          );
          const allImages = project.pages.flatMap((pg) => collectElementImages(pg.elements));
          const backups = listProjectBackups(entry.name);

          summaries.push({
            slug: project.slug,
            name: project.name,
            description: project.description || '',
            templateId: project.templateId,
            pageCount: project.pages.length,
            elementCount,
            assetCount: (project.assets || []).length,
            backupCount: backups.length,
            createdAt: project.createdAt,
            updatedAt: project.updatedAt,
            previewImage: allImages[0],
          });
        } catch {
          // Skip malformed project directories cleanly
        }
      }

      summaries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      res.json({ projects: summaries, storageDir: 'SiteForgeProjects/' });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // 2. Create project (blank or from template)
  app.post('/api/projects', (req, res) => {
    try {
      const { name, description, templateId } = req.body || {};
      const cleanName = typeof name === 'string' && name.trim() ? name.trim().slice(0, 80) : 'Untitled Site';
      let slug = slugify(cleanName);
      let suffix = 2;
      while (fs.existsSync(path.join(PROJECTS_DIR, slug))) {
        slug = `${slugify(cleanName)}-${suffix++}`;
      }

      const template = WEBSITE_TEMPLATES.find((t) => t.id === templateId) || WEBSITE_TEMPLATES[0];
      const project = template.createProject(cleanName, slug);
      if (typeof description === 'string' && description.trim()) {
        project.description = description.trim().slice(0, 240);
      }
      writeProjectToDisk(project);
      res.status(201).json({ project });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // 3. Import project from JSON
  app.post('/api/projects/import', (req, res) => {
    try {
      const incoming = req.body?.project ?? req.body;
      if (!isValidProjectShape(incoming)) {
        return res.status(400).json({ error: 'Invalid SiteForge project JSON structure.' });
      }
      const baseSlug = slugify(incoming.slug || incoming.name);
      let slug = baseSlug;
      let suffix = 2;
      while (fs.existsSync(path.join(PROJECTS_DIR, slug))) {
        slug = `${baseSlug}-${suffix++}`;
      }
      const now = new Date().toISOString();
      const imported: SiteProject = {
        ...incoming,
        slug,
        createdAt: incoming.createdAt || now,
        updatedAt: now,
        assets: Array.isArray(incoming.assets) ? incoming.assets : [],
        customComponents: Array.isArray(incoming.customComponents) ? incoming.customComponents : [],
      };
      writeProjectToDisk(imported);
      res.status(201).json({ project: imported });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // 4. Get single project + backups
  app.get('/api/projects/:slug', (req, res) => {
    try {
      const slug = validateSlug(req.params.slug);
      const project = readProjectFromDisk(slug);
      if (!project) return res.status(404).json({ error: 'Project not found' });
      const backups = listProjectBackups(slug);
      res.json({ project, backups });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // 5. Save project JSON
  app.put('/api/projects/:slug', (req, res) => {
    try {
      const slug = validateSlug(req.params.slug);
      const incoming = req.body?.project ?? req.body;
      if (!isValidProjectShape(incoming)) {
        return res.status(400).json({ error: 'Invalid project payload' });
      }
      const updated: SiteProject = {
        ...incoming,
        slug,
        updatedAt: new Date().toISOString(),
      };
      writeProjectToDisk(updated);
      res.json({ project: updated });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // 6. Duplicate project
  app.post('/api/projects/:slug/duplicate', (req, res) => {
    try {
      const slug = validateSlug(req.params.slug);
      const source = readProjectFromDisk(slug);
      if (!source) return res.status(404).json({ error: 'Project not found' });

      const baseName = `${source.name} Copy`;
      let newSlug = slugify(baseName);
      let suffix = 2;
      while (fs.existsSync(path.join(PROJECTS_DIR, newSlug))) {
        newSlug = `${slugify(baseName)}-${suffix++}`;
      }

      const srcPaths = getProjectPaths(slug);
      const dstPaths = getProjectPaths(newSlug);
      ensureDir(dstPaths.dir);
      ensureDir(dstPaths.assetsDir);
      ensureDir(dstPaths.backupsDir);
      ensureDir(dstPaths.exportsDir);

      if (fs.existsSync(srcPaths.assetsDir)) {
        fs.cpSync(srcPaths.assetsDir, dstPaths.assetsDir, { recursive: true });
      }

      const now = new Date().toISOString();
      const updatedAssets = (source.assets || []).map((a) => ({
        ...a,
        url: `/api/projects/${newSlug}/assets/${a.filename}`,
      }));

      const rawStr = JSON.stringify({
        ...source,
        slug: newSlug,
        name: baseName,
        createdAt: now,
        updatedAt: now,
        assets: updatedAssets,
      }).replaceAll(`/api/projects/${slug}/assets/`, `/api/projects/${newSlug}/assets/`);

      const duplicated: SiteProject = JSON.parse(rawStr);
      writeProjectToDisk(duplicated);
      res.status(201).json({ project: duplicated });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // 7. Rename project
  app.post('/api/projects/:slug/rename', (req, res) => {
    try {
      const slug = validateSlug(req.params.slug);
      const newName = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 80) : '';
      if (!newName) return res.status(400).json({ error: 'Project name is required' });
      const project = readProjectFromDisk(slug);
      if (!project) return res.status(404).json({ error: 'Project not found' });

      project.name = newName;
      project.updatedAt = new Date().toISOString();
      writeProjectToDisk(project);
      res.json({ project });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // 8. Delete project
  app.delete('/api/projects/:slug', (req, res) => {
    try {
      const paths = getProjectPaths(req.params.slug);
      if (!fs.existsSync(paths.dir)) return res.status(404).json({ error: 'Project not found' });
      fs.rmSync(paths.dir, { recursive: true, force: true });
      res.json({ deleted: true });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // 9. Create Backup Snapshot
  app.post('/api/projects/:slug/backup', (req, res) => {
    try {
      const paths = getProjectPaths(req.params.slug);
      const project = readProjectFromDisk(paths.slug);
      if (!project) return res.status(404).json({ error: 'Project not found' });
      ensureDir(paths.backupsDir);
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `backup-${stamp}.json`;
      const backupPath = resolveConfined(paths.backupsDir, filename);
      fs.writeFileSync(backupPath, JSON.stringify(project, null, 2), 'utf-8');
      res.status(201).json({ backups: listProjectBackups(paths.slug) });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // 10. Restore Backup Snapshot
  app.post('/api/projects/:slug/restore', (req, res) => {
    try {
      const paths = getProjectPaths(req.params.slug);
      const filename = validateFilename(String(req.body?.filename || ''));
      if (!filename.endsWith('.json')) {
        return res.status(400).json({ error: 'Invalid backup file' });
      }
      const backupPath = resolveConfined(paths.backupsDir, filename);
      if (!fs.existsSync(backupPath)) return res.status(404).json({ error: 'Backup not found' });

      const restored = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));
      if (!isValidProjectShape(restored)) {
        return res.status(400).json({ error: 'Backup file is corrupted' });
      }
      restored.slug = paths.slug;
      restored.updatedAt = new Date().toISOString();
      writeProjectToDisk(restored);
      res.json({ project: restored, backups: listProjectBackups(paths.slug) });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // 11. Upload local image asset
  app.post('/api/projects/:slug/assets', (req, res) => {
    try {
      const paths = getProjectPaths(req.params.slug);
      const project = readProjectFromDisk(paths.slug);
      if (!project) return res.status(404).json({ error: 'Project not found' });

      const { name, dataUrl } = req.body || {};
      if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
        return res.status(400).json({ error: 'Please upload a valid image file (PNG, JPG, WebP, GIF).' });
      }

      const match = dataUrl.match(/^data:(image\/(png|jpeg|jpg|webp|gif));base64,(.+)$/i);
      if (!match) {
        return res.status(400).json({ error: 'Unsupported image format. Use PNG, JPG, WebP, or GIF.' });
      }

      const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
      const extMap: Record<string, string> = {
        'image/png': '.png',
        'image/jpeg': '.jpg',
        'image/webp': '.webp',
        'image/gif': '.gif',
      };
      const ext = extMap[mimeType];
      const buffer = Buffer.from(match[3], 'base64');
      if (buffer.length > 5 * 1024 * 1024) {
        return res.status(413).json({ error: 'Image exceeds 5 MB limit.' });
      }

      const baseLabel = slugify(
        typeof name === 'string' ? name.replace(/\.[^.]+$/, '') : 'asset'
      ).slice(0, 40);
      const filename = `${baseLabel}-${Date.now().toString(36)}${ext}`;
      ensureDir(paths.assetsDir);
      const filePath = resolveConfined(paths.assetsDir, filename);
      fs.writeFileSync(filePath, buffer);

      const asset: ProjectAsset = {
        id: `ast_${Date.now().toString(36)}`,
        name: typeof name === 'string' && name.trim() ? name.trim().slice(0, 80) : filename,
        filename,
        url: `/api/projects/${paths.slug}/assets/${filename}`,
        mimeType,
        size: buffer.length,
        uploadedAt: new Date().toISOString(),
      };

      project.assets = [asset, ...(project.assets || [])];
      project.updatedAt = new Date().toISOString();
      writeProjectToDisk(project);
      res.status(201).json({ asset, project });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // 12. Serve local project asset safely
  app.get('/api/projects/:slug/assets/:filename', (req, res) => {
    try {
      const paths = getProjectPaths(req.params.slug);
      const filename = validateFilename(req.params.filename);
      const ext = path.extname(filename).toLowerCase();
      if (!ALLOWED_IMAGE_EXTS.has(ext)) {
        return res.status(403).json({ error: 'Unsupported asset type' });
      }
      const filePath = resolveConfined(paths.assetsDir, filename);
      if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Asset not found' });

      res.setHeader('Content-Type', MIME_BY_EXT[ext] || 'application/octet-stream');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self'");
      res.sendFile(filePath);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // 13. Rename asset display name
  app.patch('/api/projects/:slug/assets/:filename', (req, res) => {
    try {
      const paths = getProjectPaths(req.params.slug);
      const filename = validateFilename(req.params.filename);
      const newDisplayName = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 80) : '';
      if (!newDisplayName) return res.status(400).json({ error: 'Asset name required' });

      const project = readProjectFromDisk(paths.slug);
      if (!project) return res.status(404).json({ error: 'Project not found' });

      project.assets = (project.assets || []).map((a) =>
        a.filename === filename ? { ...a, name: newDisplayName } : a
      );
      project.updatedAt = new Date().toISOString();
      writeProjectToDisk(project);
      res.json({ project });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // 14. Delete asset
  app.delete('/api/projects/:slug/assets/:filename', (req, res) => {
    try {
      const paths = getProjectPaths(req.params.slug);
      const filename = validateFilename(req.params.filename);
      const filePath = resolveConfined(paths.assetsDir, filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      const project = readProjectFromDisk(paths.slug);
      if (project) {
        project.assets = (project.assets || []).filter((a) => a.filename !== filename);
        project.updatedAt = new Date().toISOString();
        writeProjectToDisk(project);
      }
      res.json({ deleted: true, project });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // 15. Export standalone ZIP website archive
  app.post('/api/projects/:slug/export-zip', async (req, res) => {
    try {
      const paths = getProjectPaths(req.params.slug);
      const incoming = req.body?.project;
      const project = isValidProjectShape(incoming) ? incoming : readProjectFromDisk(paths.slug);
      if (!project) return res.status(404).json({ error: 'Project not found' });

      const includeComments = req.body?.includeComments !== false;
      const zip = new JSZip();
      const rootFolder = zip.folder('website-export')!;
      const pagesFolder = rootFolder.folder('pages')!;
      const cssFolder = rootFolder.folder('css')!;
      const jsFolder = rootFolder.folder('js')!;
      const imagesFolder = rootFolder.folder('assets')!.folder('images')!;
      const iconsFolder = rootFolder.folder('assets')!.folder('icons')!;

      // Collect and bundle all referenced images (both project uploads and built-in template images)
      const assetPathMap: Record<string, string> = {};
      const referencedUrls = Array.from(
        new Set(project.pages.flatMap((pg) => collectElementImages(pg.elements)))
      );

      for (const url of referencedUrls) {
        if (url.startsWith(`/api/projects/${paths.slug}/assets/`)) {
          const fname = path.basename(url);
          if (SAFE_FILE_RE.test(fname)) {
            const diskFile = resolveConfined(paths.assetsDir, fname);
            if (fs.existsSync(diskFile)) {
              imagesFolder.file(fname, fs.readFileSync(diskFile));
              assetPathMap[url] = `assets/images/${fname}`;
            }
          }
        } else if (url.startsWith('/src/assets/images/')) {
          const fname = path.basename(url);
          if (SAFE_FILE_RE.test(fname)) {
            const diskFile = resolveConfined(BUILTIN_IMAGES_DIR, fname);
            if (fs.existsSync(diskFile)) {
              imagesFolder.file(fname, fs.readFileSync(diskFile));
              assetPathMap[url] = `assets/images/${fname}`;
            }
          }
        }
      }

      // Also bundle any remaining uploaded assets from project folder
      if (fs.existsSync(paths.assetsDir)) {
        for (const fname of fs.readdirSync(paths.assetsDir)) {
          if (!SAFE_FILE_RE.test(fname)) continue;
          const ext = path.extname(fname).toLowerCase();
          if (!ALLOWED_IMAGE_EXTS.has(ext)) continue;
          const diskFile = resolveConfined(paths.assetsDir, fname);
          imagesFolder.file(fname, fs.readFileSync(diskFile));
          assetPathMap[`/api/projects/${paths.slug}/assets/${fname}`] = `assets/images/${fname}`;
        }
      }

      // Generate HTML pages
      project.pages.forEach((page, idx) => {
        const isHome = idx === 0 || page.slug === 'index';
        const html = generatePageHtml(project, page, {
          isHomePage: isHome,
          assetPathMap,
          includeComments,
        });
        if (isHome) {
          rootFolder.file('index.html', html);
        } else {
          const safeSlug = slugify(page.slug || page.name);
          pagesFolder.file(`${safeSlug}.html`, html);
        }
      });

      cssFolder.file('style.css', generateProjectCss(project));
      jsFolder.file('script.js', generateProjectJs(project, false));
      iconsFolder.file('favicon.svg', generateDefaultFaviconSvg(project.theme.primary));
      rootFolder.file('README.md', generateExportReadme(project));

      const zipBuffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });

      // Persist export archive locally inside SiteForgeProjects/<slug>/exports/
      ensureDir(paths.exportsDir);
      const exportName = `${paths.slug}-website-${Date.now()}.zip`;
      const exportPath = resolveConfined(paths.exportsDir, exportName);
      fs.writeFileSync(exportPath, zipBuffer);

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${paths.slug}-website.zip"`);
      res.send(zipBuffer);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // Mount Vite middleware in dev or serve static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SiteForge running locally on http://localhost:${PORT}`);
  });
}

startServer();
