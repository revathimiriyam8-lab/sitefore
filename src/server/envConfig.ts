import path from 'path';

export type NodeEnvMode = 'development' | 'production' | 'test';

export interface RuntimeConfig {
  port: number;
  nodeEnv: NodeEnvMode;
  rootDir: string;
  projectsDir: string;
  builtinImagesDir: string;
  maxBodyMb: number;
  geminiApiKeyConfigured: boolean;
}

const VALID_NODE_ENVS = new Set<NodeEnvMode>(['development', 'production', 'test']);

function parseBoundedInt(
  raw: string | undefined,
  fallback: number,
  min: number,
  max: number,
  name: string
): number {
  if (raw === undefined || raw.trim() === '') return fallback;
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new Error(`${name} must be an integer between ${min} and ${max}.`);
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    throw new Error(`${name} must be between ${min} and ${max}.`);
  }
  return parsed;
}

export function parseRuntimeConfig(
  env: Record<string, string | undefined> = process.env,
  rootDir = process.cwd()
): RuntimeConfig {
  const resolvedRoot = path.resolve(rootDir);
  const rawNodeEnv = (env.NODE_ENV || 'development').trim() as NodeEnvMode;
  if (!VALID_NODE_ENVS.has(rawNodeEnv)) {
    throw new Error('NODE_ENV must be one of development, production, or test.');
  }

  const port = parseBoundedInt(env.PORT, 3000, 1, 65535, 'PORT');
  const maxBodyMb = parseBoundedInt(env.SITEFORGE_MAX_BODY_MB, 12, 1, 100, 'SITEFORGE_MAX_BODY_MB');

  const rawProjectsDir = env.SITEFORGE_PROJECTS_DIR?.trim();
  if (rawProjectsDir && rawProjectsDir.includes('\0')) {
    throw new Error('SITEFORGE_PROJECTS_DIR contains invalid characters.');
  }

  const projectsDir = rawProjectsDir
    ? path.resolve(resolvedRoot, rawProjectsDir)
    : path.resolve(resolvedRoot, 'SiteForgeProjects');

  return {
    port,
    nodeEnv: rawNodeEnv,
    rootDir: resolvedRoot,
    projectsDir,
    builtinImagesDir: path.resolve(resolvedRoot, 'src', 'assets', 'images'),
    maxBodyMb,
    geminiApiKeyConfigured: Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim().length > 0),
  };
}
