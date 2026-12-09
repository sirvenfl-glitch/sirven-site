// POST /api/guide : le guide Ren. Reçoit {messages, lieu}, renvoie {texte, action}.
// La clé ANTHROPIC_API_KEY reste sur le serveur (variable Vercel). Le vrai plafond est celui de la console Anthropic.
import Anthropic from '@anthropic-ai/sdk';
import { systemPrompt, TOOLS, cleanMessages, parseReply } from '../../lib/guide.js';

export const prerender = false;

const ORIGINES = /^https:\/\/((www\.)?sirven\.dev|sirven-site-[a-z0-9-]*-sirvenfl-7998s-projects\.vercel\.app)$|^http:\/\/localhost(:\d+)?$/;
// ponytail: limite par instance serveur, contournable ; Upstash si un abus réel apparaît
const vus = new Map();
function tropDeRequetes(ip) {
  const now = Date.now(), t = (vus.get(ip) || []).filter(x => now - x < 600_000);
  t.push(now); vus.set(ip, t);
  if (vus.size > 5000) vus.clear();
  return t.length > 30;
}
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });

export async function POST({ request, clientAddress }) {
  if (!ORIGINES.test(request.headers.get('origin') || '')) return json({ erreur: 'origine' }, 403);
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || clientAddress || '?';
  if (tropDeRequetes(ip)) return json({ erreur: 'limite' }, 429);
  const cle = import.meta.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY;
  if (!cle) return json({ erreur: 'indisponible' }, 503);
  let body; try { body = await request.json() } catch { return json({ erreur: 'format' }, 400) }
  const messages = cleanMessages(body?.messages);
  if (!messages.length) return json({ erreur: 'format' }, 400);
  try {
    const client = new Anthropic({ apiKey: cle, timeout: 15_000, maxRetries: 0 });
    const r = await client.messages.create({
      model: 'claude-haiku-5-5', max_tokens: 300,
      thinking: { type: 'disabled' }, output_config: { effort: 'low' }, // réponses courtes et rapides
      system: systemPrompt(typeof body.lieu === 'string' ? body.lieu : null, body.lang === 'en' ? 'en' : 'fr'),
      tools: TOOLS, tool_choice: { type: 'auto', disable_parallel_tool_use: true },
      messages,
    });
    const out = parseReply(r);
    if (!out.texte && !out.action) return json({ erreur: 'vide' }, 503);
    return json(out);
  } catch {
    return json({ erreur: 'indisponible' }, 503);
  }
}
