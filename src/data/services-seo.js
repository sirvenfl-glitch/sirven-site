// Pages de service indexables : une URL par service, pour que Google puisse les classer une par une.
// Les prix, délais et conditions viennent de contenu.js (NEEDS). Ici : le titre, l'introduction et les questions fréquentes.
// Règle : ne rien affirmer ici qui ne soit pas déjà vrai dans contenu.js.
export const SERVICES_SEO = [
 {slug:'google-ads', id:'google-ads',
  title:'Google Ads à Paris : des appels de clients · Sirven',
  description:'Google Ads : le premier mois, vous ne payez mon travail que si vous obtenez 10 appels, avec au moins 400 € de publicité. Audit à 190 €.',
  h1:'Google Ads : des clients qui vous appellent',
  intro:['Quand un client cherche ce que vous faites, il tape sa demande dans Google et appelle l\'un des premiers résultats. Google Ads vous place à cet endroit, et vous ne payez que lorsqu\'on clique sur votre annonce.','Je commence par un audit, je règle les campagnes pour votre métier et votre zone, puis je compte les appels réellement obtenus. Le but n\'est pas d\'afficher des clics, c\'est de faire sonner votre téléphone.'],
  pour:'Pour les artisans, les commerces de proximité et les indépendants dont les clients cherchent un service précis dans une zone précise : rénovation, dépannage, installation, soins, restauration.',
  faq:[
   ['Combien coûte la gestion de mon compte Google Ads ?','L\'audit de votre compte ou de votre marché coûte 190 €. La gestion des campagnes démarre ensuite à 300 € par mois. Le premier mois, vous ne payez l\'audit et la gestion que si vous obtenez 10 appels. Le budget publicitaire est en plus : il est payé directement à Google.'],
   ['Que se passe-t-il si je n\'obtiens pas d\'appels ?','Le premier mois, il faut au moins 400 € de publicité, payés directement à Google. Si vous obtenez moins de 10 appels, vous ne payez ni l\'audit de 190 € ni ce mois de gestion. Le budget versé à Google, lui, reste dépensé. Une exception : si vous arrêtez avant la fin du mois ou mettez moins de 400 €, les 190 € d\'audit restent dus.'],
   ['Quels appels comptent ?','Un appel compte s\'il dure plus de 30 secondes. Un appel que vous ne décrochez pas compte aussi. Dans les deux cas, il passe par le numéro suivi dans Google Ads.'],
   ['Y a-t-il un crédit offert par Google ?','Google offre un crédit aux nouveaux annonceurs, par exemple 400 € offerts pour 400 € dépensés. Le montant exact s\'affiche à la création de votre compte.']]},

 {slug:'creation-site-internet', id:'site-simple',
  title:'Création de site internet à Paris, dès 490 € · Sirven',
  description:'Un site clair, pensé pour le téléphone, avec formulaire de contact et mise en ligne. Trois formules : 490 €, 790 € ou 1 290 €.',
  h1:'Création de site internet : une page claire pour être trouvé et contacté',
  intro:['Un site simple fait deux choses : il vous fait trouver, et il permet de vous contacter. Je construis une page claire, lisible sur téléphone, avec un formulaire dont les messages arrivent directement dans votre boîte.','Vous remplissez un court brief, on échange vingt minutes, je vous montre une première version, vous relisez, je corrige, puis on publie.'],
  pour:'Pour un indépendant, un artisan ou une petite entreprise qui n\'a pas encore de site, ou dont le site ne remplit pas son rôle.',
  faq:[
   ['Quelles formules et quels prix ?','Entrée à 490 € : 1 page, mobile, formulaire, mise en ligne. Standard à 790 € : 5 pages, SEO de base, fiche Google. Premium à 1 290 € : 8 pages, français et anglais, textes rédigés.'],
   ['En combien de temps mon site est-il en ligne ?','5 jours pour la formule Entrée.'],
   ['Pourquoi 490 € ici et 890 € chez 4Dayvelopment ?','Ce n\'est pas la même offre. Ici, la formule Entrée à 490 €, c\'est 1 page simple, en ligne en 5 jours. Chez 4Dayvelopment, dès 890 € TTC, c\'est jusqu\'à 3 pages, la maquette de la page d\'accueil avant paiement, et le site en ligne en 4 jours ouvrés.'],
   ['Que dois-je préparer ?','Un brief de 5 questions, puis un échange de 20 minutes. Je vous montre une première version avant la mise en ligne.'],
   ['Et si j\'ai besoin d\'une boutique ou d\'une refonte ?','Ce sont d\'autres offres : voir la création de boutique en ligne et la refonte de site.']]},

 {slug:'refonte-site-internet', id:'refonte',
  title:'Refonte de site internet, dès 590 € · Sirven',
  description:'Un diagnostic de votre site actuel, puis une refonte au bon niveau : ce qu\'on garde, ce qu\'on change, ce qu\'on supprime.',
  h1:'Refonte de site internet : un site qui vous ressemble de nouveau',
  intro:['Un site qui date ne dessert plus votre activité : il ne ressemble plus à ce que vous faites, ou il ne se lit pas bien sur téléphone. Avant de toucher à quoi que ce soit, je regarde le site actuel.','Le diagnostic dit ce qu\'on garde, ce qu\'on change et ce qu\'on supprime. Je vous propose ensuite un niveau de refonte et son prix, pas plus que nécessaire.'],
  pour:'Pour une entreprise qui a déjà un site et veut le remettre à niveau sans repartir de zéro à l\'aveugle.',
  faq:[
   ['Combien coûte une refonte ?','De 590 € à 2 500 €, selon le niveau de refonte adapté à votre site après le diagnostic.'],
   ['Par quoi commence-t-on ?','Vous m\'envoyez l\'adresse de votre site actuel. Je fais le diagnostic, puis je vous propose un niveau de refonte et son prix.'],
   ['Puis-je ajouter le référencement ?','Oui, en option, avec la version anglaise et la maintenance après la refonte.']]},

 {slug:'boutique-en-ligne', id:'boutique',
  title:'Création de boutique en ligne, dès 890 € · Sirven',
  description:'Catalogue de départ, paiement en ligne et modes de livraison, avec un périmètre écrit avant de commencer. Dès 890 €.',
  h1:'Création de boutique en ligne : produits, paiement, livraison',
  intro:['Une boutique en ligne, c\'est un comptoir ouvert tout le temps : vos produits, le paiement et la livraison au même endroit. J\'installe le catalogue de départ, le paiement en ligne et les modes de livraison.','Le nombre de produits et le thème sont fixés ensemble avant de commencer, avec un périmètre écrit et un devis. Vous savez ce que vous payez avant le début du travail.'],
  pour:'Pour une marque ou un commerce qui veut vendre en ligne, du petit catalogue à plus de cent produits.',
  faq:[
   ['Combien coûte une boutique en ligne ?','Selon le nombre de produits : 890 € à 1 500 € pour moins de 20 produits, 1 500 € à 2 200 € de 20 à 100 produits, 2 200 € à 3 000 € au-delà de 100.'],
   ['Quelles options ?','Fiches produits par lot, email de panier abandonné et version anglaise.'],
   ['Comment se déroule le projet ?','Brief sur vos produits, votre paiement et votre livraison, rendez-vous, périmètre écrit et devis, puis construction et mise en ligne.']]},

 {slug:'referencement-seo', id:'seo',
  title:'Référencement SEO à Paris, dès 450 €/mois · Sirven',
  description:'Un état des lieux de votre visibilité, les pages et les mots qui comptent, votre fiche Google. Dès 450 € par mois.',
  h1:'Référencement (SEO) : remonter dans Google sans payer chaque clic',
  intro:['Le référencement naturel vous rend visible quand on vous cherche, sans payer chaque clic comme en publicité. Il se construit sur plusieurs mois.','Je commence par un état des lieux de votre visibilité, puis je définis les pages et les mots qui comptent pour votre activité, et je m\'occupe de votre fiche Google.'],
  pour:'Pour une entreprise qui veut être trouvée durablement sur ses métiers et sa zone, en complément ou à la place de la publicité.',
  faq:[
   ['Combien coûte le référencement ?','De 450 € à 900 € par mois.'],
   ['En combien de temps voit-on des résultats ?','Le référencement se construit sur plusieurs mois : je ne promets pas de délai précis.'],
   ['Que comprend le travail ?','Un état des lieux de votre visibilité, les pages et les mots qui comptent pour vous, et votre fiche Google, puis un plan d\'action, un devis et un suivi.']]},

 {slug:'automatisation', id:'automatisation',
  title:'Automatisation de tâches pour TPE, dès 690 € · Sirven',
  description:'Réponses aux avis, prise de rendez-vous, relances, devis automatiques : une tâche répétitive en moins dans votre journée.',
  h1:'Automatiser des tâches : réponses, rendez-vous, relances',
  intro:['Certaines tâches reviennent chaque jour et ne demandent aucune décision : répondre aux avis, prendre des rendez-vous, relancer des prospects, envoyer un devis. Je les enlève de votre journée.','Vous décrivez la tâche qui vous coûte du temps, on en parle en rendez-vous, je mets en place et je teste, puis vous la regardez tourner.'],
  pour:'Pour un indépendant ou une petite équipe qui perd du temps sur des gestes répétitifs.',
  faq:[
   ['Combien coûte une automatisation ?','De 690 € à 1 500 €. Une automatisation relie jusqu\'à 3 outils.'],
   ['Y a-t-il une formule pour plusieurs automatisations ?','Oui : un pack de 3 automatisations et un forfait mensuel existent en option.'],
   ['Que reçois-je à la fin ?','Une documentation simple, et un suivi après la mise en route.']]},

 {slug:'publicite-reseaux-sociaux', id:'social-ads',
  title:'Publicité Instagram et Facebook, dès 300 €/mois · Sirven',
  description:'Choix du réseau, création des publicités, réglage des audiences et suivi des contacts. Dès 300 € par mois, budget Meta en plus.',
  h1:'Publicité sur les réseaux sociaux : Instagram et Facebook',
  intro:['La publicité sur Instagram et Facebook vous montre à des personnes qui ne vous cherchent pas encore. Elle sert à se faire connaître et à générer des contacts.','Je choisis le réseau selon votre clientèle, je crée les publicités, je règle les audiences et je suis les contacts obtenus, avec un bilan chaque mois.'],
  pour:'Pour une marque ou un commerce dont la clientèle est sur Instagram ou Facebook et qui veut aller la chercher.',
  faq:[
   ['Combien coûte la gestion ?','De 300 € à 800 € par mois. Le budget publicitaire est en plus, payé directement à Meta.'],
   ['Quand les publicités démarrent-elles ?','Après l\'audit, avec un objectif chiffré fixé ensemble.'],
   ['Quelle différence avec Google Ads ?','Google Ads touche ceux qui vous cherchent déjà. La publicité réseaux sociaux touche ceux qui ne vous cherchent pas encore.']]},

 {slug:'maintenance-site-internet', id:'maintenance',
  title:'Maintenance de site internet, dès 60 €/mois · Sirven',
  description:'Mises à jour, sauvegardes, petites modifications et surveillance. Dès 60 € par mois, sans engagement long.',
  h1:'Maintenance de site internet : votre site entretenu chaque mois',
  intro:['Un site non entretenu finit par tomber en panne ou par se dégrader. La maintenance le garde en forme sans que vous ayez à y penser.','Je fais les mises à jour et les sauvegardes, les petites modifications, et je surveille que le site répond.'],
  pour:'Pour toute entreprise qui a un site et ne veut pas s\'occuper de sa technique.',
  faq:[
   ['Combien coûte la maintenance ?','De 60 € à 150 € par mois, sans engagement long.'],
   ['Le premier mois est-il offert ?','Oui, après une création de site chez moi.'],
   ['Que dois-je fournir ?','L\'accès à votre site. Je fais une vérification, puis je vous propose un forfait mensuel.']]},
];
export const SLUG_PAR_ID = Object.fromEntries(SERVICES_SEO.map(s => [s.id, s.slug]));
