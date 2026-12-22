// Version anglaise : aucun mot français visible sur /en/ (lieux, fourchette, guide, devis, contact). Lancer avec `npm run dev` actif : node tests/e2e/anglais.mjs
import { chromium, devices } from '/Users/flaynn/.claude/skills/gstack/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const BASE = (process.env.URL || 'http://localhost:4321/').replace(/\/$/, '');
const b = await chromium.launch(); const errs = []; let fails = 0;
const check = (nom, f) => f().then(() => console.log('ok  ', nom), e => { fails++; console.log('FAIL', nom, '-', e.message.split('\n')[0]) });
let prev;
async function page(dev, chemin) { await prev?.close(); const c = prev = await b.newContext(dev); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + chemin, { timeout: 120000 }); await p.waitForTimeout(2500); return p }
// mots qui trahissent du français oublié ; « Sirven », noms de projets et URL sont permis
const FR = /\b(vous|votre|vos|nous|dès|fourchette|réalisations?|devis|je ne sais pas|par mois|me contacter|ville|lieu|entrer|retour|envoyer|où|être|déjà)\b| à |€\/mois|\d €/i;
const IA = /—|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const propre = (nom, t) => { t = t.replace(/\S*[./]\S*\/\S*/g, ''); const m = t.match(FR); assert.ok(!m, `${nom} : « ${m?.[0]} » dans « ${m && t.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')} »`); assert.ok(!IA.test(t), nom + ' : tiret long ou emoji') };
const desk = { viewport: { width: 1440, height: 900 } };

const d = await page(desk, '/en/');
await check('html lang en, titre anglais, lien vers le français', async () => {
  assert.equal(await d.evaluate(() => document.documentElement.lang), 'en');
  assert.match(await d.locator('.hero h1').innerText(), /Tell me what you need/);
  assert.equal(await d.locator('header a.lang').getAttribute('href'), '/') });
await check('accueil sans français', async () => propre('accueil', await d.locator('body').innerText()));
const ids = await d.evaluate(() => [...document.querySelectorAll('#kbd a[href^="#"]')].map(a => a.getAttribute('href').slice(1)).filter(h => h !== 'guide'));
for (const id of ids) {
  await check('pièce ' + id, async () => {
    await d.evaluate(h => { location.hash = h }, id); await d.waitForFunction(() => document.getElementById('inside').classList.contains('show'), null, { timeout: 15000 }); await d.waitForTimeout(600);
    propre(id, await d.locator('#inside').innerText()) });
}
await check('fourchette boutique : anglais à l\'écran, prix resserré', async () => {
  await d.evaluate(() => { location.hash = 'boutique' }); await d.waitForTimeout(1200);
  await d.locator('#go-f').click(); await d.waitForTimeout(800);
  await d.locator('.opts button', { hasText: 'Fewer than 20' }).click();
  assert.equal(await d.locator('#f-prix').innerText(), '€1,290 to €1,500');
  propre('fourchette', await d.locator('#inside').innerText()) });
await check('guide sans IA (script) en anglais', async () => {
  await d.evaluate(() => { location.hash = '' }); await d.waitForTimeout(800);
  await d.locator('#guide-btn').click(); await d.waitForTimeout(400);
  await d.locator('#gtxt').fill('hello'); await d.locator('#gin .btn').click(); await d.waitForTimeout(6000);
  propre('guide', await d.locator('#guide').innerText()) });
const ph = await page(devices['iPhone 13'], '/en/');
await check('téléphone : page anglaise', async () => {
  const t = await ph.locator('#page').innerText(); assert.match(t, /What I build for you/i); propre('page tel', t);
  assert.equal(await ph.locator('#page a[href="/en/contact"]').count(), 1) });
const c = await page(desk, '/en/contact');
await check('contact anglais, budget en euros anglais', async () => {
  propre('contact', await c.locator('body').innerText());
  await c.fill('#field-name', 'Jane Smith'); await c.fill('#field-email', 'jane@example.com'); await c.click('#step-1 .btn-next');
  await c.locator('#step-2 .option-item').first().click(); await c.click('#step-2 .btn-next'); await c.waitForTimeout(300);
  const t = await c.locator('#step-3').innerText(); assert.match(t, /€/); propre('budget', t) });
await check('le français ne bouge pas', async () => {
  const f = await page(desk, '/'); assert.equal(await f.evaluate(() => document.documentElement.lang), 'fr');
  assert.match(await f.locator('.hero h1').innerText(), /Dites-moi/); assert.equal(await f.locator('header a.lang').getAttribute('href'), '/en/') });
await check('aucune erreur JS', async () => assert.deepEqual(errs, []));
await b.close(); console.log(fails ? `${fails} échec(s)` : 'tout passe'); process.exit(fails ? 1 : 0);
