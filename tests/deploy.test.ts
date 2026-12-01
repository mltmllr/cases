import assert from 'node:assert/strict';
import { test } from 'node:test';
import { joinBase, target } from '../src/config/deploy.ts';

test('GitHub Pages target with base, not indexable', () => {
  assert.equal(target.site, 'https://mltmllr.github.io');
  assert.equal(target.base, '/dev-portfolio');
  assert.equal(target.indexable, false);
});

test('joinBase', () => {
  assert.equal(joinBase('/dev-portfolio', '/projects/x/'), '/dev-portfolio/projects/x/');
  assert.equal(joinBase('/dev-portfolio', '/'), '/dev-portfolio/');
  assert.equal(joinBase('/', '/projects/x/'), '/projects/x/');
  assert.equal(joinBase('/dev-portfolio/', 'a/'), '/dev-portfolio/a/');
});
