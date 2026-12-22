import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fourchette } from '../src/data/contenu.js';
const plain = s => s.replace(/[  ]/g, ' ');

test('boutique resserrée selon le nombre de produits', () => {
  const f = fourchette('boutique', { produits: '20 à 100' });
  assert.deepEqual([f.min, f.max, f.unite, f.exact], [1500, 2200, '€', false]);
  assert.equal(plain(f.texte), '1 500 € à 2 200 €');
});
test('boutique sans réponse : fourchette entière', () => {
  const f = fourchette('boutique', {});
  assert.deepEqual([f.min, f.max], [1290, 3000]);
});
test('site simple : formule choisie = prix exact', () => {
  const f = fourchette('site-simple', { formule: 'Standard, 890 €' });
  assert.deepEqual([f.min, f.max, f.exact], [890, 890, true]);
  assert.equal(plain(f.texte), '890 €');
});
test('site simple : formule inconnue = fourchette', () => {
  const f = fourchette('site-simple', { formule: 'Je ne sais pas encore' });
  assert.deepEqual([f.min, f.max, f.exact], [490, 1290, false]);
});
test('SEO au mois', () => {
  const f = fourchette('seo', {});
  assert.equal(f.unite, '€/mois');
  assert.equal(plain(f.texte), '450 € à 900 € par mois');
});
test('Google Ads : audit puis mensuel', () => {
  assert.equal(plain(fourchette('google-ads', {}).texte), 'audit 190 €, mise en place 490 €, puis 290 € par mois');
});
test('sur-mesure et musée : pas de fourchette', () => {
  assert.equal(fourchette('entreprise', {}), null);
  assert.equal(fourchette('musee', {}), null);
  assert.equal(fourchette('inconnu', {}), null);
});
test('espace insécable devant €', () => {
  assert.match(fourchette('maintenance', {}).texte, /\d[  ]€/);
});
test('anglais : mêmes réponses françaises, texte anglais', () => {
  const f = fourchette('boutique', { produits: '20 à 100' }, 'en');
  assert.equal(f.texte, '€1,500 to €2,200');
  assert.equal(fourchette('seo', {}, 'en').texte, '€450 to €900 per month');
  assert.equal(fourchette('google-ads', {}, 'en').texte, 'audit €190, setup €490, then €290 per month');
});
test('anglais : chaque besoin et chaque réalisation ont leur texte', async () => {
  const { contenu, NEEDS, WORKS } = await import('../src/data/contenu.js');
  const { NEEDS_EN, WORKS_EN, CATS_EN } = await import('../src/data/en.js');
  NEEDS.forEach(n => assert.ok(NEEDS_EN[n.id], n.id));
  WORKS.forEach(w => { assert.ok(CATS_EN[w.cat], w.cat); w.items.forEach(i => assert.ok(WORKS_EN[i.k], i.k)) });
  const en = contenu('en');
  assert.equal(en.NEEDS.find(n => n.id === 'boutique').n, 'An online shop');
  assert.equal(en.NEEDS.find(n => n.id === 'boutique').fourchette.min, 1290);
});
