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

const order = ['consent-tracking-audits', ...casePages, 'svg-dashboard-charts', 'custom-agent-os'];

test('Home: hero, AI transparency, six colour-coded case cards in order', { skip }, () => {
  const html = read('index.html');
  assert.match(html, /<h1>AI Tools for <span class="accent">Digital Analytics<\/span><\/h1>/);
  assert.match(html, /<p class="hero-sub"[^>]*>I design tools and workflows that help digital analytics teams find tracking and consent issues, check data layer implementations, and make QA repeatable\.<\/p>/);
  assert.match(html, /<p class="hero-sub"[^>]*>AI coding agents build the tools to my specifications\. I test the results and decide what ships\.<\/p>/);
  assert.doesNotMatch(html, /Tools, workflows and systems I designed|analytics consultant, not a software developer|I design, specify and validate tools/);
  assert.doesNotMatch(html, /AI Case Studies by Malte Möller|hero-credit/);
  assert.match(html, /Built with AI coding agents/);
  assert.match(main(html), /Content Security Policy \(CSP\), confidential computing \(Privatemode integration in development\)<\/span>/);
  assert.doesNotMatch(html, /Development portfolio/i);
  assert.match(html, /id="how-built"/);
  assert.match(html, /tracking and consent implementations at scale/);
  const cards = [...main(html).matchAll(/<article class="project-card[\s\S]*?<h3 class="project-name">([^<]+)<\/h3>/g)].map((m) => m[1]);
  assert.deepEqual(cards, ['AI-Assisted Consent &amp; Tracking Audits', 'GTM AI Toolkit', 'DataLayer Spec Validator', 'GA4 Property Auditor', 'SVG Dashboard Charts', 'Custom Agent OS']);
  const tones = [...main(html).matchAll(/<article class="project-card[^"]*tone-([a-z]+)/g)].map((m) => m[1]);
  assert.deepEqual(tones, ['rose', 'copper', 'violet', 'sono', 'crimson', 'sky']);
  assert.equal((main(html).match(/<article class="project-card[\s\S]*?<span class="au-status-dot t-dot"/g) ?? []).length, 6, 'all card dots in the case colour');
  assert.doesNotMatch(html, /au-status-dot-warning/);
  for (const t of ['Model Context Protocol SDK', 'Google Cloud', 'Transparency and Consent Framework \\(TCF\\)', 'Firecrawl, Screaming Frog SEO Spider, headless Chromium', 'GitHub Actions, pm2, nginx']) assert.match(main(html), new RegExp(t), `stack: ${t}`);
  const badges = [...main(html).matchAll(/<article class="project-card[\s\S]*?<span class="au-badge[^>]*>[\s\S]*?<\/span>\s*([^<]+?)\s*<\/span>/g)].map((m) => m[1].replace(/&middot;/g, '·'));
  assert.deepEqual(badges, ['Agent workflow · Used in client projects', 'MCP server · MVP', 'Web app · v1.1', 'Web app · In development', 'Demo', 'Agent system · In production (personal use)']);
  assert.match(html, /Consent and tracking audits at scale/);
  assert.match(html, /tracking implementations and delivers its findings as ready-to-work developer tickets in an on-brand report\./);
  assert.match(html, /Personal multi-agent system/);
  assert.match(html, /A personal multi-agent system: a team of AI agents working under my rules and approvals\. This website was built with it\./);
  assert.match(html, /with results exported as a Markdown audit log to the project repository/);
  for (const p of order) assert.match(html, new RegExp(`href="${esc(B)}/projects/${p}/"`));
});

test('Menu and footer list the cases in the new order; no case count, no old names', { skip }, () => {
  const labels = ['AI-Assisted Consent &amp; Tracking Audits', 'GTM AI Toolkit', 'DataLayer Spec Validator', 'GA4 Property Auditor', 'SVG Dashboard Charts', 'Custom Agent OS'];
  for (const f of walk(dist).filter((f) => f.endsWith('.html'))) {
    const h = readFileSync(f, 'utf8');
    const nav = h.slice(h.indexOf('<ul class="site-nav-links"'), h.indexOf('</ul>', h.indexOf('<ul class="site-nav-links"')));
    assert.deepEqual([...nav.matchAll(/<a [^>]*>([^<]+)<\/a>/g)].map((m) => m[1]).slice(1), labels, `${path.relative(dist, f)} menu`);
    const foot = h.slice(h.indexOf('<ul class="footer-links"'), h.indexOf('</ul>', h.indexOf('<ul class="footer-links"')));
    assert.deepEqual([...foot.matchAll(/<a [^>]*>([^<]+)<\/a>/g)].map((m) => m[1]), labels, `${path.relative(dist, f)} footer`);
    assert.doesNotMatch(h, /\b(five|six|seven|four|three|[3-7]) case studies/i, path.relative(dist, f));
    assert.doesNotMatch(h, /Custom Agentic OS|Sovereign Agent OS|In Production · Personal Use|In Production &middot; Personal Use/, path.relative(dist, f));
  }
});

test('No agentUnit name anywhere on the site', { skip }, () => {
  for (const f of walk(dist).filter((f) => /\.(html|xml|txt|css|js)$/.test(f))) {
    assert.doesNotMatch(readFileSync(f, 'utf8'), /agentunit|Private Research Lab|Invite only|Closed beta/i, path.relative(dist, f));
  }
  assert.ok(!existsSync(path.join(dist, 'projects', 'agentunit-os')));
});

test('Footer: not-indexed note on every page', { skip }, () => {
  for (const f of walk(dist).filter((f) => f.endsWith('.html'))) {
    const h = readFileSync(f, 'utf8');
    assert.match(h, /Not indexed (&middot;|·) Shared for job applications/, path.relative(dist, f));
    assert.doesNotMatch(h, /Confidential (&middot;|·) Non-public|For application purposes only/, path.relative(dist, f));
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
  assert.match(html, /Agent system (&middot;|·) In production \(personal use\)/);
  assert.match(html, /<h2 class="hero-h2">Personal multi-agent system<\/h2>/);
  const m = main(html);
  for (const t of ['Ownership', 'Control', 'Replaceability', 'Transparency']) assert.match(m, new RegExp(`<h3[^>]*>${t}</h3>`));
  assert.match(m, /Confidential AI for sensitive work/);
  assert.match(m, /confidential computing/);
  assert.match(m, /remote attestation/);
  assert.match(html, /<p class="hero-sub">[^<]*Confidential model routing via Privatemode is in development\.\s*<\/p>/);
  assert.match(html, /<meta name="description" content="[^"]*Confidential model routing via Privatemode is in development\."/);
  assert.match(m, /<strong>Today:<\/strong>/);
  assert.match(m, /<strong>In development:<\/strong>/);
  assert.match(m, /Confidential AI for sensitive work \(in development\)/);
  assert.match(m, /not yet selectable/);
  assert.doesNotMatch(html, /Privacy-critical work runs on|work routed to a confidential|Sensitive data stays encrypted|Integration of Privatemode is in progress|Neither the cloud nor the model provider can read them/);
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
    assert.match(m, /<span class="au-status-dot t-dot"/, `${p} badge dot in the case colour`);
    assert.doesNotMatch(m, /au-status-dot-warning/, `${p} no orange dot`);
    assert.doesNotMatch(m, /<span class="k">Repository<\/span>|repository is private|Next case study\./i, p);
  }
  const dl = main(read('projects/datalayer-spec-validator/index.html'));
  assert.match(dl, /Fewer QA rounds between analysts and developers\./);
  assert.doesNotMatch(dl, /No more alignment rounds/);
  assert.match(dl, /end-to-end tests/);
  assert.doesNotMatch(dl, /Shopware|WordPress|Platforms tested|<span class="k">Events<\/span>/);
  assert.match(main(read('projects/gtm-ai-toolkit/index.html')), /browser add-on/i);
  const ga4 = main(read('projects/ga4-property-auditor/index.html'));
  assert.match(ga4, /hosting optional/);
  assert.match(read('projects/ga4-property-auditor/index.html'), /Web app · In development/);
  assert.match(dl, /Developers validate their own implementation/);
  const tone = { 'gtm-ai-toolkit': 'copper', 'datalayer-spec-validator': 'violet', 'ga4-property-auditor': 'sono' } as const;
  for (const p of casePages) assert.match(read(`projects/${p}/index.html`), new RegExp(`<body class="site-dots dots-b tone-${tone[p as keyof typeof tone]}">`), p);
  for (let i = 0; i < order.length - 1; i++) assert.match(main(read(`projects/${order[i]}/index.html`)), new RegExp(`href="${esc(B)}/projects/${order[i + 1]}/"[^>]*>Next:`), `${order[i]} next`);
});

test('Consent & Tracking Audits case: all sections, rose tone, final text from the 2026-12-03 briefing', { skip }, () => {
  const html = read('projects/consent-tracking-audits/index.html');
  assert.match(html, /<body class="site-dots dots-b tone-rose">/);
  assert.match(html, /<h1>AI-Assisted Consent &amp; Tracking <span[^>]*>Audits<\/span><\/h1>/);
  assert.match(html, /Agent workflow (&middot;|·) Used in client projects/);
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
  assert.match(html, /<meta name="description" content="[^"]*embedded in an on-brand report\./);
  const m = main(html);
  for (const id of ['problem', 'approach', 'decisions', 'results', 'takeaways']) assert.match(m, new RegExp(`id="${id}"`), id);
  assert.equal((m.match(/class="flow-step/g) ?? []).length, 4);
  for (const t of ['Inventory', 'Design system', 'Audit', 'Handover']) assert.match(m, new RegExp(`<span class="flow-k">${t}</span>`));
  for (const t of ['Classifying CMSs and web applications', 'Findings as tickets and briefings', 'Design system first', 'Isolated VM, read-only access', 'Iterate first, then codify']) assert.match(m, new RegExp(t));
  for (const t of [/aren’t always visible right away/, /Firecrawl or Screaming Frog SEO Spider/, /Content Security Policy \(CSP\) header/, /Transparency and Consent Framework \(TCF\) string/, /users’ consent choices were not reliably respected/, /standard across all projects and analyses/, /affiliate provider’s tracking configuration/, /For example, multiple implementations of etracker/, /at least 30× faster than a manual one/, /less error-prone/]) assert.match(m, t);
  const take = m.slice(m.indexOf('id="takeaways"'));
  assert.equal((take.slice(0, take.indexOf('</section>')).match(/class="au-card[^"]*feature-item"/g) ?? []).length, 4, 'four takeaways');
  // nothing left from the earlier draft
  for (const t of [/are invisible\./, /Manual classification, together with the client/, /a work order, not an archive/, /right from the start/, /results that actually get fixed/, /together with the client\./]) assert.doesNotMatch(m, t);
  assert.match(m, new RegExp(`href="${esc(B)}/projects/gtm-ai-toolkit/"[^>]*>Next:`));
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

test('Case pages: hero circuit and footer use the colour code (CSS hooks present)', { skip }, () => {
  const css = walk(dist).filter((f) => f.endsWith('.css')).map((f) => readFileSync(f, 'utf8')).join('\n');
  for (const c of ['cl-a', 'cl-b', 'cl-c', 'cn-a', 'cn-b']) assert.match(css, new RegExp(`\\.hero-circuit \\.${c}\\{(stroke|fill):var\\(--c-[234]00\\)`), c);
  assert.match(css, /\.footer-confidential\{color:var\(--c-300\)\}/);
  for (const p of order) {
    const h = read(`projects/${p}/index.html`);
    for (const c of ['cl-a', 'cl-b', 'cl-c', 'cn-a', 'cn-b']) assert.match(h, new RegExp(`<g class="${c}"`), `${p} ${c}`);
  }
});

test('robots.txt and sitemap use the base path', { skip }, () => {
  assert.match(read('robots.txt'), /Disallow: \//);
  assert.match(read('robots.txt'), new RegExp(`https://mltmllr\\.github\\.io${esc(B)}/sitemap-index\\.xml`));
  const sm = read('sitemap-0.xml');
  for (const p of ['custom-agent-os', 'svg-dashboard-charts', 'consent-tracking-audits', ...casePages]) assert.match(sm, new RegExp(`${esc(B)}/projects/${p}/`));
});
