/**
 * Checks the built dist/ folder. Skipped without `npm run build`.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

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

const casePages = ['gtm-ai-toolkit', 'ga4-property-auditor', 'datalayer-spec-validator'];

test('Home: AI transparency, four case cards with the agent OS last', { skip }, () => {
  const html = read('index.html');
  assert.match(html, /Analytics Engineering/);
  assert.match(html, /Development portfolio of Malte Möller/);
  assert.match(html, /I am not a software developer by training/);
  assert.match(html, /id="how-built"/);
  assert.match(html, /Custom Agentic OS/);
  const cards = [...main(html).matchAll(/<article class="project-card[\s\S]*?<h3 class="project-name">([^<]+)<\/h3>/g)].map((m) => m[1]);
  assert.deepEqual(cards, ['GTM AI Toolkit', 'GA4 Property Auditor', 'DataLayer Spec Validator', 'Custom Agent OS']);
  for (const p of [...casePages, 'custom-agent-os']) assert.match(html, new RegExp(`href="/dev-portfolio/projects/${p}/"`));
});

test('No agentUnit name anywhere on the site', { skip }, () => {
  for (const f of walk(dist).filter((f) => /\.(html|xml|txt|css|js)$/.test(f))) {
    assert.doesNotMatch(readFileSync(f, 'utf8'), /agentunit|Private Research Lab|Invite only|Closed beta/i, path.relative(dist, f));
  }
  assert.ok(!existsSync(path.join(dist, 'projects', 'agentunit-os')));
});

test('Footer: confidential note on every page', { skip }, () => {
  for (const f of walk(dist).filter((f) => f.endsWith('.html'))) {
    assert.match(readFileSync(f, 'utf8'), /Confidential &middot; Non-public|Confidential · Non-public/, path.relative(dist, f));
  }
});

test('Dot background as on the case pages (dots-b) on every page', { skip }, () => {
  for (const f of walk(dist).filter((f) => f.endsWith('.html'))) {
    assert.match(readFileSync(f, 'utf8'), /<body class="site-dots dots-b">/, path.relative(dist, f));
  }
});

test('Custom Agent OS case: renamed, in production, encrypted LLM, built this site', { skip }, () => {
  const html = read('projects/custom-agent-os/index.html');
  assert.match(html, /<h1>Custom Agent <span[^>]*>OS<\/span><\/h1>/);
  assert.match(html, /In Production &middot; Personal Use|In Production · Personal Use/);
  const m = main(html);
  for (const t of ['Ownership', 'Control', 'Replaceability', 'Transparency']) assert.match(m, new RegExp(`<h3[^>]*>${t}</h3>`));
  assert.match(m, /Confidential AI for sensitive work/);
  assert.match(m, /encrypted LLM/);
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
});

test('No client names or tracking IDs on the site', { skip }, () => {
  for (const f of walk(dist).filter((f) => /\.(html|xml|txt)$/.test(f))) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /\bVHV\b|TomRockets|tomrockets|GTM-[A-Z0-9]{6,}|G-[A-Z0-9]{8,}|interne_suche|ProtonDrive/, path.relative(dist, f));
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
  assert.match(read('robots.txt'), /https:\/\/mltmllr\.github\.io\/dev-portfolio\/sitemap-index\.xml/);
  const sm = read('sitemap-0.xml');
  for (const p of ['custom-agent-os', ...casePages]) assert.match(sm, new RegExp(`dev-portfolio/projects/${p}/`));
});
