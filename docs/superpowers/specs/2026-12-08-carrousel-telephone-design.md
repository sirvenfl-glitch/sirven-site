# Carrousel de lieux sur téléphone

Date : 2026-12-08. Branche : `parcours` (PR #4, pas encore fusionnée).

## Pourquoi

Sirven a testé la version d'essai sur son téléphone : « on comprend pas où aller, c'est trop petit et ça rame, quand on clique c'est jolie mais pas parfait ». Sur ordinateur : « vraiment trop bien ». Le but du site ne change pas : un devis clair et l'envie de contacter Sirven, avec un parcours qui dit toujours où on est, pourquoi, et où aller.

Cause commune : sur téléphone, on montre toute la ville à la fois (lieux et étiquettes minuscules), avec trois façons d'avancer (étiquettes, feuille du bas, guide) et une carte libre à déplacer.

## Objectifs

1. Sur téléphone, un seul lieu à la fois, en grand, dans un ordre clair.
2. Un geste unique pour avancer : glisser une carte en bas de l'écran.
3. Plus fluide : moins de calcul graphique sur téléphone.
4. Une entrée dans le lieu nette, sans saut.

## Non-objectifs

- Rien ne change sur ordinateur ni sur tablette (largeur 700 px et plus). C'est l'exigence de Sirven : « il faut pas régresser ».
- Pas de conduite libre à la Bruno Simon (écartée : moins claire, plus lourde).
- Pas de nouveau contenu, pas de nouveaux prix.

## Anti-objectifs (échec même si ça marche)

- Une fonction qui existait disparaît sans remplaçant sur téléphone : guide Ren, fourchette, liste de tous les lieux, mode nuit, son, liens directs `#boutique`.
- Le visiteur ne sait pas qu'il peut glisser.
- Le site saccade plus qu'avant.

## Approches considérées

- **A. Carrousel de lieux (choisie par Sirven).** Une carte en bas ; glisser change de lieu, la caméra vole au lieu suivant et le montre en grand. Ordre libre, toujours un seul geste.
- **B. Parcours imposé au défilement.** La caméra suit une route fixe d'un lieu au suivant. Très clair, mais celui qui cherche le 7e lieu doit passer les 6 premiers.
- **C. Conduite libre avec joystick (Bruno Simon).** Ludique mais va contre le but (savoir où aller) et plus lourd. Écartée.

## Ce qui est décidé

### Accueil sur téléphone (largeur < 700 px, `form==='phone'`)

```
┌─────────────────────┐
│ sirven.dev    ☾ ♪   │
│ Titre court (1 l.)  │
│                     │
│  [ le lieu courant, │
│    en grand, au     │
│    centre ]         │
│                     │
├─────────────────────┤
│ 2 / 10              │
│ Une boutique en     │
│ ligne · dès 890 €   │
│ Une phrase.         │
│ [ Entrer ]          │
│ ‹       ● ● ○     › │
│ Voir tous les lieux │
└─────────────────────┘
```

- La carte du bas remplace la feuille actuelle (`#sheet`) sur téléphone. Elle montre : position (« 2 / 10 »), nom, prix, la phrase du lieu (`line`), le bouton « Entrer », des flèches ‹ › et des points.
- Ordre des cartes : d'abord une carte « Je ne sais pas quoi choisir », la caméra posée sur le kiosque de Ren (`EXTRA[0]`), avec un bouton « Me faire guider » qui ouvre Ren et l'indication « ou glissez pour voir les lieux ». Puis les lieux dans l'ordre de `NEEDS`, le musée (« Déjà réalisé ») en dernier. Le carrousel s'ouvre sur cette carte. Arriver sur la carte Ren en glissant n'ouvre pas Ren tout seul. *(Choix de Claude : le premier écran propose tout de suite les deux chemins, se faire guider ou regarder.)*
- Glisser la carte à gauche ou à droite (ou toucher ‹ ›) passe au lieu voisin. La caméra se déplace et zoome sur ce lieu pour qu'il occupe la zone entre le titre et la carte. Le lieu courant est mis en avant (le `sel(i)` actuel).
- Glisser horizontalement sur la ville fait la même chose que glisser la carte. Sur téléphone, on ne déplace plus la ville librement, on ne pince plus pour zoomer, et les boutons de zoom et les étiquettes flottantes disparaissent : la carte les remplace. Sur tablette et ordinateur, rien ne change.
- « Voir tous les lieux » ouvre la grille existante ; toucher un lieu y amène le carrousel puis entre.
- Premier passage : une courte indication animée sur la carte (« Glissez pour voir les autres lieux ») qui disparaît au premier glissement et ne revient pas (mémorisée en `localStorage`, à ajouter à la page Confidentialité).
- Le titre de la page est raccourci sur téléphone pour laisser la place au lieu. Les deux boutons du haut (« Je sais ce qu'il me faut », « Aidez-moi à choisir ») disparaissent sur téléphone : la carte Ren et « Voir tous les lieux » les remplacent. *(Choix de Claude.)*
- Le carrousel se repère par un index de carte (0 = Ren, 1 à 10 = `NEEDS`) ; `sel(i)` continue de ne recevoir que des index de `NEEDS`.

### Entrée dans un lieu sur téléphone

- La caméra est déjà sur le lieu : « Entrer » ne lance plus le trajet en voiture sur téléphone.
- La transformation actuelle est gardée (le lieu glisse au centre, la ville s'enfonce, les murs montent : c'est ce qui plaît sur ordinateur), raccourcie à environ 900 ms sur téléphone. La caméra la suit en un seul mouvement continu, du cadrage carrousel à la vue pièce, sans le second mouvement enchaîné d'aujourd'hui, et le panneau monte pendant ce mouvement. Retour à la ville : même chose à l'envers. Durées et cadrage de l'ordinateur inchangés. *(Choix de Claude : garder ce qui est beau, enlever ce qui fait « pas parfait ».)*
- « La ville » (fil d'Ariane, bouton retour) ramène au carrousel sur le même lieu.
- Les liens directs (`#boutique`), le guide Ren (`aller_au_lieu`, `voir_fourchette`) et la fourchette passent par le même chemin.

### Étape 0 : mesurer d'abord (approuvé par Sirven)

- Le compteur `?fps` est construit et mis en ligne sur la version d'essai avant tout le reste. Sirven ouvre la version d'essai sur son téléphone et donne le chiffre. Le niveau d'allègement ci-dessous se règle d'après ce chiffre : sous 30 images par seconde après allègement, on coupe aussi les ombres et l'animation de vie sur téléphone.

### Touche vivante (approuvé par Sirven)

- Toucher le lieu en grand dans la ville fait comme « Entrer ».
- La ville bouge légèrement quand on incline le téléphone (le code `deviceorientation` existe déjà). Sur iPhone, l'accès aux mouvements est demandé au premier toucher, via `DeviceOrientationEvent.requestPermission` ; s'il est refusé, rien ne change.

### Fluidité sur téléphone

- Résolution de rendu plafonnée à 1,25 (au lieu de 1,5).
- Ombres plus légères : carte d'ombre 512 et filtrage simple.
- Animation de vie de la ville (voitures, passants) réduite ou arrêtée quand rien ne bouge à l'écran.
- Un compteur d'images par seconde s'affiche avec `?fps` dans l'adresse, pour que Sirven mesure sur son vrai téléphone (le navigateur de test ne mesure pas un vrai téléphone).

## Tests attendus

- Les tests existants passent sans modification pour l'ordinateur et la tablette (non-régression).
- Téléphone : glisser la carte change le lieu courant et la caméra ; ‹ › aussi ; « Entrer » ouvre la pièce sans trajet ; « La ville » revient au même lieu ; la première carte ouvre Ren ; `#boutique` en lien direct ouvre la pièce ; aucune étiquette flottante ni bouton de zoom visibles ; aucune erreur JS ; mode nuit lisible.

## Laissé au constructeur

- Toutes les modifications téléphone se basent sur `form==='phone'` (moins de 700 px), pas sur `mobile` (moins de 1000 px, qui couvre aussi les tablettes).

- Les valeurs exactes de cadrage caméra par lieu, la durée exacte des animations, le seuil de glissement.
- Comment réduire l'animation de vie (arrêt ou fréquence réduite), tant que le compteur `?fps` montre un gain.

## Révision du 2026-12-08 : le carrousel est remplacé par une page qui défile (choix B de Sirven)

Test réel de Sirven sur téléphone : « on comprend pas que c'est un site », tout est serré (carte, haut, caméra), pas logique à l'arrivée, en glissant, en entrant et sortant, ni dans l'ordre des lieux ; dans une pièce « le haut est bloqué ».

Approches présentées :
- A. Réparer le carrousel (ligne d'identité, réglages repliés, carte plus fine, caméra reculée). Écarté : le problème venait de la façon de naviguer, pas de la finition.
- B. Retenu. Sur téléphone, une vraie page de site qu'on fait défiler.

Ce qui est construit (téléphone, largeur < 700 px, hors pièce) :
- La ville 3D vivante en bandeau en haut (40 % de l'écran), cadrée entière ; on ne s'y promène plus sur téléphone.
- En dessous, dans l'ordre : « Sirven · développeur web indépendant », le titre, la phrase « Sites, boutiques, publicité et automatisations », le bouton « Me faire guider », « Ce que je fais » (les 9 offres avec phrase et prix), « Mes réalisations » (le musée), « Me contacter », Confidentialité.
- Toucher une offre entre dans sa pièce en 3D, sans trajet en voiture ; « La ville » ramène au même endroit de la page.
- Nuit, Son et FR/EN sont repliés derrière un bouton « ⋯ ».
- Dans une pièce, le panneau part sous la pièce et remonte par-dessus en défilant ; plus rien d'invisible ne capte le doigt en haut de l'écran.
- Tablette et ordinateur : inchangés.

## Révision du 2026-12-08 (soir) : la voiture et la ville reviennent sur téléphone

Retour de Sirven après test sur iPhone (50 à 69 fps, donc pas d'allègement de plus) : « je veux qu'il voie les mouvements de voiture, limite qu'il puisse utiliser », « tout mais bien fait ».

- Toucher une offre : la page s'efface, Ren conduit jusqu'au lieu (on peut toucher l'écran pour passer), puis la pièce. Remplace la décision « pas de trajet sur téléphone ».
- Toucher un bâtiment dans le bandeau du haut : même trajet.
- « Explorer la ville » : la ville en plein écran avec étiquettes, glisser, pincer, boutons de zoom ; « Revenir à la page ».
- Le logo ramène à l'accueil, en haut de la page.
- La ville se recadre quand la hauteur de l'écran change après le chargement (Safari ouvert depuis WhatsApp affichait une ville minuscule).
- Mention IA de Ren : un badge « IA » à côté du nom remplace la phrase (obligation d'information du règlement européen sur l'IA ; la page Confidentialité garde le détail).
- Bouton FR / EN retiré tant que l'anglais n'existe pas.
- Textes : ligne d'identité « Dev full stack · Ads · Automatisation IA » (mots de Sirven) ; grand titre et titres de sections proposés, à valider.
