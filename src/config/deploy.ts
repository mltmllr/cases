/**
 * Deploy target: the only place for domain and base path.
 *
 * GitHub Pages: https://mltmllr.github.io/dev-portfolio/
 * The repository name and the base path must match. To rename the repository,
 * change `base` here and the `--base` flag in .github/workflows/*.yml.
 * `indexable: false` keeps search engines out (noindex, robots.txt Disallow).
 */
export const target = {
  site: 'https://mltmllr.github.io',
  base: '/dev-portfolio',
  indexable: false,
} as const;

/** Joins a path to the base path: `joinBase('/dev-portfolio', '/projects/x/')` → `/dev-portfolio/projects/x/`. */
export function joinBase(base: string, path = '/'): string {
  const b = base.replace(/\/+$/, '');
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${b}${p}`;
}
