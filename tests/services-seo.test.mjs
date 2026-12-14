import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NEEDS, fourchette } from '../src/data/contenu.js';
import { SERVICES_SEO } from '../src/data/services-seo.js';

const plat = s => s.replace(/[  ]/g, ' ');
const nombres = s => (plat(s).match(/\d[\d ]*\d|\d/g) || []).map(x => x.replace(/ /g, ''));

test('pages de service : chaque montant existe dans contenu.js', () => {
  for (const s of SERVICES_SEO) {
    const n = NEEDS.find(x => x.id === s.id);
    const connus = new Set(nombres(JSON.stringify([n, fourchette(n.id)])));
    for (const [, m] of plat(JSON.stringify(s)).matchAll(/(\d[\d ]*)\s?€/g))
      assert.ok(connus.has(m.replace(/ /g, '')), `${s.slug} : ${m.trim()} € absent de contenu.js`);
  }
});

test('Google Ads : plus de « premier mois offert », ni sur le site ni dans le devis', () => {
  const devis = readFileSync(new URL('../outils/devis.html', import.meta.url), 'utf8');
  const textes = JSON.stringify([NEEDS.find(x => x.id === 'google-ads'), SERVICES_SEO.find(x => x.id === 'google-ads')]);
  assert.doesNotMatch(textes, /premier mois( de gestion)?( est)? offert/i);
  assert.doesNotMatch(devis, /1er mois','Offert/);
});
