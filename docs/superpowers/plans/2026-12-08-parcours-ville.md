# Parcours ville, zoom, guide IA, fourchette : plan de construction

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** rendre le parcours de sirven.dev clair (arrivée → lieu → pièce → fourchette → contact), le zoom fiable sur tous les écrans, et le guide Ren intelligent grâce à Claude.

**Architecture :** on retravaille la ville existante (`src/pages/index.astro`). Le contenu et les règles de prix vivent dans `src/data/contenu.js`. La logique pure du guide (prompt, validation, outils) va dans `src/lib/guide.js`, testable avec node. Une route serveur Astro `src/pages/api/guide.js` (mode `hybrid`, `prerender = false`) appelle l'API Anthropic en `fetch`, sans SDK.

**Tech Stack :** Astro 4.16 + @astrojs/vercel, Three.js 0.160, API Anthropic Messages (`claude-haiku-5-5`), tests node `assert` (`node --test`) et Playwright (gstack) contre `astro dev` sur le port 4321.

**Spec :** `docs/superpowers/specs/2026-12-08-parcours-ville-design.md`

## Global Constraints

- Textes : pas de tiret cadratin, pas d'emoji, espaces insécables avant « ? », « : », « € », français simple.
- Le contenu reste à une seule source : `src/data/contenu.js`.
- Aucune nouvelle dépendance npm. L'API Anthropic s'appelle avec `fetch`.
- La clé reste dans `ANTHROPIC_API_KEY`, côté serveur uniquement.
- Le guide ne charge rien avant d'être ouvert.
- Les envois au script Google restent en POST `text/plain`, avec le champ `ms` et le délai anti-robot de 5 s.
- Commits sans ligne d'attribution, en français, sur la branche `parcours`.

## Review Focus

1. Pincer sur un élément HTML posé sur la ville (étiquette, titre, feuille) : la page ne doit pas zoomer (`visualViewport.scale` reste à 1). → test e2e, tâche 2.
2. Rotation ou redimensionnement d'un téléphone vers la tablette : la mise en page se met à jour sans rechargement. → test e2e, tâche 2.
3. L'IA renvoie un outil inconnu ou un id de lieu inexistant : on l'ignore, sans plantage. → test node, tâche 5.
4. L'API est en panne, ou renvoie 429 ou 500 : le guide repasse sur le script, sans message technique. → test e2e avec la route interceptée, tâche 5.
5. Le visiteur envoie la fourchette avant 5 s, ou avec un e-mail vide : pas d'envoi silencieux, un message clair. → test e2e, tâche 4.

---

### Task 1: fourchettes dans le contenu

**Files :** Modify `src/data/contenu.js` · Test `tests/fourchette.test.mjs`

**Interfaces :**
- Produces : `export function fourchette(id: string, answers: Record<string,string>): {min:number,max:number,unite:'€'|'€/mois',exact:boolean,texte:string}|null`. Renvoie `null` pour `entreprise` et `musee`.
- Produces : un champ `fourchette` sur chaque besoin de `NEEDS`, de la forme `{min,max,unite}`. Pour `google-ads` : `{audit:190,mois:300}`. Pour la boutique : `{min,max,unite,par:{produits:{'Moins de 20':[890,1500],'20 à 100':[1500,2200],'Plus de 100':[2200,3000]}}}`.

- [ ] Écrire les tests :
  - `fourchette('boutique',{produits:'20 à 100'})` donne `{min:1500,max:2200,unite:'€',exact:false}` et le texte « 1 500 € à 2 200 € » ;
  - `fourchette('site-simple',{formule:'Standard, 790 €'})` donne `exact:true`, `min:max:790` ;
  - `fourchette('site-simple',{formule:'Je ne sais pas encore'})` donne 490 à 1 290 ;
  - `fourchette('seo',{})` donne `unite:'€/mois'` ;
  - `fourchette('google-ads',{})` a pour texte « audit 190 €, puis 300 €/mois » ;
  - `fourchette('entreprise',{})` vaut `null` ;
  - les textes utilisent l'espace insécable fine ou normale (U+00A0 ou U+202F) devant « € ».
- [ ] Lancer `node --test tests/*.test.mjs` : échec attendu.
- [ ] Ajouter les fourchettes de la spec et la fonction.
- [ ] Lancer `node --test tests/*.test.mjs` : succès attendu. Commit.

### Task 2: zoom, gestes et responsive

**Files :** Modify `src/pages/index.astro` (CSS et code autour de `mobile`, `fit`, `clampZ`, `PANX`, pointer, molette, `frame`, `fitHome`) · Test `tests/e2e/zoom.mjs`

**Interfaces :**
- Produces : `let mobile` et `let tablet`, recalculés par `onResize()` (`mobile = innerWidth < 700`, `tablet = 700 ≤ innerWidth < 1100`). `onResize` appelle `fit()` et refait `fitHome()` hors pièce.
- Produces : boutons `#zoom-in`, `#zoom-out`, `#zoom-home` (×1,25, ÷1,25, retour à `HOMEZ` + pan remis à zéro), masqués dans une pièce.

- [ ] Écrire `tests/e2e/zoom.mjs` (Playwright, iPhone 13 puis iPad en paysage, sur `http://localhost:4321/`). Il vérifie que :
  - un pincement CDP (`Input.dispatchTouchEvent`, deux doigts) sur `#tags a` laisse `visualViewport.scale === 1` ;
  - `#zoom-in` augmente `window.__zoomT` (exposé en mode dev uniquement, `import.meta.env.DEV`) ;
  - après `setViewportSize` de 390×844 à 1024×768, `document.body.dataset.form === 'tablet'` ;
  - sur iPad en paysage, aucune étiquette visible ne chevauche le rectangle de `.hero h1` ;
  - aucune `pageerror`.
- [ ] Lancer `node tests/e2e/zoom.mjs` : échec attendu.
- [ ] Coder :
  - `touch-action:none` sur `#tags`, `.hero`, `.hint` hors pièce, et `preventDefault` sur `gesturestart` et `dblclick` quand `!inside` ;
  - pincement trackpad : `wheel` avec `ctrlKey` zoome la ville ;
  - les limites de déplacement (`PANX`, `PANZ`) se divisent par le zoom ;
  - la zone interdite aux étiquettes se mesure sur `getBoundingClientRect()` de `.hero` ;
  - `body.dataset.form` vaut `phone`, `tablet` ou `desktop`.
- [ ] Sur téléphone, les étiquettes montrent `n.court` (nouveau champ de `NEEDS` : « Site », « Boutique », « Refonte », « Automatiser », « Google Ads », « Réseaux », « SEO », « Maintenance », « Sur-mesure », « Musée »). Si deux étiquettes se chevauchent, on masque celle de plus grand indice, jamais celle de `cur`.
- [ ] Lancer le test : succès attendu. Captures sur iPhone SE, iPhone 13, iPad portrait et paysage, ordinateur 1 440 px. Commit.

### Task 3: le fil, l'arrivée et le trajet

**Files :** Modify `src/pages/index.astro` (`.hero`, `.crumb`, `goIn`, `leave`, `drive`, `TRIPZ`) · Test `tests/e2e/parcours.mjs`

**Interfaces :**
- Produces : `setStep(step: 'ville'|'lieu'|'fourchette'|'fin', label?: string)`, qui met à jour `.crumb`, visible à toutes les étapes sauf `ville`. Chaque élément du fil est cliquable vers l'étape précédente.
- Consumes : `openGuide()`, `sheet`, `tags`.

- [ ] Écrire `tests/e2e/parcours.mjs` (iPhone 13). Il vérifie que :
  - la page d'accueil montre les boutons « Je sais ce qu'il me faut » et « Aidez-moi à choisir » ;
  - le premier ouvre `#sheet.open` sur téléphone, le second ajoute `body.guide-open` ;
  - `location.hash='boutique'` affiche la pièce en moins de 3,5 s ;
  - `.crumb` contient « La ville » et « Une boutique en ligne » ;
  - pendant le trajet, `window.__zoomT` ≤ `1.6 * HOMEZ`.
- [ ] Lancer le test : échec attendu.
- [ ] Coder les deux boutons sous le titre, le titre réduit sur téléphone (`clamp`, environ 30 % de hauteur au plus), `TRIPZ` à 1,6 × `HOMEZ`, et le trajet limité à 2,5 s (`T.ms`).
- [ ] Lancer le test : succès attendu. Commit.

### Task 4: la pièce et la fourchette

**Files :** Modify `src/pages/index.astro` (`renderRoom`, `#inside` CSS, `brief()`, `Q_BRIEF`, `pdfHTML`) · Modify `outils/brief-google.gs` · Test `tests/e2e/fourchette.mjs`

**Interfaces :**
- Consumes : `fourchette()` (tâche 1), `setStep()` (tâche 3).
- Produces : `openFourchette(id: string)`, un flux dans le panneau de la pièce : questions `Q_BRIEF[id]` → fourchette affichée → nom, e-mail, téléphone et consentement → envoi → écran de fin. Pour `entreprise`, `openFourchette` mène directement à l'audit offert (formulaire contact du panneau), sans fourchette.
- Produces : un champ `fourchette` (texte) dans le corps envoyé au script.

- [ ] Écrire `tests/e2e/fourchette.mjs` (iPhone 13, script Google intercepté par `page.route` sur `PUBLIC_BRIEF_URL`). Il vérifie que :
  - la pièce 3D reste visible : le panneau `#inside .panel` couvre au plus 62 % de la hauteur sur téléphone, et au plus la moitié droite sur ordinateur ;
  - l'ordre des titres est « Ce qu'on fait », « Combien », « En combien de temps », « Déjà réalisé » ;
  - le bouton « Voir ma fourchette » est visible sans défiler (sticky) ;
  - pour la boutique, l'option « 20 à 100 » affiche « 1 500 € à 2 200 € » avant toute saisie d'e-mail ;
  - le bouton PDF n'existe pas avant l'envoi ;
  - un envoi avant 5 s ou avec un e-mail vide affiche un message clair, sans requête ;
  - l'envoi valide contient `fourchette:"1 500 € à 2 200 €"` ;
  - l'écran de fin montre « Télécharger ma fourchette (PDF) », « Écrire à Sirven » et « Retour à la ville ».
- [ ] Lancer le test : échec attendu.
- [ ] Coder :
  - le panneau : sur téléphone, il commence à 38 % de la hauteur ; sur ordinateur, il occupe la colonne droite. La pièce 3D est cadrée dans la zone libre (`roomOff`) ;
  - les simulateurs (`simHTML`, `devisHTML`) vont sous « Combien » ;
  - `brief()` n'est plus appelé depuis les pièces : le guide appelle `openFourchette` ;
  - le PDF réutilise `pdfHTML` avec le titre « Estimation » et la mention « Estimation, devis précis sous 24 h ».
- [ ] Dans `brief-google.gs`, ajouter une colonne « Fourchette » en fin d'onglet Briefs (ajoutée si absente) et une ligne « Fourchette : … » dans l'e-mail. Les envois sans `fourchette` restent valides.
- [ ] Lancer le test : succès attendu. Commit.

### Task 5: le guide IA

**Files :** Create `src/lib/guide.js`, `src/pages/api/guide.js` · Modify `astro.config.mjs` (`output:'hybrid'`), `src/pages/index.astro` (guide), `src/pages/confidentialite.astro` · Test `tests/guide.test.mjs`, `tests/e2e/guide.mjs`

**Interfaces :**
- Produces (`src/lib/guide.js`) :
  - `systemPrompt(lieu: string|null): string`, construit depuis `NEEDS`, `WORKS` et `fourchette` ;
  - `TOOLS` (schémas Anthropic de `aller_au_lieu{id}`, `voir_fourchette{id}`, `ouvrir_contact{}`) ;
  - `cleanMessages(msgs): {role,content:string}[]`, qui garde les 12 derniers messages, coupe chaque texte à 400 caractères et filtre les rôles inconnus ;
  - `parseReply(apiJson): {texte:string, action:{type:'lieu'|'fourchette'|'contact', id?:string}|null}`, qui ignore un outil inconnu ou un id absent de `NEEDS`.
- Produces (`POST /api/guide`) : reçoit `{messages, lieu}` et renvoie `{texte, action}`. Code 403 si l'`Origin` n'est ni sirven.dev, ni www.sirven.dev, ni `*.vercel.app` du projet, ni localhost. Code 429 au-delà de 30 requêtes par IP en 10 minutes (Map en mémoire, `// ponytail:` limite par instance, Upstash si abus). Code 503 si la clé manque ou si l'API échoue.
- Consumes : `openFourchette`, `location.hash`, `/contact`.

- [ ] Lire la skill `claude-api` (modèle, en-têtes, format des outils) avant d'écrire l'appel.
- [ ] Écrire `tests/guide.test.mjs`. Il vérifie que :
  - `systemPrompt` contient chaque `n.n` et chaque fourchette en texte, et la règle « jamais de prix hors de cette grille » ;
  - `cleanMessages` sur 20 messages en garde 12, et un texte de 1 000 caractères en ressort à 400 ;
  - `parseReply` sur `tool_use aller_au_lieu{id:'boutique'}` donne `{type:'lieu',id:'boutique'}` ;
  - sur `id:'piscine'`, `action` vaut `null` ;
  - sur un outil inconnu, `action` vaut `null`.
- [ ] Lancer `node --test tests/*.test.mjs` : échec attendu. Coder `src/lib/guide.js`. Relancer : succès attendu.
- [ ] Coder la route :
  - `fetch('https://api.anthropic.com/v1/messages')` avec le modèle `claude-haiku-5-5`, `max_tokens: 300`, `system`, `tools`, et un délai maximum de 15 s ;
  - `export const prerender = false` ;
  - dans `astro.config.mjs`, `output:'hybrid'` (les autres pages restent prégénérées).
- [ ] Côté client :
  - l'ouverture du guide affiche la phrase IA de la spec, puis le champ de saisie libre et 3 suggestions (« Je veux plus de clients », « C'est combien un site ? », « Voir vos réalisations ») ;
  - chaque envoi fait un POST `/api/guide` et exécute l'action reçue ;
  - en cas d'erreur réseau ou de code différent de 200, on lance le script actuel (`start()`), une seule fois par visite.
- [ ] Écrire `tests/e2e/guide.mjs` :
  - route `/api/guide` interceptée qui renvoie `{texte:'Je vous emmène à la boutique.',action:{type:'lieu',id:'boutique'}}` : le hash devient `#boutique` ;
  - route qui renvoie 503 : les boutons du script (« Oui », « Non ») apparaissent ;
  - aucune requête vers `/api/guide` avant l'ouverture du guide.
- [ ] Dans `/confidentialite`, ajouter le paragraphe « Le guide Ren » : messages traités par Anthropic pour répondre, non enregistrés par sirven.dev.
- [ ] Lancer les tests : succès attendu. Commit.

### Task 6: vérification d'ensemble et PR

- [ ] `npm run build` sans erreur, `node --test tests/*.test.mjs` et les 4 scripts e2e passent.
- [ ] Captures (iPhone SE, iPhone 13, iPad portrait et paysage, ordinateur), de nuit et de jour, vérifiées à l'œil.
- [ ] Test réel du guide avec la clé, s'il y en a une en local (`.env`). Sinon, on le fait sur la préversion une fois la clé mise dans Vercel par Sirven.
- [ ] Pousser `parcours`, ouvrir la PR vers `main` avec la liste de ce que Sirven doit faire : clé Anthropic et plafond, redéploiement du script par Claude web avant la fusion, test sur téléphone.
