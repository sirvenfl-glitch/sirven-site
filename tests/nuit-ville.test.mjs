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

test('téléphone : arrivée cadrée sur deux lieux, dès le premier rendu, avec une invitation claire', () => {
  assert.ok(ville.includes("PHARES=['site-simple','google-ads']"));
  assert.ok(ville.includes('if(mobile)fitHome();'));
  assert.ok(ville.includes('Explorer toute la ville'));
});

test('étiquettes du téléphone : texte et prix lisibles, mêmes couleurs de jour et de nuit', () => {
  const lum = h => { const [r, g, b] = h.match(/\w\w/g).map(x => { const v = parseInt(x, 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b };
  const six = h => h.length === 3 ? [...h].map(c => c + c).join('') : h;
  const ratio = (a, b) => { const [x, y] = [lum(six(a)), lum(six(b))].sort((m, n) => n - m); return (x + .05) / (y + .05) };
  const [, fond, texte] = ville.match(/\.night\.tel #tags a\.on\{background:#(\w+);color:#(\w+)/), [, prix] = ville.match(/\.night\.tel #tags a\.on b\{display:block;color:#(\w+)/);
  assert.ok(ratio(texte, fond) >= 4.5, 'nom ' + ratio(texte, fond)); assert.ok(ratio(prix, fond) >= 4.5, 'prix ' + ratio(prix, fond));
});
