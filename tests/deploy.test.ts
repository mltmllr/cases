import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_BASE, joinBase, normalizeBase, target } from '../src/config/deploy.ts';

test('GitHub Pages target with base, not indexable', () => {
  assert.equal(target.site, 'https://mltmllr.github.io');
  assert.equal(DEFAULT_BASE, '/cases');
  assert.equal(target.base, process.env.SITE_BASE || DEFAULT_BASE);
  assert.equal(target.indexable, false);
});

test('SITE_BASE is validated', () => {
  assert.equal(normalizeBase(undefined), '/cases');
  assert.equal(normalizeBase(''), '/cases');
  assert.equal(normalizeBase('/case-studies'), '/case-studies');
  assert.throws(() => normalizeBase('cases'));
  assert.throws(() => normalizeBase('/a/b'));
});

test('joinBase', () => {
  assert.equal(joinBase('/cases', '/projects/x/'), '/cases/projects/x/');
  assert.equal(joinBase('/cases', '/'), '/cases/');
  assert.equal(joinBase('/', '/projects/x/'), '/projects/x/');
  assert.equal(joinBase('/cases/', 'a/'), '/cases/a/');
});
