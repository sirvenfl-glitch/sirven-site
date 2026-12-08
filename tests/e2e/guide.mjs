// Guide Ren côté navigateur. Lancer avec `npm run dev` actif : node tests/e2e/guide.mjs
// /api/guide est intercepté : aucun appel réel à l'IA.
import { chromium, devices } from '/Users/flaynn/.claude/skills/gstack/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const URL = process.env.URL || 'http://localhost:4321/';
const b = await chromium.launch(); const errs = []; let fails = 0;
const check = (nom, f) => f().then(() => console.log('ok  ', nom), e => { fails++; console.log('FAIL', nom, '-', e.message.split('\n')[0]) });
async function page(reponse) { const c = await b.newContext(devices['iPhone 13']); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  p.appels = []; await p.route('**/api/guide', async r => { p.appels.push(JSON.parse(r.request().postData())); await r.fulfill(reponse) });
  await p.goto(URL); await p.waitForTimeout(1500); return p }

const p = await page({ contentType: 'application/json', body: JSON.stringify({ texte: 'Je vous emmène à la boutique.', action: { type: 'lieu', id: 'boutique' } }) });
await check('aucun appel avant l\'ouverture du guide', async () => assert.equal(p.appels.length, 0));
await check('ouverture : phrase IA, champ libre, 3 suggestions', async () => {
  await p.click('#cta-aide'); await p.waitForTimeout(300);
  assert.match(await p.locator('#log').innerText(), /Ren est une IA/);
  assert.ok(await p.locator('#gtxt').isVisible());
  for (const s of ['Je veux plus de clients', "C'est combien un site ?", 'Voir vos réalisations']) assert.ok(await p.getByRole('button', { name: s }).isVisible(), s) });
await check('une phrase libre : réponse affichée et lieu ouvert', async () => {
  await p.fill('#gtxt', 'Je vends des bougies, je veux les vendre en ligne'); await p.press('#gtxt', 'Enter'); await p.waitForTimeout(800);
  assert.equal(p.appels.length, 1); assert.equal(p.appels[0].messages.at(-1).content, 'Je vends des bougies, je veux les vendre en ligne');
  assert.match(await p.locator('#log').innerText(), /Je vous emmène à la boutique/);
  await p.waitForFunction(() => location.hash === '#boutique', null, { timeout: 3000 }) });

const q = await page({ status: 503, contentType: 'application/json', body: '{"erreur":"indisponible"}' });
await check('IA indisponible : le guide repasse sur le script', async () => {
  await q.click('#cta-aide'); await q.waitForTimeout(300);
  await q.getByRole('button', { name: "C'est combien un site ?" }).click(); await q.waitForTimeout(800);
  assert.ok(await q.getByRole('button', { name: 'Oui', exact: true }).isVisible()); assert.ok(await q.getByRole('button', { name: 'Non', exact: true }).isVisible());
  assert.doesNotMatch(await q.locator('#log').innerText(), /503|erreur|error/i) });
await check('aucune erreur JS', async () => assert.deepEqual(errs, []));
await b.close(); console.log(fails ? `${fails} échec(s)` : 'tout passe'); process.exit(fails ? 1 : 0);
