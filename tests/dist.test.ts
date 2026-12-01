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

test('Home: hero and four case cards', { skip }, () => {
  const html = read('index.html');
  assert.match(html, /Analytics Engineering/);
  assert.match(html, /Development portfolio of Malte Möller/);
  for (const p of ['agentunit-os', ...casePages]) assert.match(html, new RegExp(`href="/dev-portfolio/projects/${p}/"`));
  assert.equal((main(html).match(/<article class="project-card/g) ?? []).length, 4);
});

test('No agentUnit site branding: header, footer, title', { skip }, () => {
  for (const f of walk(dist).filter((f) => f.endsWith('.html'))) {
    const html = readFileSync(f, 'utf8');
    const chrome = html.replace(/<main[\s\S]*<\/main>/, '');
    // Outside <main>, "agentUnit" may only appear as the name of the agentUnit OS case (navigation, footer links, page title).
    const rest = text(chrome).replace(/agentUnit OS/g, '');
    assert.doesNotMatch(rest, /agentunit/i, path.relative(dist, f));
    assert.doesNotMatch(chrome, /Private Research Lab/);
  }
});

test('Dot background as on the case pages (dots-b) on every page', { skip }, () => {
  for (const f of walk(dist).filter((f) => f.endsWith('.html'))) {
    assert.match(readFileSync(f, 'utf8'), /<body class="site-dots dots-b">/, path.relative(dist, f));
  }
});

test('agentUnit OS case: texts 1:1, no CTA, no form', { skip }, () => {
  const html = read('projects/agentunit-os/index.html');
  assert.match(html, /<h1>agentUnit <span[^>]*>OS<\/span><\/h1>/);
  assert.match(html, /You stay in charge\. The system does the work\./);
  for (const t of ['Ownership', 'Control', 'Replaceability', 'Transparency']) assert.match(html, new RegExp(`<h3[^>]*>${t}</h3>`));
  const m = main(html);
  assert.equal((m.match(/class="au-card[^"]*feature-item/g) ?? []).length, 19);
  assert.match(m, /Nearly all agentUnit operations are carried out with agentUnit OS itself\. We run on what we build\./);
  assert.match(m, /<em>Invite only\. Closed beta\.<\/em>/);
  assert.doesNotMatch(m, /<form\b|au-btn-primary/);
});

test('Tool cases: all sections present', { skip }, () => {
  for (const p of casePages) {
    const m = main(read(`projects/${p}/index.html`));
    for (const id of ['problem', 'features', 'how-it-works', 'engineering', 'facts', 'status']) assert.match(m, new RegExp(`id="${id}"`), `${p}#${id}`);
    assert.equal((m.match(/class="flow-node/g) ?? []).length >= 5, true, `${p} flow`);
  }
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
  for (const p of ['agentunit-os', ...casePages]) assert.match(sm, new RegExp(`dev-portfolio/projects/${p}/`));
});
