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
  // le bandeau est plus fin (1,6), mais lui seul est dessiné : pas plus de pixels que le plein écran à 1,25
  const [pr, part] = await p.evaluate(() => [window.__pr, (document.querySelector('.band').offsetHeight + 24) / innerHeight]); assert.ok(pr * pr * part <= 1.25 ** 2, `budget ${pr * pr * part}`); assert.equal(await p.evaluate(() => window.__shadow), 512) });
const d = await page(desk);
await check('ordinateur : rendu inchangé', async () => assert.equal(await d.evaluate(() => window.__shadow), 2048));

const open = pg => pg.evaluate(() => document.getElementById('inside').classList.contains('show'));
const c = await page(phone);
await check("une page de site : qui, quoi, offres, réalisations, contact", async () => {
  const t = await c.locator('#page').innerText();
  assert.match(t, /Dev full stack · Ads · Automatisation IA/i); assert.match(t, /Ce que je construis pour vous/i); assert.match(t, /Déjà en ligne/i); assert.match(t, /On en parle/i);
  assert.equal(await c.locator('#page .l a[href^="#"]').count(), 10); assert.equal(await c.locator('#page a[href="/contact"]').count(), 1) });
await check("deux lieux nommés avec leur prix ; ni zoom, ni titre flottant, ni boutons d'accueil", async () => {
  await c.waitForFunction(() => document.body.classList.contains('pose')); await c.waitForTimeout(600);
  const t = await c.locator('#tags a:visible').allInnerTexts(); assert.equal(t.length, 2, t.join(' | ')); assert.match(t.join(' '), /Un site simple\s+dès 490 €/); assert.match(t.join(' '), /Google Ads\s+audit 190 €/);
  assert.ok(!(await c.locator('#zoom').isVisible()));
  assert.ok(!(await c.locator('.hero').isVisible())); assert.ok(!(await c.locator('#cta-sais').isVisible())) });
const z0f = await c.evaluate(() => window.__homeZ);
await check('la ville tient dans le bandeau', async () => assert.ok(z0f > .4));
await check('la langue : bas de page et menu ⋯ mènent à /en/', async () => {
  assert.equal(await c.locator('#page a.lang').getAttribute('href'), '/en/');
  await c.click('#plus'); const l = c.locator('.ctl a.lang'); assert.ok(await l.isVisible()); assert.equal(await l.getAttribute('href'), '/en/'); await c.click('#plus') });
await check('⋯ ouvre Nuit / Son', async () => {
  assert.ok(!(await c.locator('#b-night').isVisible())); await c.click('#plus'); assert.ok(await c.locator('#b-night').isVisible()); await c.click('#plus') });
await check('Me faire guider ouvre Ren', async () => {
  await c.locator('#p-guide').click(); await c.waitForTimeout(300); assert.ok(await c.evaluate(() => document.body.classList.contains('guide-open')));
  await c.click('#gclose'); await c.waitForTimeout(300) });
const e = await page(phone, '', { init: () => { window.__asked = false; window.DeviceOrientationEvent = window.DeviceOrientationEvent || function () {}; DeviceOrientationEvent.requestPermission = async () => { window.__asked = true; return 'granted' } } });
await check("inclinaison : accès demandé au premier toucher", async () => { await e.mouse.click(195, 200); assert.equal(await e.evaluate(() => window.__asked), true) });
await check('toucher une offre : la page s\'efface, Ren y va en voiture, puis la pièce', async () => {
  await e.evaluate(() => document.getElementById('page').scrollTop = 400); await e.waitForTimeout(300);
  const r = await e.evaluate(() => new Promise(res => { const t0 = performance.now(); let trip = false, cache = false; document.querySelector('#page a[href="#boutique"]').click();
    const iv = setInterval(() => { const tr = document.body.classList.contains('trip'); trip ||= tr; if (tr) cache ||= getComputedStyle(document.getElementById('page')).pointerEvents === 'none';
      const ok = document.getElementById('inside').classList.contains('show'); if (ok || performance.now() - t0 > 5000) { clearInterval(iv); res({ ok, trip, cache }) } }, 20) }));
  assert.ok(r.trip, 'pas de trajet'); assert.ok(r.cache, 'la page cache la ville pendant le trajet'); assert.ok(r.ok, 'pièce pas affichée') });
await check("dans une pièce, le haut de l'écran appartient à la pièce (rien d'invisible dessus)", async () => {
  await e.waitForTimeout(500); assert.equal(await e.evaluate(() => document.elementFromPoint(195, 150).closest('#inside')?.id), 'inside') });
await check('La ville ramène au même endroit de la page', async () => {
  await e.click('#back'); await e.waitForTimeout(1200); assert.ok(!(await open(e)));
  assert.ok(Math.abs(await e.evaluate(() => window.__page) - 400) < 5) });
const k = await page(phone);
await check('toucher l\'écran pendant le trajet le passe', async () => {
  await k.click('#page a[href="#seo"]'); await k.waitForFunction(() => document.body.classList.contains('trip'), null, { timeout: 5000 });
  await k.mouse.click(195, 300); await k.waitForTimeout(1200); assert.ok(await open(k)) });
await check('le logo ramène à l\'accueil, en haut de la page', async () => {
  await k.click('header .logo'); await k.waitForTimeout(1200); assert.ok(!(await open(k)));
  assert.ok(await k.locator('#page').isVisible()); assert.equal(await k.evaluate(() => window.__page), 0) });
const v = await page(phone);
await check('toucher un bâtiment dans le bandeau y emmène en voiture', async () => {
  const [x, y] = await v.evaluate(() => window.__xy(4)); await v.mouse.click(x, y + 30);
  await v.waitForFunction(() => document.body.classList.contains('trip'), null, { timeout: 5000 });
  assert.equal(await v.evaluate(() => location.hash.slice(1)), 'google-ads') });
const w = await page(phone);
await check("toucher l'étiquette d'un lieu dans le bandeau y emmène aussi", async () => {
  const q = await w.locator('#tags a', { hasText: 'Un site simple' }).boundingBox(); assert.ok(q.height >= 44, 'zone tactile'); await w.mouse.click(q.x + q.width / 2, q.y + q.height / 2);
  await w.waitForFunction(() => document.body.classList.contains('trip'), null, { timeout: 5000 }); assert.equal(await w.evaluate(() => location.hash), '#site-simple') });
const s = await page(phone);
await check("entrer pendant l'arrivée : les étiquettes et les lumières ne restent pas éteintes", async () => {
  await s.reload(); await s.waitForSelector('#page a[href="#seo"]'); await s.evaluate(() => document.querySelector('#page a[href="#seo"]').click()); await s.waitForFunction(() => document.getElementById('inside').classList.contains('show'), null, { timeout: 9000 });
  await s.click('#back'); await s.waitForTimeout(3000); assert.ok(await s.evaluate(() => document.body.classList.contains('pose'))); assert.equal(await s.locator('#tags a:visible').count(), 2) });
await check("« Me faire guider » à l'écran : le bouton rond de Ren s'efface, puis revient en défilant", async () => {
  assert.ok(!(await s.locator('#guide-btn').isVisible())); await s.evaluate(() => document.getElementById('page').scrollTop = 900); await s.waitForTimeout(300); assert.ok(await s.locator('#guide-btn').isVisible()) });
const x = await page(phone);
await check('Explorer la ville : plein écran, glisser déplace la ville, étiquettes visibles', async () => {
  await x.click('#explorer'); await x.waitForTimeout(900);
  assert.ok(await x.evaluate(() => document.body.classList.contains('explore')));
  assert.equal(await x.evaluate(() => getComputedStyle(document.getElementById('page')).pointerEvents), 'none');
  assert.ok(await x.locator('#tags a:visible').count() > 0, 'étiquettes');
  const [px, py] = await x.evaluate(() => { for (let y = 300; y < 560; y += 20) for (let x = 60; x < 330; x += 20) if (document.elementFromPoint(x, y)?.id === 'gl') return [x, y] }); // un point de ville sans étiquette
  const f0 = await x.evaluate(() => window.__focus); await x.mouse.move(px, py); await x.mouse.down(); await x.mouse.move(px - 60, py - 80, { steps: 6 }); await x.mouse.up(); await x.waitForTimeout(300);
  assert.notDeepEqual(await x.evaluate(() => window.__focus), f0, 'la ville ne bouge pas') });
await check('Explorer la ville : on en sort, la page revient', async () => {
  await x.click('#explorer-fin'); await x.waitForTimeout(700);
  assert.ok(!(await x.evaluate(() => document.body.classList.contains('explore')))); assert.ok(await x.locator('#page').isVisible()) });
const hz = await page({ ...phone, viewport: { width: 390, height: 1500 } });
await check('la hauteur de l\'écran change après le chargement (Safari, WhatsApp) : la ville se recadre', async () => {
  await hz.setViewportSize({ width: 390, height: 664 }); await hz.waitForTimeout(1200);
  const z = await hz.evaluate(() => window.__homeZ); assert.ok(Math.abs(z - z0f) < .05, `ville ${z} au lieu de ${z0f}`) });
const g = await page(phone, '#boutique');
await check('lien direct #boutique puis retour à la page', async () => {
  await g.waitForTimeout(1000); assert.ok(await open(g)); await g.click('#back'); await g.waitForTimeout(1200);
  assert.ok(await g.locator('#page').isVisible()) });
const n = await page(phone);
await check('nuit lisible', async () => {
  await n.click('#plus'); if (!(await n.evaluate(() => document.body.classList.contains('night')))) await n.click('#b-night'); await n.waitForTimeout(800); // le soir, la nuit est déjà là
  assert.ok(await n.evaluate(() => document.body.classList.contains('night')));
  const r = await n.evaluate(() => { const lum = s => { const [r, g, b] = s.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b };
    const t = lum(getComputedStyle(document.querySelector('#page .titre')).color), bg = lum(getComputedStyle(document.querySelector('#page .ct')).backgroundColor); return (Math.max(t, bg) + .05) / (Math.min(t, bg) + .05) });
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
  await m.click('#back'); await m.evaluate(() => document.getElementById('page').scrollTop = 0); await m.waitForFunction(() => window.__pr > 1.25, null, { timeout: 5000 }); await m.setViewportSize({ width: 1024, height: 768 }); await m.waitForTimeout(800);
  assert.ok(await m.evaluate(() => window.__pr) <= 1.25, 'la finesse du bandeau ne passe pas en plein écran');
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
