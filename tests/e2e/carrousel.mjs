// Téléphone : rendu allégé, compteur ?fps, carrousel. Lancer avec `npm run dev` actif : node tests/e2e/carrousel.mjs
import { chromium, devices } from '/Users/flaynn/.claude/skills/gstack/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const URL = process.env.URL || 'http://localhost:4321/';
const b = await chromium.launch(); const errs = []; let fails = 0;
const check = (nom, f) => f().then(() => console.log('ok  ', nom), e => { fails++; console.log('FAIL', nom, '-', e.message.split('\n')[0]) });
async function page(dev, suffixe = '', opts = {}) { const c = await b.newContext({ ...dev, ...opts }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  if (opts.init) await p.addInitScript(opts.init);
  await p.goto(URL + suffixe); await p.waitForFunction(() => window.__zoomT !== undefined, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(2500); return p }
const phone = devices['iPhone 13'], desk = { viewport: { width: 1440, height: 900 } };

const f = await page(phone, '?fps');
await check('?fps affiche un compteur', async () => {
  assert.ok(await f.locator('#fps').isVisible()); assert.match(await f.locator('#fps').innerText(), /^\d+ fps$/) });
const p = await page(phone);
await check('sans ?fps, pas de compteur', async () => assert.equal(await p.locator('#fps').count(), 0));
await check('téléphone : rendu allégé', async () => {
  assert.ok(await p.evaluate(() => window.__pr) <= 1.25); assert.equal(await p.evaluate(() => window.__shadow), 512) });
const d = await page(desk);
await check('ordinateur : rendu inchangé', async () => assert.equal(await d.evaluate(() => window.__shadow), 2048));

/* TÂCHES SUIVANTES */
await check('aucune erreur JS', async () => assert.deepEqual(errs, []));
await b.close(); console.log(fails ? `${fails} échec(s)` : 'tout passe'); process.exit(fails ? 1 : 0);
