// Reçoit les briefs du site sirven.dev : une ligne dans la feuille « Briefs », un e-mail pour vous.
// À coller dans Extensions > Apps Script d'une feuille Google. Mode d'emploi : outils/BRIEFS.md
const BESOINS = ['site-simple','boutique','refonte','automatisation','google-ads','social-ads','seo','maintenance','entreprise'];

function doPost(e) {
  try {
    const raw = e.postData.contents;
    if (raw.length > 20000) return out({ok: false});
    const b = JSON.parse(raw), c = b.contact || {};
    // un vrai visiteur met plus de 5 secondes à répondre au guide ; un e-mail valide est obligatoire
    if (!BESOINS.includes(b.need) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email || '') || !(b.ms > 5000)) return out({ok: false});
    // garde-fou : 30 briefs par tranche de 10 minutes au plus
    const cache = CacheService.getScriptCache(), n = +(cache.get('n') || 0);
    if (n >= 30) return out({ok: false});
    cache.put('n', String(n + 1), 600);
    const rep = Object.values(b.answers || {}).map(a => a.q + ' : ' + a.v).join('\n');
    feuille().appendRow([new Date(), b.ref, b.needName, c.nom, c.email, c.tel || '', rep, JSON.stringify(b)].map(sur));
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      replyTo: c.email,
      subject: 'Nouveau brief ' + b.ref + ' · ' + b.needName + ' · ' + c.nom,
      body: c.nom + '\n' + c.email + (c.tel ? '\n' + c.tel : '') + '\n\n' + b.needName + ' (' + (b.price || '') + ')\n\n' + rep +
        '\n\nOuvrez outils/devis.html puis « Charger les briefs reçus » pour préparer le devis.'
    });
    return out({ok: true});
  } catch (err) {
    return out({ok: false});
  }
}

// Lecture par l'outil devis, protégée par la clé CLE (Paramètres du projet > Propriétés du script)
function doGet(e) {
  const cle = PropertiesService.getScriptProperties().getProperty('CLE');
  if (!cle || e.parameter.cle !== cle) return out({ok: false});
  const lignes = feuille().getDataRange().getValues().slice(1);
  return out({ok: true, briefs: lignes.map(l => { try { return JSON.parse(String(l[7]).replace(/^'/, '')); } catch (x) { return null; } })});
}

function feuille() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName('Briefs');
  if (!s) { s = ss.insertSheet('Briefs'); s.appendRow(['Date', 'Réf.', 'Besoin', 'Nom', 'E-mail', 'Téléphone', 'Réponses', 'Données']); }
  return s;
}
// une valeur qui commence par = + - @ serait lue comme une formule par la feuille
function sur(v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
