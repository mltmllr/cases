/**
 * Checks the built dist/ folder. Skipped without `npm run build`.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { target } from '../src/config/deploy.ts';

const dist = path.resolve('dist');
const skip = existsSync(dist) ? false : 'dist/ missing (run npm run build first)';
const read = (file: string) => readFileSync(path.join(dist, file), 'utf8');
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const f = path.join(dir, n);
    return statSync(f).isDirectory() ? walk(f) : [f];
  });
const main = (html: string) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const text = (html: string) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');

const casePages = ['gtm-ai-toolkit', 'datalayer-spec-validator', 'ga4-property-auditor'];
const B = target.base;
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

test('Home: AI transparency, five colour-coded case cards in order', { skip }, () => {
  const html = read('index.html');
  assert.match(html, /Analytics Engineering/);
  assert.match(html, /AI Case Studies by Malte Möller/);
  assert.match(html, /<strong>Please note:<\/strong> I am not a software developer by training/);
  assert.doesNotMatch(html, /Development portfolio/i);
  assert.match(html, /id="how-built"/);
  assert.match(html, /Custom Agentic OS/);
  const cards = [...main(html).matchAll(/<article class="project-card[\s\S]*?<h3 class="project-name">([^<]+)<\/h3>/g)].map((m) => m[1]);
  assert.deepEqual(cards, ['GTM AI Toolkit', 'DataLayer Spec Validator', 'GA4 Property Auditor', 'SVG Dashboard Charts', 'Custom Agent OS']);
  const tones = [...main(html).matchAll(/<article class="project-card[^"]*tone-([a-z]+)/g)].map((m) => m[1]);
  assert.deepEqual(tones, ['copper', 'violet', 'sono', 'crimson', 'sky']);
  for (const p of [...casePages, 'svg-dashboard-charts', 'custom-agent-os']) assert.match(html, new RegExp(`href="${esc(B)}/projects/${p}/"`));
});

test('No agentUnit name anywhere on the site', { skip }, () => {
  for (const f of walk(dist).filter((f) => /\.(html|xml|txt|css|js)$/.test(f))) {
    assert.doesNotMatch(readFileSync(f, 'utf8'), /agentunit|Private Research Lab|Invite only|Closed beta/i, path.relative(dist, f));
  }
  assert.ok(!existsSync(path.join(dist, 'projects', 'agentunit-os')));
});

test('Footer: confidential note on every page', { skip }, () => {
  for (const f of walk(dist).filter((f) => f.endsWith('.html'))) {
    const h = readFileSync(f, 'utf8');
    assert.match(h, /Confidential &middot; Non-public|Confidential · Non-public/, path.relative(dist, f));
    assert.match(h, /AI Case Studies (&middot;|·) Built with AI coding agents/, path.relative(dist, f));
  }
});

test('Dot background as on the case pages (dots-b) on every page', { skip }, () => {
  for (const f of walk(dist).filter((f) => f.endsWith('.html'))) {
    assert.match(readFileSync(f, 'utf8'), /<body class="site-dots dots-b( tone-[a-z]+)?">/, path.relative(dist, f));
  }
});

test('Custom Agent OS case: renamed, in production, confidential LLM, built this site', { skip }, () => {
  const html = read('projects/custom-agent-os/index.html');
  assert.match(html, /<h1>Custom Agent <span[^>]*>OS<\/span><\/h1>/);
  assert.match(html, /In Production &middot; Personal Use|In Production · Personal Use/);
  const m = main(html);
  for (const t of ['Ownership', 'Control', 'Replaceability', 'Transparency']) assert.match(m, new RegExp(`<h3[^>]*>${t}</h3>`));
  assert.match(m, /Confidential AI for sensitive work/);
  assert.match(m, /confidential computing/);
  assert.match(m, /remote attestation/);
  assert.doesNotMatch(m, /an encrypted LLM|encrypted model/);
  assert.match(html, /<body class="site-dots dots-b tone-sky">/);
  assert.match(m, /This website was built with it/);
  assert.doesNotMatch(m, /<form\b|au-btn-primary/);
});

test('Tool cases: all sections present', { skip }, () => {
  for (const p of casePages) {
    const m = main(read(`projects/${p}/index.html`));
    for (const id of ['problem', 'features', 'how-it-works', 'engineering', 'facts', 'status']) assert.match(m, new RegExp(`id="${id}"`), `${p}#${id}`);
    assert.ok((m.match(/class="flow-step/g) ?? []).length >= 5, `${p} flow`);
    assert.match(m, /au-status-dot-warning/, `${p} orange badge dot`);
    assert.doesNotMatch(m, /<span class="k">Repository<\/span>|repository is private|Next case study\./i, p);
  }
  const dl = main(read('projects/datalayer-spec-validator/index.html'));
  assert.match(dl, /No more alignment rounds/);
  assert.match(dl, /end-to-end tests/);
  assert.doesNotMatch(dl, /Shopware|WordPress|Platforms tested|<span class="k">Events<\/span>/);
  assert.match(main(read('projects/gtm-ai-toolkit/index.html')), /browser add-on/i);
  const ga4 = main(read('projects/ga4-property-auditor/index.html'));
  assert.match(ga4, /hosting optional/);
  assert.match(read('projects/ga4-property-auditor/index.html'), /In development · Study/);
  assert.match(dl, /Developers validate their own implementation/);
  const tone = { 'gtm-ai-toolkit': 'copper', 'datalayer-spec-validator': 'violet', 'ga4-property-auditor': 'sono' } as const;
  for (const p of casePages) assert.match(read(`projects/${p}/index.html`), new RegExp(`<body class="site-dots dots-b tone-${tone[p as keyof typeof tone]}">`), p);
  const order = [...casePages, 'svg-dashboard-charts', 'custom-agent-os'];
  for (let i = 0; i < 4; i++) assert.match(main(read(`projects/${order[i]}/index.html`)), new RegExp(`href="${esc(B)}/projects/${order[i + 1]}/"[^>]*>Next:`), `${order[i]} next`);
});

test('SVG Dashboard Charts case: all 15 chart containers and the chart script', { skip }, () => {
  const html = read('projects/svg-dashboard-charts/index.html');
  const ids = ['commitBarChart', 'areaChart', 'donutChart', 'trendChart', 'ganttChart', 'radarChart', 'stackedBarChart', 'heatmapChart', 'sortedHeatmapChart', 'continuousHeatmapChart', 'horizonChart', 'barcodeChart', 'candlestickChart', 'sortedGroupsChart', 'arcDiagramChart'];
  for (const id of ids) assert.match(html, new RegExp(`<div id="${id}"></div>`), id);
  assert.equal((html.match(/class="chart-container/g) ?? []).length, 15);
  assert.match(html, /illustrative demo data/);
  assert.match(html, /<body class="site-dots dots-b tone-crimson">/);
  const scripts = [...html.matchAll(/<script type="module" src="([^"]+)"/g)].map((m) => m[1]);
  const js = scripts.map((s) => readFileSync(path.join(dist, s.replace(B, '')), 'utf8')).join('\n') + [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  for (const id of ids) assert.ok(js.includes(id), `script renders ${id}`);
});

test('No client names or tracking IDs on the site', { skip }, () => {
  for (const f of walk(dist).filter((f) => /\.(html|xml|txt|js)$/.test(f))) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /\bVHV\b|vhv-|TomRockets|tomrockets|GTM-[A-Z0-9]{6,}|\bG-[A-Z0-9]{8,}|interne_suche|ProtonDrive/, path.relative(dist, f));
  }
});

test('Every page carries noindex, nofollow', { skip }, () => {
  const pages = walk(dist).filter((f) => f.endsWith('.html'));
  assert.ok(pages.length >= 6);
  for (const f of pages) {
    const html = readFileSync(f, 'utf8');
    assert.match(html, /<meta name="robots" content="noindex, nofollow"/, path.relative(dist, f));
    assert.match(html, /<meta name="googlebot" content="noindex, nofollow"/, path.relative(dist, f));
  }
});

test('robots.txt and sitemap use the base path', { skip }, () => {
  assert.match(read('robots.txt'), /Disallow: \//);
  assert.match(read('robots.txt'), new RegExp(`https://mltmllr\\.github\\.io${esc(B)}/sitemap-index\\.xml`));
  const sm = read('sitemap-0.xml');
  for (const p of ['custom-agent-os', 'svg-dashboard-charts', ...casePages]) assert.match(sm, new RegExp(`${esc(B)}/projects/${p}/`));
});
