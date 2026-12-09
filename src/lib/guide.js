// Le guide Ren côté serveur : ce que l'IA sait (tiré de contenu.js), ses trois actions, et les garde-fous.
import { NEEDS, WORKS, fourchette } from '../data/contenu.js';

const IDS = NEEDS.map(n => n.id);

export function systemPrompt(lieu, lang = 'fr') {
  const services = NEEDS.map(n => {
    const f = fourchette(n.id, {});
    return [`## ${n.n} (id : ${n.id})`, n.line + '.',
      f ? `Fourchette : ${f.texte}.` : n.musee ? 'Pas de prix : ce sont les réalisations.' : 'Pas de fourchette : audit offert, puis devis.',
      n.price ? `Prix affiché : ${n.price}.` : '',
      n.ensemble ? 'Inclus : ' + n.ensemble.join(' ; ') + '.' : '',
      n.options ? 'En option : ' + n.options.join(' ; ') + '.' : '',
      n.garantie || '', n.delai ? `Délai : ${n.delai}.` : ''].filter(Boolean).join('\n');
  }).join('\n\n');
  const works = WORKS.map(w => `- ${w.cat} : ${w.items.map(i => i.name).join(', ')}`).join('\n');
  const ici = NEEDS.find(n => n.id === lieu);
  return `Tu es Ren, le guide du site de Sirven, développeur web indépendant (sirven.dev). Le site est une petite ville : chaque lieu est un service.
Ton rôle : comprendre ce dont le visiteur a besoin et l'emmener au bon lieu, à sa fourchette de prix, ou vers le contact.

Règles :
- Réponds en 2 ou 3 phrases simples, dans la langue du visiteur, sans liste ni mise en forme.
- Prix : jamais de prix hors de cette grille. Si un prix n'y est pas, dis que Sirven envoie un devis précis sous 24 h.
- Délais : seulement ceux écrits ci-dessous. Ne promets rien d'autre.
- Ne parle que des services de Sirven. Pour tout le reste, ramène poliment au sujet.
- Finis toujours par une étape suivante, et utilise un outil dès que le besoin est clair.
- Si tu ne sais pas, propose d'écrire à Sirven (outil ouvrir_contact).

Services :
${services}

Réalisations (lieu « musee ») :
${works}
${lang === 'en' ? '\nLe visiteur lit la version anglaise du site : réponds en anglais, prix en euros écrits à l\'anglaise (€490).' : ''}${ici ? `\nLe visiteur est en ce moment dans le lieu : ${ici.n} (id : ${ici.id}).` : '\nLe visiteur est dans la ville, devant les lieux.'}`;
}

const F_IDS = IDS.filter(id => id !== 'musee'); // le musée montre des réalisations : pas de fourchette
const idProp = ids => ({ type: 'object', properties: { id: { type: 'string', enum: ids } }, required: ['id'], additionalProperties: false });
export const TOOLS = [
  { name: 'aller_au_lieu', description: 'Emmène le visiteur au lieu du service qui correspond à son besoin.', input_schema: idProp(IDS), strict: true },
  { name: 'voir_fourchette', description: 'Ouvre la fourchette de prix d\'un service : quelques questions, puis le prix. À utiliser quand le visiteur demande combien ça coûte.', input_schema: idProp(F_IDS), strict: true },
  { name: 'ouvrir_contact', description: 'Ouvre la page pour écrire à Sirven.', input_schema: { type: 'object', properties: {}, additionalProperties: false }, strict: true },
];

// ponytail: le serveur ne fait confiance à rien de ce qu'envoie le navigateur
export function cleanMessages(msgs) {
  if (!Array.isArray(msgs)) return [];
  const ok = msgs.filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map(m => ({ role: m.role, content: m.content.slice(0, 400) })).slice(-12);
  while (ok.length && ok[0].role !== 'user') ok.shift(); // l'API veut un premier message du visiteur
  return ok;
}

const ACTIONS = { aller_au_lieu: 'lieu', voir_fourchette: 'fourchette', ouvrir_contact: 'contact' };
export function parseReply(json) {
  const blocks = Array.isArray(json?.content) ? json.content : [];
  const texte = blocks.filter(b => b.type === 'text').map(b => b.text).join(' ').trim();
  const t = blocks.find(b => b.type === 'tool_use' && ACTIONS[b.name]);
  let action = null;
  if (t) {
    const type = ACTIONS[t.name];
    if (type === 'contact') action = { type };
    else if ((type === 'fourchette' ? F_IDS : IDS).includes(t.input?.id)) action = { type, id: t.input.id };
  }
  return { texte, action };
}
