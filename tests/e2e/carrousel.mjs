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


const card = pg => pg.evaluate(() => window.__card);
const swipe = async (pg, sel, dx, dy = 0) => { const r = await pg.locator(sel).first().boundingBox(); const x = r.x + r.width / 2, y = r.y + Math.min(r.height / 2, 60);
  await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 }); await pg.mouse.move(x + dx, y + dy, { steps: 4 }); await pg.mouse.up(); await pg.waitForTimeout(400) };
const c = await page(phone);
await check('ouverture sur la carte Ren', async () => {
  assert.equal(await card(c), 0); assert.match(await c.locator('#sheet').innerText(), /Je ne sais pas quoi choisir/);
  assert.ok(await c.getByRole('button', { name: 'Me faire guider' }).isVisible()) });
await check("pas d'étiquettes ni de zoom ni de boutons d'accueil", async () => {
  assert.equal(await c.locator('#tags a:visible').count(), 0); assert.ok(!(await c.locator('#zoom').isVisible()));
  assert.ok(!(await c.locator('#cta-sais').isVisible())); assert.ok(!(await c.locator('#cta-aide').isVisible())) });
await check("indication de glissement visible à l'ouverture", async () => assert.ok(await c.locator('#sheet .glisse').isVisible()));
await check('glisser la carte vers la gauche : carte suivante, la caméra bouge', async () => {
  const f0 = await c.evaluate(() => window.__focus); await swipe(c, '#sheet', -220);
  assert.equal(await card(c), 1); assert.match(await c.locator('#sheet').innerText(), /Un site simple|site/i);
  assert.notDeepEqual(await c.evaluate(() => window.__focus), f0) });
await check("l'indication disparaît après un glissement", async () => assert.equal(await c.locator('#sheet .glisse').count(), 0));
await check('glisser sur la ville fait pareil', async () => { const k = await card(c); await swipe(c, '#gl', -220); assert.equal(await card(c), k + 1) });
await check('flèches ‹ ›', async () => { const k = await card(c); await c.click('#sheet .next'); assert.equal(await card(c), k + 1); await c.click('#sheet .prev'); assert.equal(await card(c), k) });
await check('pas de carte au-delà des bords', async () => {
  for (let i = 0; i < 12; i++) await c.click('#sheet .prev'); assert.equal(await card(c), 0);
  for (let i = 0; i < 12; i++) await c.click('#sheet .next'); assert.equal(await card(c), 10); await c.click('#sheet .next'); assert.equal(await card(c), 10) });
await check('glisser vertical sur la grille ne change pas de carte', async () => {
  const k = await card(c); await c.click('#sheet .all'); await swipe(c, '#sheet .grid', -60, -150); assert.equal(await card(c), k) });
await check('Me faire guider ouvre Ren', async () => {
  for (let i = 0; i < 12; i++) await c.click('#sheet .prev'); await c.getByRole('button', { name: 'Me faire guider' }).click(); await c.waitForTimeout(300);
  assert.ok(await c.evaluate(() => document.body.classList.contains('guide-open'))) });
const c2 = await page(phone);
await check("indication absente au retour (déjà vue)", async () => {
  await c2.click('#sheet .next'); await c2.reload(); await c2.waitForTimeout(2500); assert.equal(await c2.locator('#sheet .glisse').count(), 0) });
await check('nuit lisible', async () => {
  await c2.click('#b-night'); await c2.waitForTimeout(600);
  const r = await c2.evaluate(() => { const lum = s => { const [r, g, b] = s.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b };
    const t = lum(getComputedStyle(document.querySelector('#sheet b')).color), bg = lum(getComputedStyle(document.getElementById('sheet')).backgroundColor); return (Math.max(t, bg) + .05) / (Math.min(t, bg) + .05) });
  assert.ok(r >= 4.5, 'contraste ' + r.toFixed(2)) });
const m = await page(phone, '', { reducedMotion: 'reduce' });
await check('mouvement réduit', async () => { await m.click('#sheet .next'); assert.equal(await card(m), 1) });
await check('rotation vers tablette', async () => {
  await m.setViewportSize({ width: 1024, height: 768 }); await m.waitForTimeout(800);
  assert.ok(!(await m.evaluate(() => document.body.classList.contains('carrousel')))); assert.ok(await m.locator('#tags a:visible').count() > 0) });


const e = await page(phone, '', { init: () => { window.__asked = false; window.DeviceOrientationEvent = window.DeviceOrientationEvent || function () {}; DeviceOrientationEvent.requestPermission = async () => { window.__asked = true; return 'granted' } } });
await check("inclinaison : accès demandé au premier toucher", async () => { await e.click('#sheet .next'); assert.equal(await e.evaluate(() => window.__asked), true) });
await check('Entrer : pièce ouverte sans trajet, en moins de 1,5 s', async () => {
  await e.click('#sheet .next'); assert.equal(await card(e), 2);
  // mesuré dans la page : interroger depuis le test est trop lent sous charge
  const r = await e.evaluate(() => new Promise(res => { const t0 = performance.now(); let trip = false; document.querySelector('#sheet .go').click();
    const iv = setInterval(() => { trip ||= document.body.classList.contains('trip'); const ok = document.getElementById('inside').classList.contains('show');
      if (ok || performance.now() - t0 > 1500) { clearInterval(iv); res({ ok, trip, ms: Math.round(performance.now() - t0) }) } }, 20) }));
  assert.ok(!r.trip, 'trajet en voiture'); assert.ok(r.ok, 'pièce pas affichée en 1,5 s ' + JSON.stringify(r)) });
await check('La ville ramène à la même carte', async () => {
  await e.click('#back'); await e.waitForTimeout(1200); assert.equal(await card(e), 2); assert.ok(await e.evaluate(() => document.body.classList.contains('carrousel'))) });
await check('toucher le lieu en grand fait comme Entrer', async () => {
  const id = await e.evaluate(() => document.querySelector('#sheet .go').getAttribute('href'));
  const zone = await e.evaluate(() => { const t = document.querySelector('.hero h1').getBoundingClientRect().bottom, b = document.getElementById('sheet').getBoundingClientRect().top; return { x: innerWidth / 2, y: (t + b) / 2 } });
  await e.mouse.click(zone.x, zone.y); await e.waitForTimeout(300); assert.equal(await e.evaluate(() => location.hash), id) });
const g = await page(phone, '#boutique');
await check('lien direct #boutique puis retour sur la carte Boutique', async () => {
  await g.waitForTimeout(1500); assert.ok(await g.evaluate(() => document.getElementById('inside').classList.contains('show')));
  await g.click('#back'); await g.waitForTimeout(1200); assert.equal(await card(g), 2) });
const h = await page(desk);
await check('ordinateur : entrée inchangée (trajet en voiture)', async () => {
  await h.evaluate(() => location.hash = 'boutique'); let trip = false; const t0 = Date.now();
  while (Date.now() - t0 < 2500 && !trip) { trip = await h.evaluate(() => document.body.classList.contains('trip')); await h.waitForTimeout(50) }
  assert.ok(trip) });

await check('aucune erreur JS', async () => assert.deepEqual(errs, []));
await b.close(); console.log(fails ? `${fails} échec(s)` : 'tout passe'); process.exit(fails ? 1 : 0);
