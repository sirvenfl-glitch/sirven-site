// Pièce et fourchette. Lancer avec `npm run dev` actif : node tests/e2e/fourchette.mjs
// Le script Google est intercepté : rien ne part vraiment.
import { chromium, devices } from '/Users/flaynn/.claude/skills/gstack/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const URL = process.env.URL || 'http://localhost:4321/';
const BRIEF = (readFileSync(new globalThis.URL('../../.env', import.meta.url), 'utf8').match(/PUBLIC_BRIEF_URL=(.*)/) || [])[1]?.trim();
const b = await chromium.launch(); const errs = []; let fails = 0;
const check = (nom, f) => f().then(() => console.log('ok  ', nom), e => { fails++; console.log('FAIL', nom, '-', e.message.split('\n')[0]) });
const plain = s => s.replace(/[  ]/g, ' ');
async function page(dev, hash) { const c = await b.newContext(dev); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  p.sent = []; await p.route(u => BRIEF && u.href.startsWith(BRIEF), async r => { p.sent.push(JSON.parse(r.request().postData())); await r.fulfill({ contentType: 'application/json', body: '{"ok":true}' }) });
  await p.goto(URL + '#' + hash); await p.waitForFunction(() => document.getElementById('inside').classList.contains('show'), null, { timeout: 8000 }); await p.waitForTimeout(500); return p }

for (const [nom, dev] of [['iPhone 13', devices['iPhone 13']], ['ordinateur', { viewport: { width: 1440, height: 900 } }]]) {
  const p = await page(dev, 'boutique'); const vp = p.viewportSize();
  await check(`${nom} : la pièce 3D reste visible`, async () => {
    const r = await p.locator(nom === 'ordinateur' ? '#inside' : '#inside > :first-child').boundingBox(); // téléphone : le panneau défile par-dessus la pièce, son contenu commence sous elle
    if (nom === 'ordinateur') assert.ok(r.width <= vp.width * .52, `largeur ${r.width}`);
    else assert.ok(r.y >= vp.height * .3, `panneau commence à ${r.y}`) });
  await check(`${nom} : ordre des parties`, async () => {
    const t = await p.locator('#inside .t, #inside .wing h3').evaluateAll(els => els.map(e => e.textContent.trim()));
    assert.deepEqual(t, ["Ce qu'on fait", 'Combien', 'En combien de temps', 'Déjà réalisé']) });
  await check(`${nom} : « Voir ma fourchette » visible sans défiler`, async () => {
    const r = await p.getByRole('button', { name: 'Voir ma fourchette' }).boundingBox(); assert.ok(r && r.y + r.height <= vp.height, JSON.stringify(r)) });
  await check(`${nom} : la fourchette se resserre avant l'e-mail`, async () => {
    await p.getByRole('button', { name: 'Voir ma fourchette' }).click(); await p.waitForTimeout(300);
    assert.match(await p.locator('.crumb').innerText(), /fourchette/i);
    await p.getByRole('button', { name: '20 à 100' }).click();
    assert.equal(plain(await p.locator('#f-prix').innerText()), '1 500 € à 2 200 €');
    assert.equal(await p.getByRole('button', { name: /PDF/ }).count(), 0) });
  await check(`${nom} : envoi trop rapide ou sans e-mail refusé avec un message`, async () => {
    await p.fill('#f-nom', 'Test Visiteur'); await p.getByRole('button', { name: 'Recevoir mon devis précis' }).click();
    assert.match(await p.locator('#f-msg').innerText(), /e-mail/i); assert.equal(p.sent.length, 0) });
  await check(`${nom} : envoi valide avec la fourchette, puis écran de fin`, async () => {
    await p.fill('#f-mail', 'test@exemple.fr'); await p.check('#f-ok'); await p.waitForTimeout(5200);
    await p.getByRole('button', { name: 'Recevoir mon devis précis' }).click(); await p.waitForTimeout(800);
    assert.equal(p.sent.length, 1); const s = p.sent[0];
    assert.equal(plain(s.fourchette), '1 500 € à 2 200 €'); assert.equal(s.need, 'boutique'); assert.equal(s.contact.email, 'test@exemple.fr'); assert.ok(s.ms > 5000);
    for (const n of ['Télécharger ma fourchette (PDF)', 'Écrire à Sirven', 'Retour à la ville']) assert.ok(await p.getByRole('button', { name: n }).or(p.getByRole('link', { name: n })).first().isVisible(), n);
    assert.match(await p.locator('.crumb').innerText(), /Envoyé/) });
}
const q = await page(devices['iPhone 13'], 'entreprise');
await check('sur-mesure : pas de fourchette, audit offert', async () => {
  await q.getByRole('button', { name: "Demander l'audit offert" }).click(); await q.waitForTimeout(300);
  assert.equal(await q.locator('#f-prix').count(), 0); assert.ok(await q.locator('#f-mail').isVisible()) });
const g = await page(devices['iPhone 13'], 'google-ads');
await check('Google Ads : lien visible vers la page du service', async () => assert.ok(await g.locator('#inside a[href="/google-ads"]').isVisible()));
await check('Google Ads : audit puis mensuel', async () => {
  await g.getByRole('button', { name: 'Voir ma fourchette' }).click(); await g.waitForTimeout(300);
  assert.equal(plain(await g.locator('#f-prix').innerText()), 'audit 190 €, mise en place 490 €, puis 490 € par mois') });
await check('aucune erreur JS', async () => assert.deepEqual(errs, []));
await b.close(); console.log(fails ? `${fails} échec(s)` : 'tout passe'); process.exit(fails ? 1 : 0);
