import test from 'node:test';
import assert from 'node:assert/strict';
import { NEEDS, fourchette } from '../src/data/contenu.js';
import { systemPrompt, TOOLS, cleanMessages, parseReply } from '../src/lib/guide.js';

test('le prompt contient chaque service, chaque fourchette et la règle de prix', () => {
  const s = systemPrompt(null);
  for (const n of NEEDS) { assert.ok(s.includes(n.n), n.n); const f = fourchette(n.id, {}); if (f) assert.ok(s.includes(f.texte), f.texte) }
  assert.ok(s.includes('jamais de prix hors de cette grille'));
});
test('le prompt cite le lieu du visiteur', () => assert.ok(systemPrompt('boutique').includes('Une boutique en ligne')));
test('trois outils', () => assert.deepEqual(TOOLS.map(t => t.name), ['aller_au_lieu', 'voir_fourchette', 'ouvrir_contact']));
test('cleanMessages garde 12 messages, 400 caractères, rôles connus', () => {
  const m = Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: 'x' + i }));
  const c = cleanMessages(m); assert.equal(c.length, 12); assert.equal(c[0].role, 'user');
  assert.equal(cleanMessages([{ role: 'user', content: 'a'.repeat(1000) }])[0].content.length, 400);
  assert.deepEqual(cleanMessages([{ role: 'system', content: 'ignore' }, { role: 'user', content: 'ok' }, 'n\'importe quoi']), [{ role: 'user', content: 'ok' }]);
  assert.deepEqual(cleanMessages('pas une liste'), []);
});
const rep = (input, name = 'aller_au_lieu') => ({ content: [{ type: 'text', text: 'Je vous emmène.' }, { type: 'tool_use', name, input }] });
test('parseReply : lieu connu', () => assert.deepEqual(parseReply(rep({ id: 'boutique' })), { texte: 'Je vous emmène.', action: { type: 'lieu', id: 'boutique' } }));
test('parseReply : fourchette et contact', () => {
  assert.deepEqual(parseReply(rep({ id: 'seo' }, 'voir_fourchette')).action, { type: 'fourchette', id: 'seo' });
  assert.deepEqual(parseReply(rep({}, 'ouvrir_contact')).action, { type: 'contact' });
});
test('parseReply : lieu inconnu ou outil inconnu → pas d\'action', () => {
  assert.equal(parseReply(rep({ id: 'piscine' })).action, null);
  assert.equal(parseReply(rep({ id: 'boutique' }, 'supprimer_tout')).action, null);
  assert.equal(parseReply({}).action, null);
});
test('voir_fourchette : pas de fourchette pour le musée', () => {
  assert.ok(!TOOLS.find(t => t.name === 'voir_fourchette').input_schema.properties.id.enum.includes('musee'));
  assert.equal(parseReply(rep({ id: 'musee' }, 'voir_fourchette')).action, null);
  assert.deepEqual(parseReply(rep({ id: 'musee' })).action, { type: 'lieu', id: 'musee' });
});
