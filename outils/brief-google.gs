// Reçoit les briefs du site sirven.dev : une ligne dans la feuille « Briefs », un e-mail pour vous.
// À coller dans Extensions > Apps Script d'une feuille Google. Mode d'emploi : outils/BRIEFS.md
const BESOINS = ['site-simple','boutique','refonte','automatisation','google-ads','social-ads','seo','maintenance','entreprise'];

function doPost(e) {
  try {
    const raw = e.postData.contents;
    if (raw.length > 20000) return out({ok: false});
    const b = JSON.parse(raw), c = b.contact || {};
    if (b.type === 'simulation') return simulation(b);
    if (b.type === 'contact') return contact(b);
    // un vrai visiteur met plus de 5 secondes à répondre au guide ; un e-mail valide est obligatoire
    if (!BESOINS.includes(b.need) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email || '') || !(b.ms > 5000)) return out({ok: false});
    // garde-fou : 30 briefs par tranche de 10 minutes au plus
    const cache = CacheService.getScriptCache(), n = +(cache.get('n') || 0);
    if (n >= 30) return out({ok: false});
    cache.put('n', String(n + 1), 600);
    const rep = Object.values(b.answers || {}).map(a => a.q + ' : ' + a.v).join('\n');
    feuille().appendRow([new Date(), b.ref, b.needName, c.nom, c.email, c.tel || '', rep, JSON.stringify(b), b.fourchette || ''].map(sur));
    // quota d'e-mails épuisé : le brief reste dans la feuille, le visiteur ne voit pas d'erreur
    try { MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      replyTo: c.email,
      subject: 'Nouveau brief ' + b.ref + ' · ' + b.needName + ' · ' + c.nom,
      body: c.nom + '\n' + c.email + (c.tel ? '\n' + c.tel : '') + (b.source ? '\nVient de : ' + String(b.source).slice(0, 60) : '') + '\n\n' + b.needName + ' (' + (b.price || '') + ')' + (b.fourchette ? '\nFourchette affichée : ' + b.fourchette : '') + '\n\n' + rep +
        '\n\nOuvrez outils/devis.html puis « Charger les briefs reçus » pour préparer le devis.'
    }); } catch (x) {}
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
  if (!s) { s = ss.insertSheet('Briefs'); s.appendRow(['Date', 'Réf.', 'Besoin', 'Nom', 'E-mail', 'Téléphone', 'Réponses', 'Données', 'Fourchette']); }
  // feuille créée avant la colonne Fourchette : on ajoute l'en-tête
  if (s.getRange(1, 9).getValue() === '') s.getRange(1, 9).setValue('Fourchette');
  return s;
}
// une valeur qui commence par = + - @ serait lue comme une formule par la feuille
function sur(v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// ===== Devis simulé (pièce « Sur-mesure » du site) : envoyé au visiteur qui le demande =====
// Même table que METIERS dans src/pages/index.astro : garder les deux pareilles.
const METIERS = {
  'Plombier': [['Déplacement et diagnostic',1,60],["Remplacement d'un chauffe-eau 200 L",1,890],["Main-d'œuvre (heures)",3,55]],
  'Électricien': [['Diagnostic du tableau',1,80],['Mise aux normes du tableau électrique',1,1150],['Ajout de prises',4,65]],
  'Peintre': [['Protection et préparation',1,180],['Murs et plafond, 2 couches (m²)',38,24],['Fournitures',1,140]],
  'Menuisier': [['Prise de mesures sur place',1,50],['Placard sur mesure, 2 portes',1,1380],['Pose',1,220]],
  'Paysagiste': [['Taille des haies (mètres)',45,6],['Tonte et évacuation',1,120],["Plantation d'un massif",1,340]],
  'Photographe': [['Séance photo, 2 h',1,290],['Retouche (photos)',25,8],['Galerie en ligne',1,40]],
  'Coach sportif': [['Bilan de départ',1,60],['Séances individuelles',10,55],['Programme personnalisé',1,90]],
  'Traiteur': [['Pièces salées',120,2.2],['Pièces sucrées',80,1.9],['Service (heures)',4,32]]
};

function simulation(b) {
  const txt = (v, n) => String(v || '').trim().slice(0, n);
  const m = txt(b.metier, 40), ent = txt(b.entreprise, 40) || 'Votre entreprise', num = txt(b.num, 20) || '2026-014', email = txt(b.email, 80);
  // le texte libre part chez un inconnu : pas de lien ni d'adresse dedans, sinon le formulaire servirait à envoyer du spam
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !(b.ms > 3000) || [m, ent, num].some(v => /https?:|www\.|@|\.[a-z]{2,4}\b/i.test(v))) return out({ok: false});
  // MailApp : ~100 e-mails par jour sur un Gmail gratuit. On en garde 25 pour les vrais briefs.
  if (MailApp.getRemainingDailyQuota() < 25) return out({ok: false});
  // compteur séparé de celui des briefs : un spam sur la simulation ne bloque pas les briefs
  const cache = CacheService.getScriptCache(), n = +(cache.get('ns') || 0), cle = 'sim:' + email.toLowerCase();
  if (n >= 30 || cache.get(cle)) return out({ok: false}); // 30 envois / 10 min en tout, 1 par adresse et par heure
  cache.put('ns', String(n + 1), 600); cache.put(cle, '1', 3600);
  const k = Object.keys(METIERS).find(x => x.toLowerCase() === m.toLowerCase());
  const L = k ? METIERS[k] : [['Prestation' + (m ? ' : ' + m : ''), 1, 400], ['Déplacement', 1, 40], ['Fournitures', 1, 80]];
  const eur = v => v.toFixed(2).replace('.', ',') + ' €', e = v => String(v).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const ht = L.reduce((a, l) => a + l[1] * l[2], 0), td = 'padding:8px 0;border-bottom:1px solid #eee', r = td + ';text-align:right;padding-left:12px';
  const html = '<div style="font:14px/1.5 Arial,sans-serif;color:#14161c;max-width:620px">' +
    '<p>Bonjour,</p><p>Voici le devis que vous avez simulé sur sirven.dev. C\'est un exemple : le vôtre reprendrait vos prestations, vos tarifs et vos mentions, et partirait tout seul quand un client remplit votre formulaire.</p>' +
    '<table style="width:100%;border-collapse:collapse;margin:24px 0"><tr><td colspan="2"><b style="font-size:20px">' + e(ent) + '</b><br><span style="color:#6b6f7b">' + e(m || 'Votre métier') + '</span></td>' +
    '<td colspan="2" style="text-align:right"><b style="font-size:20px">Devis</b><br><span style="color:#6b6f7b">n° ' + e(num) + '</span></td></tr>' +
    L.map(l => '<tr><td style="' + td + '">' + e(l[0]) + '</td><td style="' + r + '">' + l[1] + '</td><td style="' + r + '">' + eur(l[2]) + '</td><td style="' + r + '">' + eur(l[1] * l[2]) + '</td></tr>').join('') +
    '<tr><td colspan="3">Total HT</td><td style="text-align:right">' + eur(ht) + '</td></tr><tr><td colspan="3">TVA 20 %</td><td style="text-align:right">' + eur(ht * .2) + '</td></tr>' +
    '<tr><td colspan="3"><b>Total TTC</b></td><td style="text-align:right"><b>' + eur(ht * 1.2) + '</b></td></tr></table>' +
    '<p style="color:#6b6f7b;font-size:12px">Prix fictifs, pour l\'exemple. Vous voulez le même système pour votre activité ? Répondez simplement à cet e-mail.</p><p>Sirven</p></div>';
  MailApp.sendEmail({to: email, subject: 'Votre devis simulé n° ' + num, htmlBody: html, name: 'Sirven', replyTo: Session.getEffectiveUser().getEmail()});
  feuilleSim().appendRow([new Date(), email, m, ent, num, txt(b.source, 60)].map(sur));
  return out({ok: true});
}
function feuilleSim() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName('Simulations');
  if (!s) { s = ss.insertSheet('Simulations'); s.appendRow(['Date', 'E-mail', 'Métier', 'Entreprise', 'Numéro', 'Vient de']); }
  return s;
}

// ===== Formulaire de la page /contact : une ligne dans « Contacts », un e-mail pour vous =====
function contact(b) {
  const txt = (v, n) => String(v || '').trim().slice(0, n);
  const nom = txt(b.name, 80), email = txt(b.email, 80), desc = txt(b.description, 4000);
  if (!nom || !desc || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !(b.ms > 5000)) return out({ok: false});
  // même plafond que les briefs : 30 messages par tranche de 10 minutes
  const cache = CacheService.getScriptCache(), n = +(cache.get('n') || 0);
  if (n >= 30) return out({ok: false});
  cache.put('n', String(n + 1), 600);
  const projet = [txt(b.projectType, 60), txt(b.budget, 60), txt(b.deadline, 60)].join(' · ') + (b.source ? ' · vient de ' + txt(b.source, 60) : '');
  feuilleContacts().appendRow([new Date(), nom, email, projet, desc].map(sur));
  try { MailApp.sendEmail({to: Session.getEffectiveUser().getEmail(), replyTo: email, subject: 'Nouveau message · ' + nom,
    body: nom + '\n' + email + '\n\n' + projet + '\n\n' + desc}); } catch (x) {}
  return out({ok: true});
}
function feuilleContacts() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName('Contacts');
  if (!s) { s = ss.insertSheet('Contacts'); s.appendRow(['Date', 'Nom', 'E-mail', 'Projet', 'Message']); }
  return s;
}
