import { test } from 'node:test';
import assert from 'node:assert/strict';
import { source } from '../src/lib/source.js';

test('la source : utm, puis lien interne, puis site d\'origine', () => {
  assert.equal(source('?utm_source=linkedin', 'https://www.google.com/', 'www.sirven.dev'), 'linkedin');
  assert.equal(source('?src=google.com', 'https://www.sirven.dev/', 'www.sirven.dev'), 'google.com');
  assert.equal(source('', 'https://www.google.com/search?q=x', 'www.sirven.dev'), 'google.com');
  assert.equal(source('', 'https://www.sirven.dev/', 'www.sirven.dev'), '');
  assert.equal(source('', '', 'www.sirven.dev'), '');
  assert.equal(source('?utm_source=%3D<b>x y', '', 'a'), 'bxy');
});
