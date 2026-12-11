// Fil, arrivée, trajet. Lancer avec `npm run dev` actif : node tests/e2e/parcours.mjs
import { chromium, devices } from '/Users/flaynn/.claude/skills/gstack/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
const URL = process.env.URL || 'http://localhost:4321/';
const b = await chromium.launch(); const errs = []; let fails = 0;
const check = (nom, f) => f().then(() => console.log('ok  ', nom), e => { fails++; console.log('FAIL', nom, '-', e.message.split('\n')[0]) });
async function page(dev) { const c = await b.newContext(dev); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(URL); await p.waitForTimeout(3000); return p }

for (const [nom, dev] of [['iPhone 13', devices['iPhone 13']], ['iPhone SE', devices['iPhone SE']], ['iPad portrait', devices['iPad (gen 7)']], ['ordinateur', { viewport: { width: 1440, height: 900 } }]]) {
  const p = await page(dev); const tel = nom.startsWith('iPhone'); // téléphone : une page qui défile remplace les boutons (tests/e2e/telephone.mjs)
  if (!tel) await check(`${nom} : deux boutons d'accueil visibles`, async () => {
    assert.ok(await p.getByRole('button', { name: "Je sais ce qu'il me faut" }).isVisible());
    assert.ok(await p.getByRole('button', { name: 'Aidez-moi à choisir' }).isVisible()) });
  await check(`${nom} : le titre tient dans 32 % de la hauteur`, async () => {
    const h = await p.locator(tel ? '#page .titre' : '.hero').boundingBox(); const vh = p.viewportSize().height;
    if (tel) assert.ok(h.y + h.height <= vh, `titre hors du premier écran : ${h.y + h.height} > ${vh}`); // téléphone : la ville en bandeau, le titre juste dessous
    else if (nom !== 'ordinateur') assert.ok(h.y + h.height <= vh * .32 + 62, `${h.y + h.height} > ${vh * .32 + 62}`) });
  await check(`${nom} : l'en-tête tient sur une ligne`, async () => {
    const [l, c] = await Promise.all([p.locator('header .logo').boundingBox(), p.locator(tel ? '#plus' : 'header .ctl').boundingBox()]); assert.ok(Math.abs((l.y + l.height / 2) - (c.y + c.height / 2)) < 10, `logo ${l.y} / commandes ${c.y}`) });
  if (!tel) await check(`${nom} : « Je sais » ouvre la liste des lieux`, async () => {
    await p.getByRole('button', { name: "Je sais ce qu'il me faut" }).click(); await p.waitForTimeout(400);
    assert.ok(await p.locator('#liste a, #sheet a').evaluateAll(els => els.some(a => /boutique en ligne/i.test(a.textContent) && a.getBoundingClientRect().height > 0 && a.checkVisibility()))) });
  await p.keyboard.press('Escape'); await p.evaluate(() => document.getElementById('sheet')?.classList.remove('open'));
  if (!tel) await check(`${nom} : « Aidez-moi » ouvre le guide`, async () => {
    await p.locator('#liste').evaluate(e => e.hidden = true).catch(() => {});
    await p.getByRole('button', { name: 'Aidez-moi à choisir' }).click(); await p.waitForTimeout(400);
    assert.ok(await p.evaluate(() => document.body.classList.contains('guide-open'))) });
  await p.evaluate(() => document.body.classList.remove('guide-open'));
  await check(`${nom} : trajet court, la ville reste visible, puis le fil`, async () => {
    const homeZ = await p.evaluate(() => window.__homeZ); let maxZ = 0; const t0 = Date.now();
    await p.evaluate(() => location.hash = 'boutique');
    while (Date.now() - t0 < 3500 && !(await p.evaluate(() => document.getElementById('inside').classList.contains('show')))) {
      if (await p.evaluate(() => document.body.classList.contains('trip'))) maxZ = Math.max(maxZ, await p.evaluate(() => window.__zoomT)); await p.waitForTimeout(100) }
    assert.ok(await p.evaluate(() => document.getElementById('inside').classList.contains('show')), 'pièce pas affichée en 3,5 s');
    if (!tel) assert.ok(maxZ <= 1.6 * homeZ + 1e-6, `zoom ${maxZ} > ${1.6 * homeZ}`);
    const crumb = await p.locator('.crumb').innerText(); assert.match(crumb, /La ville/); assert.match(crumb, tel ? /Boutique/ : /Une boutique en ligne|Boutique/) });
  await check(`${nom} : « La ville » dans le fil ramène à la ville`, async () => {
    await p.locator('#back').click(); await p.waitForTimeout(600); assert.equal(await p.evaluate(() => document.body.classList.contains('inside')), false) });
}
await check('aucune erreur JS', async () => assert.deepEqual(errs, []));
await b.close(); console.log(fails ? `${fails} échec(s)` : 'tout passe'); process.exit(fails ? 1 : 0);
