import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_BASE, joinBase, normalizeBase, target } from '../src/config/deploy.ts';

test('GitHub Pages target with base, not indexable', () => {
  assert.equal(target.site, 'https://mltmllr.github.io');
  assert.equal(DEFAULT_BASE, '/case-studies');
  assert.equal(target.base, process.env.SITE_BASE || DEFAULT_BASE);
  assert.equal(target.indexable, false);
});

test('SITE_BASE is validated', () => {
  assert.equal(normalizeBase(undefined), '/case-studies');
  assert.equal(normalizeBase(''), '/case-studies');
  assert.equal(normalizeBase('/dev-portfolio'), '/dev-portfolio');
  assert.throws(() => normalizeBase('case-studies'));
  assert.throws(() => normalizeBase('/a/b'));
});

test('joinBase', () => {
  assert.equal(joinBase('/case-studies', '/projects/x/'), '/case-studies/projects/x/');
  assert.equal(joinBase('/case-studies', '/'), '/case-studies/');
  assert.equal(joinBase('/', '/projects/x/'), '/projects/x/');
  assert.equal(joinBase('/case-studies/', 'a/'), '/case-studies/a/');
});
