// Zoom, gestes, responsive. Lancer avec `npm run dev` actif : node tests/e2e/zoom.mjs
import { chromium, devices } from '/Users/flaynn/.claude/skills/gstack/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const URL = process.env.URL || 'http://localhost:4321/';
const b = await chromium.launch(); const errs = []; let fails = 0;
const check = (nom, f) => f().then(() => console.log('ok  ', nom), e => { fails++; console.log('FAIL', nom, '-', e.message.split('\n')[0]) });
async function page(dev) { const c = await b.newContext(dev); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.waitForFunction(() => window.__zoomT !== undefined, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(2500); return p }
const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

const p = await page(devices['iPad (gen 7)']); // téléphone : page de texte, pincement permis (voir telephone.mjs)
// Chromium sans tête ne reproduit pas le zoom de page de Safari iOS : on vérifie les protections elles-mêmes.
await check('vue ville : pincement de page bloqué (touch-action + gesturestart)', async () => {
  assert.equal(await p.evaluate(() => getComputedStyle(document.body).touchAction), 'pan-x pan-y');
  assert.equal(await p.evaluate(() => { const e = new Event('gesturestart', { cancelable: true }); document.dispatchEvent(e); return e.defaultPrevented }), true) });
// téléphone : page qui défile sans zoom libre ni étiquettes ; ces réglages se vérifient sur tablette portrait
const t = await page(devices['iPad (gen 7)']);
await check('trackpad (ctrl + molette) sur le titre zoome la ville, pas la page', async () => {
  const z0 = await t.evaluate(() => window.__zoomT);
  const prevented = await t.evaluate(() => { const e = new WheelEvent('wheel', { deltaY: -40, ctrlKey: true, cancelable: true, bubbles: true }); document.querySelector('.hero h1').dispatchEvent(e); return e.defaultPrevented });
  assert.equal(prevented, true); assert.ok(await t.evaluate(() => window.__zoomT) > z0) });
await check('bouton + zoome la ville', async () => {
  const z0 = await t.evaluate(() => window.__zoomT); await t.click('#zoom-in'); assert.ok(await t.evaluate(() => window.__zoomT) > z0) });
await check('bouton recentrer revient au cadrage', async () => {
  await t.click('#zoom-home'); assert.equal(await t.evaluate(() => window.__zoomT), await t.evaluate(() => window.__homeZ)) });
await check('étiquettes avec noms sur tablette', async () => {
  const noms = await t.locator('#tags a:visible').allInnerTexts(); assert.ok(noms.some(x => /Boutique|Site|SEO/.test(x)), noms.join('|')) });
const l = await page({ viewport: { width: 1024, height: 768 }, hasTouch: true });
await check("étiquettes jamais derrière le logo ni les boutons de l'en-tête, même en déplaçant la ville", async () => {
  for (const [dx, dy] of [[0, 0], [-120, -90], [-250, -160], [300, -60]]) {
    await l.evaluate(([x, y]) => { const c = document.querySelector('canvas'), f = (t, X, Y) => c.dispatchEvent(new PointerEvent(t, { clientX: X, clientY: Y, bubbles: true, pointerId: 1, isPrimary: true, button: 0, buttons: 1 })); f('pointerdown', 700, 400); f('pointermove', 700 + x, 400 + y); f('pointerup', 700 + x, 400 + y) }, [dx, dy]); await l.waitForTimeout(900);
    const [tetes, r] = await l.evaluate(() => [['.logo', '.ctl'].map(q => document.querySelector('header ' + q).getBoundingClientRect().toJSON()), [...document.querySelectorAll('#tags a')].filter(e => e.style.visibility !== 'hidden').map(e => ({ ...e.getBoundingClientRect().toJSON(), n: e.innerText }))]);
    assert.ok(r.length > 1, 'étiquettes affichées'); for (const h of tetes) for (const x of r) assert.ok(!overlap(h, x), `${x.n} après ${dx},${dy}`) } });
await check('étiquettes visibles sans chevauchement', async () => {
  const r = await t.locator('#tags a').evaluateAll(els => els.filter(e => e.style.visibility !== 'hidden').map(e => e.getBoundingClientRect().toJSON()));
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) assert.ok(!overlap(r[i], r[j]), `${i}/${j}`) });
await check('aucune étiquette sous les boutons de zoom', async () => {
  const z = await t.locator('#zoom').boundingBox();
  const r = await t.locator('#tags a').evaluateAll(els => els.filter(e => e.style.visibility !== 'hidden').map(e => e.getBoundingClientRect().toJSON()));
  for (const x of r) assert.ok(!overlap(x, z), JSON.stringify(x)) });
await check('étiquettes jamais coupées par le bord', async () => {
  const w = t.viewportSize().width;
  const r = await t.locator('#tags a').evaluateAll(els => els.filter(e => e.style.visibility !== 'hidden').map(e => e.getBoundingClientRect().toJSON()));
  for (const x of r) assert.ok(x.x >= 0 && x.x + x.width <= w, JSON.stringify(x)) });
await check('rotation vers tablette met à jour la forme', async () => {
  await p.setViewportSize({ width: 1024, height: 768 }); await p.waitForTimeout(600);
  assert.equal(await p.evaluate(() => document.body.dataset.form), 'tablet') });

const q = await page(devices['iPad (gen 7) landscape']);
await check('iPad paysage : aucune étiquette sous le titre', async () => {
  const h = await q.locator('.hero h1').boundingBox();
  const r = await q.locator('#tags a').evaluateAll(els => els.filter(e => e.style.visibility !== 'hidden').map(e => e.getBoundingClientRect().toJSON()));
  for (const x of r) assert.ok(!overlap(x, h), JSON.stringify(x)) });

const r = await page(devices['iPad (gen 7)']);
await check('dans une pièce : pincement et ctrl + molette bloqués aussi', async () => {
  await r.evaluate(() => { location.hash = 'boutique' }); await r.waitForTimeout(3500);
  assert.equal(await r.evaluate(() => document.body.classList.contains('inside')), true);
  assert.equal(await r.evaluate(() => getComputedStyle(document.body).touchAction), 'pan-x pan-y');
  assert.equal(await r.evaluate(() => { const e = new Event('gesturestart', { cancelable: true }); document.dispatchEvent(e); return e.defaultPrevented }), true);
  assert.equal(await r.evaluate(() => { const e = new WheelEvent('wheel', { deltaY: -40, ctrlKey: true, cancelable: true, bubbles: true }); document.getElementById('inside').dispatchEvent(e); return e.defaultPrevented }), true) });
await check('aucune erreur JS', async () => assert.deepEqual(errs, []));
await b.close(); console.log(fails ? `${fails} échec(s)` : 'tout passe'); process.exit(fails ? 1 : 0);
