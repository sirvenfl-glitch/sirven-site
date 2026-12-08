# Carrousel de lieux sur téléphone Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sur téléphone (< 700 px), remplacer la ville libre par un carrousel d'un lieu à la fois, plus fluide, sans rien changer sur tablette et ordinateur.

**Architecture:** Tout reste dans `src/pages/index.astro` (fichier unique existant). Le carrousel est une variante de la feuille `#sheet` active quand `form==='phone'`, pilotée par un index de carte `card` (0 = Ren, 1..NEEDS.length = lieux). La caméra suit `focusT`/`zoomT` comme aujourd'hui ; seul le point visé change.

**Tech Stack:** Astro 4, Three.js, Playwright (tests e2e contre `astro dev`), `node --test`.

**Spec:** docs/superpowers/specs/2026-12-08-carrousel-telephone-design.md

## Global Constraints

- Toutes les modifications téléphone se basent sur `form==='phone'` (moins de 700 px), pas sur `mobile`.
- Tablette et ordinateur : rendu, durées, cadrage inchangés. Les tests e2e existants pour « ordinateur » et la tablette passent sans modification.
- Texte visible : pas de tiret cadratin, pas d'emoji, français simple.
- Pas de nouvelle dépendance.
- Tests e2e : `URL=http://127.0.0.1:4321/ node tests/e2e/<nom>.mjs` avec `npm run dev -- --host 127.0.0.1` actif. Suite complète : `node --test tests/*.test.mjs` puis les 5 fichiers e2e.

## Review Focus

1. Rotation téléphone vers paysage/tablette pendant le carrousel : la feuille normale et les étiquettes reviennent, rien ne reste caché.
2. Lien direct `#boutique` à l'ouverture sur téléphone : la pièce s'ouvre ; au retour, le carrousel est sur la carte Boutique.
3. Glisser vertical sur la grille « Voir tous les lieux » ne change pas de carte.
4. `prefers-reduced-motion` : le carrousel change de carte sans animation et sans erreur.
5. Mode nuit : la carte du carrousel et ses boutons restent lisibles.

Chaque point a son test dans la tâche 2 ou 3.

---

### Task 1: Compteur `?fps` et allègement du rendu téléphone (étape 0)

**Files:**
- Modify: `src/pages/index.astro` (création du renderer ~l.310-323, `frame()` ~l.882)
- Test: `tests/e2e/carrousel.mjs` (nouveau)

**Interfaces:**
- Produces: `#fps` (élément texte, présent seulement avec `?fps`, contenu `NN fps` mis à jour chaque seconde) ; en DEV `window.__pr` (pixel ratio du renderer) et `window.__shadow` (taille de la carte d'ombre).

- [ ] **Step 1: Test** `tests/e2e/carrousel.mjs`, même gabarit que `zoom.mjs` (check, errs, page(dev)). Checks :
  - `?fps affiche un compteur` : iPhone 13, URL + `?fps`, attendre 2,5 s, `#fps` visible et texte `/^\d+ fps$/`.
  - `sans ?fps, pas de compteur` : `#fps` count 0.
  - `téléphone : rendu allégé` : `__pr <= 1.25` et `__shadow === 512`.
  - `ordinateur : rendu inchangé` : viewport 1440×900, `__shadow === 2048`.
- [ ] **Step 2: Lancer, voir échouer** (`#fps` absent, `__pr` indéfini).
- [ ] **Step 3: Implémenter.** Pixel ratio `Math.min(devicePixelRatio, form==='phone'?1.25:mobile?1.5:1.75)` ; ombre `form==='phone'?512:mobile?1024:2048`, et `PCFShadowMap` au lieu de `PCFSoftShadowMap` sur téléphone. Compteur : si `new URLSearchParams(location.search).has('fps')`, un `<div id="fps">` fixe en haut à gauche, compté dans `frame()`. Le rendu ne change pas après une rotation (réglé au chargement, accepté).
- [ ] **Step 4: Lancer, voir passer**, plus `zoom.mjs` et `parcours.mjs` toujours verts.
- [ ] **Step 5: Commit, push sur `parcours`** (`feat: compteur ?fps et rendu téléphone allégé`) et demander à Sirven le chiffre sur son téléphone : `https://sirven-site-git-parcours-sirvenfl-7998s-projects.vercel.app/?fps`. Sans attendre la réponse, continuer la tâche 2. Si le chiffre est sous 30 : sur téléphone, couper les ombres (`R.shadowMap.enabled=false`) et `life.visible=false`, avec un test `__shadow === 0`.

### Task 2: Carrousel d'accueil sur téléphone

**Files:**
- Modify: `src/pages/index.astro` (CSS `@media(max-width:699px)` nouvelle ; `drawSheet`/`sel` ~l.530-545 ; `frame()` pour `focusT` ; écouteurs de glissement)
- Modify: `src/pages/confidentialite.astro` (stockage local : 3 éléments, ajouter « l'indication de glissement déjà vue »)
- Modify: `tests/e2e/parcours.mjs` (les checks « deux boutons », « Je sais », « Aidez-moi », « trajet court » ne tournent plus que sur ordinateur ; iPad portrait ajouté avec les mêmes checks que l'ordinateur sauf largeur)
- Test: `tests/e2e/carrousel.mjs`

**Interfaces:**
- Produces: `let card` (0 = Ren, k ≥ 1 = `NEEDS[k-1]`) ; `goCard(k:number):void` (borne k dans [0, NEEDS.length], met `card`, appelle `sel(k-1)` si k ≥ 1, redessine la carte, fixe le point visé et le zoom) ; `body.carrousel` (classe présente seulement si `form==='phone'` et hors pièce) ; DEV : `window.__card`.
- Carte (DOM dans `#sheet`) : `.pos` (« k / NEEDS.length » sur les lieux, absent sur la carte 0), `b` nom, `small` prix, `p` la `line`, bouton `.go` (« Entrer », ou « Me faire guider » sur la carte 0), `.prev`/`.next`, `.dots`, `.all` (« Voir tous les lieux »), `.hint` (« Glissez pour voir les autres lieux »).
- Carte 0 : titre « Je ne sais pas quoi choisir », phrase « Ren vous pose deux ou trois questions, ou glissez pour voir les lieux. », caméra sur `EXTRA[0]` (kiosque).

- [ ] **Step 1: Tests** dans `carrousel.mjs`, iPhone 13 sauf mention :
  - `ouverture sur la carte Ren` : `__card === 0`, `#sheet` contient « Je ne sais pas quoi choisir », bouton « Me faire guider » visible.
  - `pas d'étiquettes ni de boutons de zoom ni de boutons d'accueil` : `#tags a:visible` count 0, `#zoom` caché, `#cta-sais` et `#cta-aide` cachés.
  - `glisser la carte vers la gauche : carte suivante, la caméra bouge` : mémoriser `__zoomT` et la position caméra via un getter DEV `__focus` (à exposer : `focusT.toArray()`), glisser `#sheet` de 300 px à 80 px en x (`page.mouse` ou `touchscreen`, gestes pointer), puis `__card === 1`, `#sheet` contient `NEEDS[0].n`, `__focus` différent.
  - `glisser sur la ville fait pareil` : glisser sur `#gl` horizontalement, `__card` augmente de 1.
  - `flèches ‹ ›` : `.next` puis `.prev` reviennent à la même carte.
  - `pas de carte au-delà des bords` : `.prev` sur la carte 0 laisse 0 ; aller à la dernière, `.next` la laisse.
  - `glisser vertical sur la grille ne change pas de carte` (Review Focus 3) : ouvrir `.all`, glisser verticalement dans `.grid`, `__card` inchangé.
  - `Me faire guider ouvre Ren` : `body.guide-open`.
  - `indication la première fois seulement` : `.hint` visible au chargement ; après un glissement, cachée ; recharger, `.hint` absente.
  - `nuit lisible` (Review Focus 5) : activer la nuit, contraste texte/fond de la carte ≥ 4.5.
  - `mouvement réduit` (Review Focus 4) : contexte `reducedMotion:'reduce'`, `.next` change la carte, aucune erreur.
  - `rotation vers tablette` (Review Focus 1) : `setViewportSize(1024,768)`, `body.carrousel` absente, étiquettes visibles de nouveau.
- [ ] **Step 2: Lancer, voir échouer.**
- [ ] **Step 3: Implémenter.** Cadrage d'une carte : `focusT` = position monde du lieu (ou du kiosque) + `homeOff` décalé pour que le lieu tombe au centre de la zone entre le bas du titre et le haut de `#sheet` ; `zoomT` tel que le lieu occupe environ 60 % de la largeur. Dans `frame()`, quand `body.carrousel`, ne plus écraser `focusT` par `homeOff+pan`. Glissement : `pointerdown`/`pointerup` sur `#sheet` et `#gl`, seuil 40 px horizontal et |dx| > |dy|. Les écouteurs de déplacement et de pincement libres de la ville ne s'activent pas en mode carrousel. `localStorage` clé `sirven-glisse`. CSS : carte du bas, titre réduit, `.cta` cachée.
- [ ] **Step 4: Lancer, voir passer**, puis toute la suite (unitaires + 5 e2e).
- [ ] **Step 5: Commit** (`feat: carrousel de lieux sur téléphone`).

### Task 3: Entrée et retour sur téléphone, touche vivante

**Files:**
- Modify: `src/pages/index.astro` (`enter`/`goIn`/`leave` ~l.575-590, `layout()` ~l.508, `deviceorientation` ~l.502)
- Test: `tests/e2e/carrousel.mjs`

**Interfaces:**
- Consumes: `card`, `goCard(k)` (tâche 2).
- Produces: sur téléphone, `layout(ci)` dure 900 ms (1500/1200 ailleurs, inchangé) ; `leave()` sur téléphone appelle `goCard(card)`.

- [ ] **Step 1: Tests** dans `carrousel.mjs`, iPhone 13 :
  - `Entrer : pièce ouverte sans trajet, en moins de 1,5 s` : `goCard(2)` via `.next`×2, cliquer `.go`, `body.trip` jamais présente (observer pendant l'attente), `#inside.show` en moins de 1500 ms.
  - `toucher le lieu en grand fait comme Entrer` : sur la carte 2, cliquer au centre de la zone du lieu (milieu entre bas du titre et haut de `#sheet`), `location.hash === '#'+NEEDS[1].id`.
  - `La ville ramène à la même carte` : `#back`, puis `__card === 2` et `body.carrousel`.
  - `lien direct #boutique` (Review Focus 2) : nouvelle page sur `URL#boutique`, pièce ouverte ; `#back`, `__card === NEEDS.findIndex(n=>n.id==='boutique')+1`.
  - `inclinaison : demande d'accès sur iPhone au premier toucher` : injecter `DeviceOrientationEvent.requestPermission = async()=>{window.__asked=true;return 'granted'}` avant chargement (`addInitScript`), toucher la carte, `__asked === true`.
  - `ordinateur : entrée inchangée` : viewport 1440×900, `#boutique` passe toujours par le trajet (`body.trip` vue au moins une fois).
- [ ] **Step 2: Lancer, voir échouer.**
- [ ] **Step 3: Implémenter.** Dans `enter()`, `canTrip` faux si `form==='phone'`. `layout()` : durée `form==='phone'?900:...`. Dans `goIn()` sur téléphone : pas de `later(520,…)` ; un seul `focusT.copy(roomOff);zoomT=ROOMZ` immédiat, et le panneau s'affiche à 450 ms (au lieu de 800). `leave()` sur téléphone : `goCard(card)` au lieu de `zoomT=HOMEZ`. Toucher le lieu : dans le `pointerup` du carrousel, un toucher sans glissement sur `#gl` dans la zone du lieu ouvre `#`+id. Inclinaison : au premier `pointerdown`, si `typeof DeviceOrientationEvent?.requestPermission==='function'`, l'appeler, sans bloquer en cas de refus.
- [ ] **Step 4: Lancer, voir passer**, puis toute la suite.
- [ ] **Step 5: Commit** (`feat: entrée directe et retour au carrousel sur téléphone`).

### Task 4: Revue finale et remise

- [ ] Paquet de revue, relecteur sur le modèle le plus capable, corrections Important/Critique en une passe avec test rouge puis vert.
- [ ] Captures iPhone SE, iPhone 13, iPad portrait, ordinateur, jour et nuit, regardées.
- [ ] Push `parcours` ; la PR #4 porte tout. Pas de fusion sans Sirven.
