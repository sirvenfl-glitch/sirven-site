import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ville = readFileSync(new URL('../src/components/Ville.astro', import.meta.url), 'utf8');

test('nuit : chips fourchette et audit lisibles, fond sombre et texte clair', () => {
  assert.ok(ville.includes('.night .fq .opts button{background:#2C2F58;color:var(--fg)'));
  assert.ok(ville.includes('.night .fq .opts button.on{background:var(--acc)'));
});

test('nuit : champs et liste des lieux ne restent pas blancs sur blanc', () => {
  assert.ok(ville.includes('.night .fq input[type=text]'));
  assert.ok(ville.includes('background:#1E2040;color:var(--fg)'));
  assert.ok(ville.includes('.night #liste a{background:rgba(255,255,255,.08);color:var(--fg)}'));
  assert.ok(ville.includes('.night .fq input::placeholder{color:#A3A5C2'));
});

test('nuit : accent petit texte clair, fond bouton assez sombre pour le blanc', () => {
  assert.ok(ville.includes('--acc:#4A58F0'));
  assert.ok(ville.includes('.night .room-head .k'));
  assert.ok(ville.includes('color:#A3ACFF'));
  assert.ok(ville.includes('.night #f-msg{color:#FF8FA8}'));
});

test('téléphone : ville zoomée sur le début de la carte dès le premier rendu', () => {
  assert.ok(ville.includes('tel()&&!explore?Math.min(1.3,z0*1.35):z0'));
  assert.ok(ville.includes('if(mobile)fitHome();'));
  assert.ok(ville.includes('Explorer la ville, touchez un lieu'));
});
