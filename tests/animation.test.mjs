import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ville = readFileSync(new URL('../src/components/Ville.astro', import.meta.url), 'utf8');
const contact = readFileSync(new URL('../src/components/Contact.astro', import.meta.url), 'utf8');

test('zones tactiles 44 px et toggle qui s étire', () => {
  assert.ok(ville.includes('#zoom button{width:44px;height:44px}'));
  assert.ok(ville.includes('min-height:44px'));
  assert.ok(ville.includes('scaleX(1.7)'));
});

test('ease maison et reduced motion des deux côtés', () => {
  assert.ok(ville.includes('--ease:cubic-bezier(.2,.8,.2,1)'));
  assert.ok(ville.includes('prefers-reduced-motion:reduce'));
  assert.ok(contact.includes('prefers-reduced-motion:reduce'));
});

test('Postel : email humain nettoyé avant validation', () => {
  assert.ok(contact.includes("replace(/\\s+/g, '').toLowerCase()"));
});
