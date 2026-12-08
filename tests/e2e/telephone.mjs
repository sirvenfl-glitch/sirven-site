// Téléphone : rendu allégé, compteur ?fps, page qu'on fait défiler. Lancer avec `npm run dev` actif : node tests/e2e/telephone.mjs
import { chromium, devices } from '/Users/flaynn/.claude/skills/gstack/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const URL = process.env.URL || 'http://localhost:4321/';
const b = await chromium.launch(); const errs = []; let fails = 0;
const check = (nom, f) => f().then(() => console.log('ok  ', nom), e => { fails++; console.log('FAIL', nom, '-', e.message.split('\n')[0]) });
let prev; // chaque page ne sert que jusqu'à la suivante : on la ferme, la machine reste légère
async function page(dev, suffixe = '', opts = {}) { await prev?.close(); const c = prev = await b.newContext({ ...dev, ...opts }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  if (opts.init) await p.addInitScript(opts.init);
  await p.goto(URL + suffixe, { timeout: 120000 }); await p.waitForFunction(() => window.__zoomT !== undefined, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(2500); return p }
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

const open = pg => pg.evaluate(() => document.getElementById('inside').classList.contains('show'));
const c = await page(phone);
await check("une page de site : qui, quoi, offres, réalisations, contact", async () => {
  const t = await c.locator('#page').innerText();
  assert.match(t, /développeur web/i); assert.match(t, /Ce que je fais/i); assert.match(t, /réalisations/i); assert.match(t, /contacter/i);
  assert.equal(await c.locator('#page .l a[href^="#"]').count(), 10); assert.equal(await c.locator('#page a[href="/contact"]').count(), 1) });
await check("ni étiquettes, ni zoom, ni titre flottant, ni boutons d'accueil", async () => {
  assert.equal(await c.locator('#tags a:visible').count(), 0); assert.ok(!(await c.locator('#zoom').isVisible()));
  assert.ok(!(await c.locator('.hero').isVisible())); assert.ok(!(await c.locator('#cta-sais').isVisible())) });
await check('la ville tient dans le bandeau', async () => assert.ok(await c.evaluate(() => window.__homeZ) > .4));
await check('⋯ ouvre Nuit / Son', async () => {
  assert.ok(!(await c.locator('#b-night').isVisible())); await c.click('#plus'); assert.ok(await c.locator('#b-night').isVisible()); await c.click('#plus') });
await check('Me faire guider ouvre Ren', async () => {
  await c.locator('#p-guide').click(); await c.waitForTimeout(300); assert.ok(await c.evaluate(() => document.body.classList.contains('guide-open')));
  await c.click('#gclose'); await c.waitForTimeout(300) });
const e = await page(phone, '', { init: () => { window.__asked = false; window.DeviceOrientationEvent = window.DeviceOrientationEvent || function () {}; DeviceOrientationEvent.requestPermission = async () => { window.__asked = true; return 'granted' } } });
await check("inclinaison : accès demandé au premier toucher", async () => { await e.mouse.click(195, 200); assert.equal(await e.evaluate(() => window.__asked), true) });
await check('toucher une offre : pièce ouverte sans trajet, en moins de 1,5 s', async () => {
  await e.evaluate(() => document.getElementById('page').scrollTop = 400); await e.waitForTimeout(300);
  const r = await e.evaluate(() => new Promise(res => { const t0 = performance.now(); let trip = false; document.querySelector('#page a[href="#boutique"]').click();
    const iv = setInterval(() => { trip ||= document.body.classList.contains('trip'); const ok = document.getElementById('inside').classList.contains('show');
      if (ok || performance.now() - t0 > 1500) { clearInterval(iv); res({ ok, trip, ms: Math.round(performance.now() - t0) }) } }, 20) }));
  assert.ok(!r.trip, 'trajet en voiture'); assert.ok(r.ok, 'pièce pas affichée en 1,5 s ' + JSON.stringify(r)) });
await check("dans une pièce, le haut de l'écran appartient à la pièce (rien d'invisible dessus)", async () => {
  await e.waitForTimeout(500); assert.equal(await e.evaluate(() => document.elementFromPoint(195, 150).closest('#inside')?.id), 'inside') });
await check('La ville ramène au même endroit de la page', async () => {
  await e.click('#back'); await e.waitForTimeout(1200); assert.ok(!(await open(e)));
  assert.ok(Math.abs(await e.evaluate(() => window.__page) - 400) < 5) });
const g = await page(phone, '#boutique');
await check('lien direct #boutique puis retour à la page', async () => {
  await g.waitForTimeout(1000); assert.ok(await open(g)); await g.click('#back'); await g.waitForTimeout(1200);
  assert.ok(await g.locator('#page').isVisible()) });
const n = await page(phone);
await check('nuit lisible', async () => {
  await n.click('#plus'); if (!(await n.evaluate(() => document.body.classList.contains('night')))) await n.click('#b-night'); await n.waitForTimeout(800); // le soir, la nuit est déjà là
  assert.ok(await n.evaluate(() => document.body.classList.contains('night')));
  const r = await n.evaluate(() => { const lum = s => { const [r, g, b] = s.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b };
    const t = lum(getComputedStyle(document.querySelector('#page h1')).color), bg = lum(getComputedStyle(document.querySelector('#page .ct')).backgroundColor); return (Math.max(t, bg) + .05) / (Math.min(t, bg) + .05) });
  assert.ok(r >= 4.5, 'contraste ' + r.toFixed(2));
  const pr = await n.evaluate(() => { const lum = s => { const [r, g, b] = s.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b };
    const t = lum(getComputedStyle(document.querySelector('#page .l a small')).color), bg = lum('rgb(37,39,57)'); return (Math.max(t, bg) + .05) / (Math.min(t, bg) + .05) });
  assert.ok(pr >= 4.5, 'prix ' + pr.toFixed(2)) });
await check('la flèche › des cartes ne passe jamais sous le bouton de Ren', async () => {
  const [btn, fin] = await n.evaluate(() => { const a = document.querySelector('#page .l a'); return [document.getElementById('guide-btn').getBoundingClientRect().left, a.getBoundingClientRect().right - parseFloat(getComputedStyle(a).paddingRight)] });
  assert.ok(fin < btn, `flèche jusqu'à ${fin}, bouton dès ${btn}`) });
await check('ville sortie de l\'écran : plus de rendu 3D', async () => {
  await n.evaluate(() => document.getElementById('page').scrollTop = 2000); await n.waitForTimeout(300);
  const f0 = await n.evaluate(() => window.__frames); await n.waitForTimeout(500); assert.equal(await n.evaluate(() => window.__frames), f0);
  await n.evaluate(() => document.getElementById('page').scrollTop = 0); await n.waitForTimeout(500); assert.ok(await n.evaluate(() => window.__frames) > f0) });
const m = await page(phone, '', { reducedMotion: 'reduce' });
await check('mouvement réduit : une offre ouvre sa pièce', async () => { await m.click('#page a[href="#seo"]'); await m.waitForTimeout(600); assert.ok(await open(m)) });
await check('rotation vers tablette : la ville interactive revient', async () => {
  await m.click('#back'); await m.waitForTimeout(600); await m.setViewportSize({ width: 1024, height: 768 }); await m.waitForTimeout(800);
  assert.ok(!(await m.evaluate(() => document.body.classList.contains('tel')))); assert.ok(!(await m.locator('#page').isVisible()));
  assert.ok(await m.locator('#tags a:visible').count() > 0) });
// relecture : tourner l'appareil ne doit jamais casser le cadrage (ville ou pièce)
const r = await page(phone); const z0 = await r.evaluate(() => window.__homeZ);
await check('rotation dans une pièce puis retour : pièce et ville intactes', async () => {
  await r.click('#page a[href="#boutique"]'); await r.waitForTimeout(1200);
  await r.setViewportSize({ width: 844, height: 390 }); await r.waitForTimeout(800); assert.ok(await r.evaluate(() => window.__zoomT) > .3, 'pièce en paysage');
  await r.setViewportSize({ width: 390, height: 664 }); await r.waitForTimeout(800); assert.ok(await r.evaluate(() => window.__zoomT) > .3, 'pièce revenue en portrait');
  await r.click('#back'); await r.waitForTimeout(1500); const z = await r.evaluate(() => window.__homeZ);
  assert.ok(Math.abs(z - z0) < .05, `ville ${z} au lieu de ${z0}`) });
const t = await page({ viewport: { width: 820, height: 1180 }, hasTouch: true }); const t0z = await t.evaluate(() => window.__homeZ);
await check('tablette : portrait, paysage, portrait garde la ville', async () => {
  await t.setViewportSize({ width: 1180, height: 820 }); await t.waitForTimeout(800); assert.ok(await t.evaluate(() => window.__homeZ) > .3, 'paysage');
  await t.setViewportSize({ width: 820, height: 1180 }); await t.waitForTimeout(800); const z = await t.evaluate(() => window.__homeZ);
  assert.ok(Math.abs(z - t0z) < .05, `ville ${z} au lieu de ${t0z} `) });
const o = await page(phone);
await check('⋯ ouvert puis entrer dans un lieu : Nuit/Son se referment', async () => {
  await o.click('#plus'); await o.locator('#page a[href="#seo"]').click(); await o.waitForTimeout(900);
  assert.ok(!(await o.locator('.ctl').isVisible())) });
await check('la page texte se laisse agrandir au pincement', async () => {
  assert.notEqual(await o.evaluate(() => getComputedStyle(document.body).touchAction), 'pan-x pan-y');
  assert.equal(await o.evaluate(() => { const ev = new Event('gesturestart', { cancelable: true }); document.getElementById('page').dispatchEvent(ev); return ev.defaultPrevented }), false) });
const h = await page(desk);
await check('ordinateur : entrée inchangée (trajet en voiture)', async () => {
  await h.evaluate(() => location.hash = 'boutique'); let trip = false; const t0 = Date.now();
  while (Date.now() - t0 < 2500 && !trip) { trip = await h.evaluate(() => document.body.classList.contains('trip')); await h.waitForTimeout(50) }
  assert.ok(trip) });
await check('ordinateur : ni page téléphone ni ⋯', async () => { assert.ok(!(await h.locator('#page').isVisible())); assert.ok(!(await h.locator('#plus').isVisible())) });
await check('aucune erreur JavaScript', async () => assert.deepEqual(errs, []));
await b.close(); console.log(fails ? fails + ' échec(s)' : 'tout passe'); process.exit(fails ? 1 : 0);
