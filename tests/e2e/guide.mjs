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
  await p.click('#guide-btn'); await p.waitForTimeout(300);
  assert.ok(await p.locator('#guide .ia').isVisible(), 'badge IA'); assert.doesNotMatch(await p.locator('#log').innerText(), /est une IA/);
  assert.ok(await p.locator('#gtxt').isVisible());
  for (const s of ['Je veux plus de clients', "C'est combien un site ?", 'Voir vos réalisations']) assert.ok(await p.getByRole('button', { name: s }).isVisible(), s) });
await check('une phrase libre : réponse affichée et lieu ouvert', async () => {
  await p.fill('#gtxt', 'Je vends des bougies, je veux les vendre en ligne'); await p.press('#gtxt', 'Enter'); await p.waitForTimeout(800);
  assert.equal(p.appels.length, 1); assert.equal(p.appels[0].messages.at(-1).content, 'Je vends des bougies, je veux les vendre en ligne');
  assert.match(await p.locator('#log').innerText(), /Je vous emmène à la boutique/);
  await p.waitForFunction(() => location.hash === '#boutique', null, { timeout: 3000 }) });

const q = await page({ status: 503, contentType: 'application/json', body: '{"erreur":"indisponible"}' });
await check('IA indisponible : le guide repasse sur le script', async () => {
  await q.click('#guide-btn'); await q.waitForTimeout(300);
  await q.getByRole('button', { name: "C'est combien un site ?" }).click(); await q.waitForTimeout(800);
  assert.ok(await q.getByRole('button', { name: 'Oui', exact: true }).isVisible()); assert.ok(await q.getByRole('button', { name: 'Non', exact: true }).isVisible());
  assert.doesNotMatch(await q.locator('#log').innerText(), /503|erreur|error/i) });

const f = await page({ contentType: 'application/json', body: JSON.stringify({ texte: 'Voici la fourchette.', action: { type: 'fourchette', id: 'refonte' } }) });
await check('fourchette demandée depuis la ville : le formulaire reste affiché', async () => {
  await f.click('#guide-btn'); await f.waitForTimeout(300);
  await f.fill('#gtxt', 'Combien pour refaire mon site ?'); await f.press('#gtxt', 'Enter');
  await f.waitForTimeout(7000); assert.ok(await f.locator('#f-form').count() === 1, 'formulaire absent');
  assert.match(await f.locator('#crumb-cur').innerText(), /Refonte|Refaire/) });

const d = await page({ contentType: 'application/json', body: JSON.stringify({ texte: 'Bonne question.' }) });
await check('double envoi rapide : un seul appel', async () => {
  await d.click('#guide-btn'); await d.waitForTimeout(300);
  await d.fill('#gtxt', 'un'); await d.evaluate(() => { const f = document.getElementById('gin'); f.requestSubmit(); document.getElementById('gtxt').value = 'deux'; f.requestSubmit() });
  await d.waitForTimeout(800); assert.equal(d.appels.length, 1) });
await check('12 questions au plus, puis renvoi vers le contact', async () => {
  for (let i = 0; i < 13; i++) { await d.fill('#gtxt', 'question ' + i); await d.press('#gtxt', 'Enter'); await d.waitForTimeout(250) }
  assert.equal(d.appels.length, 12); assert.match(await d.locator('#log').innerText(), /écrire directement/) });
await check('aucune erreur JS', async () => assert.deepEqual(errs, []));
await b.close(); console.log(fails ? `${fails} échec(s)` : 'tout passe'); process.exit(fails ? 1 : 0);
