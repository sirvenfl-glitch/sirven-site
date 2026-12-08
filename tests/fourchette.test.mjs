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
  assert.deepEqual([f.min, f.max], [890, 3000]);
});
test('site simple : formule choisie = prix exact', () => {
  const f = fourchette('site-simple', { formule: 'Standard, 790 €' });
  assert.deepEqual([f.min, f.max, f.exact], [790, 790, true]);
  assert.equal(plain(f.texte), '790 €');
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
  assert.equal(plain(fourchette('google-ads', {}).texte), 'audit 190 €, puis 300 € par mois');
});
test('sur-mesure et musée : pas de fourchette', () => {
  assert.equal(fourchette('entreprise', {}), null);
  assert.equal(fourchette('musee', {}), null);
  assert.equal(fourchette('inconnu', {}), null);
});
test('espace insécable devant €', () => {
  assert.match(fourchette('maintenance', {}).texte, /\d[  ]€/);
});
