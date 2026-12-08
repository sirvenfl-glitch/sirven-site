# sirven.dev : parcours clair, zoom fiable, guide IA, fourchette de prix

Date : 08/12/2026. Demandé par Sirven. Fichiers concernés : `src/pages/index.astro` (la ville), `src/data/contenu.js` (contenu unique), `outils/brief-google.gs` (script Google), nouvelle fonction serveur pour le guide.

## Pourquoi

Un artisan ou un commerçant arrive sur sirven.dev. Il doit repartir **avec un devis clair et l'envie de contacter Sirven**. Aujourd'hui, on ne comprend pas où on est ni où aller : le parcours n'est ni simple ni logique, l'immersion se perd sur téléphone, le zoom casse la page et le guide ne comprend pas ce qu'on lui écrit. Règle de Sirven : **à chaque écran, le visiteur sait où il est, pourquoi, et où aller ensuite.**

## Objectifs

1. Un seul fil : Arrivée → Lieu → Pièce → Fourchette de prix → Contact. Il est toujours visible et on peut toujours revenir en arrière.
2. La ville reste le décor et elle sert à s'orienter. Elle ne doit jamais disparaître derrière une page de texte.
3. Le zoom et le déplacement marchent au doigt, à la souris et au trackpad. La page entière ne zoome jamais.
4. Une mise en page juste sur téléphone (portrait), tablette (portrait et paysage) et ordinateur, y compris quand on tourne l'appareil.
5. Un guide IA qui comprend une phrase libre, répond aux questions et mène au bon lieu ou à la fourchette, sans jamais inventer un prix.
6. Une fourchette de prix affichée tout de suite, puis le devis précis envoyé par Sirven sous 24 h.

## Ce qui n'est pas dans cette version

- La version anglaise : le bouton EN reste comme aujourd'hui.
- Une page par service pour le SEO : c'est l'étape 2 du SEO, traitée à part.
- Un devis chiffré exact pour chaque service : ce sera l'option 1, plus tard, quand Sirven aura ses grilles. Seul « Un site simple » a déjà ses trois formules exactes.

## Ce qui serait un échec, même si tout fonctionne

- L'IA annonce un prix hors grille, promet un délai ou un engagement, ou parle d'autre chose que des services de Sirven.
- Le site devient une suite de pages de texte : la ville ne sert plus à rien.
- Le chargement devient plus lent sur un téléphone moyen. Le guide IA ne doit rien charger tant qu'on ne l'ouvre pas.
- La facture IA s'emballe à cause d'abus.

## Contraintes

- Astro 4.16 sur Vercel, branche `main` en production. On passe par une branche, une préversion Vercel, puis une PR. C'est Sirven qui décide de la fusion.
- Le contenu vit à un seul endroit : `src/data/contenu.js`. Il est lu par la ville, par le HTML pour Google et par le guide IA.
- Les envois du brief passent par le script Google existant (POST `text/plain`, délai anti-robot de 5 s). Si le script change, c'est Claude web qui le redéploie.
- Textes : pas de tiret cadratin, pas d'emoji, du français simple, des espaces insécables avant « ? », « : », « € ».
- Le visiteur doit être prévenu, avant d'écrire, que sa conversation avec le guide est traitée par une IA (Anthropic). La page confidentialité doit le mentionner.

## Façons de faire envisagées (pour le guide)

- A. Un script plus malin qui reconnaît des mots-clés : gratuit, mais incapable de répondre à une vraie question.
- **B. Une vraie IA (Claude), retenue par Sirven.** Elle comprend tout et ne connaît que la grille. Ses seules actions sont : aller à un lieu, lancer la fourchette, ouvrir le contact. Coût : environ 0,2 centime par conversation, avec un plafond.
- C. Un mélange script et IA : écarté, car deux comportements différents sont plus confus pour le visiteur.

Pour le reste (parcours, zoom, mise en page), il n'y avait qu'une approche raisonnable : retravailler la ville existante, sans la reconstruire.

## Décisions de Sirven

- Guide : option B, une vraie IA.
- Prix : option 2, une fourchette tout de suite, puis le devis précis par Sirven sous 24 h.
- Fourchettes validées :

| Service (id) | Fourchette |
|---|---|
| site-simple | 490 € à 1 290 € (formules exactes : 490, 790, 1 290) |
| boutique | 890 € à 3 000 €, resserrée selon le nombre de produits : moins de 20 → 890 € à 1 500 € ; 20 à 100 → 1 500 € à 2 200 € ; plus de 100 → 2 200 € à 3 000 € |
| refonte | 590 € à 2 500 € |
| automatisation | 690 € à 1 500 € |
| google-ads | audit 190 €, puis gestion 300 €/mois (premier mois offert, conditions actuelles inchangées) ; budget Google en plus |
| social-ads | 300 € à 800 €/mois ; budget Meta en plus |
| seo | 450 € à 900 €/mois |
| maintenance | 60 € à 150 €/mois |
| entreprise | pas de fourchette : le bouton mène directement à l'audit offert, puis au contact |

## La conception

### 1. Le fil (toujours visible)

```
[sirven.dev]   La ville › Un site simple › Ma fourchette        [Nuit][Son]
```
- C'est le fil d'Ariane existant (« La ville › Un site simple »), étendu aux étapes Fourchette et Contact. Chaque élément est cliquable pour revenir en arrière.
- Arrivée : sous le titre, deux boutons. **« Je sais ce qu'il me faut »** ouvre la liste des lieux (la feuille du bas sur téléphone, les étiquettes sur ordinateur). **« Aidez-moi à choisir »** ouvre le guide IA.
- Sur téléphone, les étiquettes montrent le **nom court** du lieu (« Site », « Boutique », « Google Ads »…), plus seulement « 01 ». Si deux étiquettes se chevauchent, on masque la moins prioritaire. Le lieu sélectionné garde toujours la sienne.
- Le titre d'arrivée prend moins de place sur téléphone, pour laisser voir la ville.

### 2. Le trajet vers un lieu

- La caméra garde la ville visible : zoom maximum d'environ 1,6 fois l'accueil, contre un zoom très serré aujourd'hui. Durée de 2,5 s au plus, et on peut toujours le passer d'un toucher.
- Pendant le trajet, un bandeau indique « Ren vous emmène : Un site simple », comme aujourd'hui.

### 3. La pièce

- La pièce 3D reste visible en haut de l'écran : environ 40 % de la hauteur sur téléphone, la moitié gauche sur ordinateur. Le contenu défile dans un panneau, sans couvrir la pièce entière.
- Le contenu est toujours dans le même ordre : **Ce qu'on fait · Combien (fourchette) · En combien de temps · Déjà réalisé · [Voir ma fourchette]**. Le bouton principal reste collé en bas du panneau.
- Le bouton du guide ne recouvre jamais le texte. Dans une pièce, sur téléphone, il se range dans le fil en haut.

### 4. La fourchette

- On garde les questions du brief actuel (`Q_BRIEF`), posées dans le panneau. Elles ne passent plus seulement par le guide.
- Dès la dernière réponse, la fourchette s'affiche à l'écran **pour tout le monde**, par exemple « Pour votre boutique de 20 à 100 produits : **1 500 € à 2 200 €** ». Si une réponse fixe le prix (une formule du site simple), on affiche le prix exact. Seule la boutique se resserre selon une réponse ; les autres services affichent leur fourchette entière.
- **Le PDF et le devis précis sont réservés à ceux qui laissent leur e-mail** (décision de Sirven).
- Ensuite : nom, e-mail, téléphone facultatif, consentement (le texte actuel). L'envoi au script Google ajoute le champ `fourchette`, et Sirven reçoit l'e-mail comme aujourd'hui.
- Écran de fin : « Votre devis précis arrive sous 24 h. » Il propose trois actions : **[Télécharger ma fourchette (PDF)] [Écrire à Sirven] [Retour à la ville]**. Le PDF reprend le style du devis simulé actuel, avec la mention « Estimation, devis précis sous 24 h ».
- Les fourchettes s'ajoutent dans `contenu.js` : `min`, `max`, unité (`€` ou `€/mois`), et une table facultative de fourchettes par réponse (boutique). Google Ads a son propre format (audit unique, puis mensuel). Le sur-mesure n'en a pas.
- **Les simulateurs existants restent** (budget publicitaire Google et réseaux sociaux, outil de devis du sur-mesure) et se placent dans la partie « Combien » (choix de Claude, validé par Sirven).
- **Script Google** : la fourchette va dans l'e-mail reçu par Sirven et dans sa propre colonne du Sheet. Le script doit rester compatible avec les envois actuels. Claude web le redéploie **avant** la fusion de la PR. Le HTML pour Google et la fiche Schema.org les reprennent.

### 5. Le contact

- Partout où on finit (fin de fourchette, fin de pièce, guide), il y a une sortie « On en parle ? » qui mène à `/contact`. Le taxiphone reste en place.

### 6. Le zoom et le déplacement

- Pincer ou zoomer sur une étiquette, le titre ou un panneau ne doit **jamais** zoomer la page. Les éléments posés sur la ville transmettent le geste à la ville, ou le bloquent. Sur iOS, on bloque `gesturestart`. On garde le zoom de la page accessible dans les pages de texte (contact, confidentialité).
- Le double-tap ne zoome pas la page sur la vue ville.
- Boutons **+ / − / Recentrer** près du coin bas, pour ceux qui ne savent pas pincer.
- Les limites de déplacement dépendent du zoom : on ne peut jamais perdre la ville hors de l'écran.
- Le trackpad d'un Mac (pincer donne une molette avec ctrlKey) zoome la ville, pas la page.

### 7. Responsive

- Le choix téléphone, tablette ou ordinateur se refait à chaque redimensionnement ou rotation. Ce n'est plus décidé une seule fois au chargement.
- Trois tailles : téléphone (moins de 700 px de large), tablette (700 à 1 100 px), ordinateur. Sur tablette en paysage, les étiquettes ne passent jamais sous le titre : on agrandit la zone interdite actuelle à la vraie taille du titre.
- À vérifier sur iPhone 13 et SE, iPad portrait et paysage, ordinateur 1 440 px. Les captures sont jointes à la PR.

### 8. Le guide IA (« Ren »)

- **Fonction serveur** `/api/guide` (Astro en mode `hybrid`, cette route seule n'est pas prégénérée). Elle appelle l'API Anthropic avec le modèle `claude-haiku-5-5`. Clé dans la variable Vercel `ANTHROPIC_API_KEY`, jamais dans le code ni envoyée au navigateur.
- **Ce que l'IA sait :** un message système construit depuis `contenu.js` (services, ce qui est inclus, fourchettes, délais, conditions Google Ads, réalisations), plus le lieu où se trouve le visiteur.
- **Ce qu'elle peut faire (outils) :** `aller_au_lieu(id)`, `voir_fourchette(id)`, `ouvrir_contact()`. Le navigateur exécute ces actions. L'IA ne remplit pas le formulaire de fourchette : elle y amène.
- **Règles :** elle ne donne aucun prix hors grille et aucun délai hors contenu. Elle ne promet rien, ne sort pas du sujet, répond en 2 ou 3 phrases simples dans la langue du visiteur et finit toujours par une étape suivante. Si elle ne sait pas, elle propose d'écrire à Sirven.
- **Limites :** 12 messages du visiteur par conversation, 400 caractères par message, réponse courte (`max_tokens` bas), historique tronqué côté serveur (le serveur ne garde que les derniers échanges, quoi qu'envoie le navigateur). La fonction refuse les requêtes venant d'un autre site (Origin) et applique une limite simple par adresse IP en mémoire. Cette limite est contournable, mais aucun nouveau service n'est ajouté (choix de Claude, validé par Sirven). **Le vrai garde-fou est le plafond de dépense mensuel** que Sirven fixe dans la console Anthropic.
- **Si l'IA ne répond pas** (panne, plafond atteint, quota) : le guide repasse sur le script actuel, sans message d'erreur technique.
- **Confidentialité :** une phrase dans le guide avant le premier message (« Ren est une IA. Vos messages sont traités par Anthropic pour vous répondre. ») et un paragraphe ajouté à `/confidentialite`. Les conversations ne sont pas enregistrées dans le Sheet.
- Rien n'est chargé pour le guide tant qu'on ne l'ouvre pas.

### 9. Ce qui reste à décider par celui qui construit

L'emplacement exact des boutons de zoom, les noms courts des étiquettes, l'animation du panneau de pièce, le découpage du code, les messages du guide repli. Tout doit respecter ce document et le style actuel.

## Comment on saura que c'est réussi

- Sur iPhone : de l'arrivée à la fourchette affichée en moins de 2 minutes, sans jamais se demander quoi toucher. Test fait par Sirven sur la préversion.
- Pincer n'importe où sur l'écran ville ne zoome jamais la page.
- Le guide, testé avec 10 phrases réelles (« je suis plombier et je veux plus d'appels », « c'est combien une boutique ? », « tu peux me faire un site à 200 € ? », une question hors sujet), mène au bon lieu et donne la bonne fourchette. Il refuse poliment le reste.
- Aucune erreur dans la console. Le poids de la page d'accueil n'augmente pas avant l'ouverture du guide.

## Ce que Sirven doit faire

1. Créer un compte et une clé API sur console.anthropic.com, fixer un plafond mensuel (proposé : 20 €), puis mettre la clé dans Vercel (`ANTHROPIC_API_KEY`). Claude web peut l'y aider.
2. Tester la préversion sur son téléphone avant la fusion.
