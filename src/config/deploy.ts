/**
 * Deploy target: the only place for domain and base path.
 *
 * GitHub Pages: https://mltmllr.github.io/case-studies/
 * The base path must match the repository name. The deploy workflow sets SITE_BASE
 * from the repository name, so a renamed repository only needs a new deploy run.
 * Without SITE_BASE (local builds, tests) the default below applies.
 * `indexable: false` keeps search engines out (noindex, robots.txt Disallow).
 */
const DEFAULT_BASE = '/case-studies';

function normalizeBase(value: string | undefined): string {
  const v = (value ?? '').trim();
  if (!v) return DEFAULT_BASE;
  if (!/^\/[A-Za-z0-9._-]+$/.test(v)) throw new Error(`SITE_BASE must look like /repo-name, got "${v}"`);
  return v;
}

export const target = {
  site: 'https://mltmllr.github.io',
  base: normalizeBase(typeof process !== 'undefined' ? process.env.SITE_BASE : undefined),
  indexable: false,
} as const;

/** Joins a path to the base path: `joinBase('/case-studies', '/projects/x/')` → `/case-studies/projects/x/`. */
export function joinBase(base: string, path = '/'): string {
  const b = base.replace(/\/+$/, '');
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${b}${p}`;
}

export { DEFAULT_BASE, normalizeBase };
