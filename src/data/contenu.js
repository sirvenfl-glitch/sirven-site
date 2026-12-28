// Contenu du site : une seule source, lue par la ville (script) et par le HTML servi à Google (index.astro).
import {NEEDS_EN,WORKS_EN,CATS_EN} from './en.js';
export const NEEDS=[
 {id:'site-simple',court:'Site',fourchette:{min:490,max:1290,unite:'€',par:{formule:{'Entrée, 490 €':[490,490],'Standard, 790 €':[790,790],'Premium, 1 290 €':[1290,1290]}}},n:'Un site simple',line:'Une page claire pour être trouvé et contacté',price:'dès 490 €',
  lieu:'Ici, on construit la page qui vous fait trouver et contacter.',
  ensemble:['Une page claire, pensée pour le téléphone','Un formulaire de contact qui arrive dans votre boîte','La mise en ligne, en français','Vous relisez, je corrige, on publie'],
  tiers:[['Premium','1 290 €','8 pages, français et anglais, textes rédigés'],['Standard','790 €','5 pages, SEO de base, fiche Google'],['Entrée','490 €','1 page, mobile, formulaire, mise en ligne']],
  delai:'5 jours pour l\'entrée',
  ensuite:['Vous remplissez le brief (5 questions)','On échange 20 minutes','Je vous montre une première version','Mise en ligne']},
 {id:'boutique',court:'Boutique',fourchette:{min:890,max:3000,unite:'€',par:{produits:{'Moins de 20':[890,1500],'20 à 100':[1500,2200],'Plus de 100':[2200,3000]}}},n:'Une boutique en ligne',line:'Vendre vos produits en ligne',price:'dès 890 €',
  lieu:'Ici, on installe votre comptoir en ligne : produits, paiement, livraison.',
  ensemble:['Le catalogue de départ, prêt à vendre','Le paiement en ligne','Les modes de livraison','Le nombre de produits et le thème, fixés ensemble avant de commencer'],
  options:['Fiches produits par lot','Email de panier abandonné','Version anglaise'],delai:'Selon le périmètre, donné avec le devis',
  ensuite:['Brief : vos produits, votre paiement, votre livraison','Je vous propose un rendez-vous','Périmètre écrit et devis','Construction et mise en ligne']},
 {id:'refonte',court:'Refonte',fourchette:{min:590,max:2500,unite:'€'},n:'Refaire mon site',line:'Un site qui ne vous ressemble plus',price:'dès 590 €',
  lieu:'Ici, on regarde votre site actuel avant de toucher à quoi que ce soit.',
  ensemble:['Un diagnostic de votre site actuel','Ce qu\'on garde, ce qu\'on change, ce qu\'on supprime','Le niveau de refonte adapté, pas plus'],
  options:['Référencement (SEO)','Version anglaise','Maintenance après la refonte'],delai:'Après le diagnostic',
  ensuite:['Vous m\'envoyez l\'adresse de votre site','Diagnostic','Je vous propose un niveau de refonte et son prix','On refait']},
 {id:'automatisation',court:'Automatiser',fourchette:{min:690,max:1500,unite:'€'},n:'Automatiser des tâches',line:'Réponses, rendez-vous, relances',price:'dès 690 €',
  lieu:'Ici, on enlève une tâche répétitive de votre journée.',
  ensemble:['1 automatisation, jusqu\'à 3 outils reliés','Exemples : répondre aux avis, prendre les rendez-vous, relancer les prospects, envoyer un devis automatique','Une documentation simple pour vous','Un suivi après la mise en route'],
  options:['Pack de 3 automatisations','Forfait mensuel'],delai:'Selon les outils, donné au rendez-vous',
  ensuite:['Vous décrivez la tâche qui vous coûte du temps','Rendez-vous','Mise en place et tests','Vous la regardez tourner']},
 {id:'google-ads',court:'Google Ads',fourchette:{audit:190,mois:300},n:'Google Ads',line:'Des appels de clients qui vous cherchent',price:'audit 190 €',sim:'google',
  lieu:'Ici, on fait sonner votre téléphone avec des clients qui cherchent déjà ce que vous faites.',
  ensemble:['Un audit de votre compte ou de votre marché : 190 €','Création et réglage des campagnes','Suivi des appels obtenus'],
  garantie:'Premier mois : vous ne me payez que si vous obtenez 10 appels. Il faut au moins 400 € de publicité, payés directement à Google. 10 appels ou plus : vous payez l\'audit (190 €) et le mois de gestion. Moins de 10 : vous ne me payez rien. Le budget versé à Google, lui, reste dépensé. Une exception : si vous arrêtez avant la fin du mois ou mettez moins de 400 €, les 190 € d\'audit restent dus.',
  credit:'Un appel compte s\'il dure plus de 30 secondes. Un appel que vous ne décrochez pas compte aussi. Dans les deux cas, il passe par le numéro suivi dans Google Ads. Google offre aussi un crédit aux nouveaux annonceurs, par exemple 400 € offerts pour 400 € dépensés : le montant exact s\'affiche à la création de votre compte.',
  ensuite:['Audit','On fixe ensemble le budget et la zone','Lancement des campagnes','Bilan des appels à la fin du mois']},
 {id:'social-ads',court:'Réseaux',fourchette:{min:300,max:800,unite:'€/mois'},n:'Publicité réseaux sociaux',line:'Instagram et Facebook',price:'dès 300 €/mois',sim:'social',
  lieu:'Ici, on vous montre à ceux qui ne vous cherchent pas encore.',
  ensemble:['Le choix du réseau selon votre clientèle','Création des publicités','Réglage des audiences','Suivi des contacts obtenus'],
  options:['Budget publicitaire en plus, payé directement à Meta'],delai:'Lancement après l\'audit',
  ensuite:['Brief','Audit et objectif chiffré','Lancement','Bilan mensuel']},
 {id:'seo',court:'SEO',fourchette:{min:450,max:900,unite:'€/mois'},n:'Référencement (SEO)',line:'Remonter dans Google sans payer chaque clic',price:'dès 450 €/mois',
  lieu:'Ici, on vous rend visible quand on vous cherche, sans payer chaque clic.',
  ensemble:['Un état des lieux de votre visibilité','Les pages et les mots qui comptent pour vous','Votre fiche Google'],
  delai:'Le référencement se construit sur plusieurs mois',
  ensuite:['Brief','État des lieux','Plan d\'action et devis','Suivi']},
 {id:'maintenance',court:'Maintenance',fourchette:{min:60,max:150,unite:'€/mois'},n:'Maintenance',line:'Votre site entretenu chaque mois',price:'dès 60 €/mois',
  lieu:'Ici, on garde votre site en forme, sans que vous ayez à y penser.',
  ensemble:['Mises à jour et sauvegardes','Petites modifications','Surveillance que le site répond','Premier mois offert après une création'],
  delai:'Chaque mois, sans engagement long',
  ensuite:['Vous me donnez l\'accès à votre site','Vérification','Forfait mensuel']},
 {id:'entreprise',court:'Sur-mesure',n:'Sur-mesure : apps et logiciels',line:'Web apps, applications, logiciels internes',price:'audit offert',sim:'devis',
  lieu:'Ici, on construit l\'outil qui n\'existe pas encore pour votre métier.',
  ensemble:['Web apps et applications sur mesure','Logiciels internes : suivi, planning, tableaux de bord','Systèmes de devis automatiques, du formulaire au PDF','Un audit offert de votre besoin, puis un devis précis'],
  delai:'Sur devis',
  ensuite:['Brief','Audit offert','Devis','Lancement']},
 {id:'musee',court:'Musée',n:'Le musée',line:'Ce que j\'ai déjà construit',musee:true,lieu:'Ici, ce que j\'ai déjà construit.'},
];
// Le musée : ajoutez une réalisation ici (capture 1280×800 dans public/musee/<k>.jpg). Une salle vide n'est pas affichée.
export const WORKS=[
 {cat:'Applications web et mobiles',items:[
  {k:'flaynn',name:'Flaynn',url:'https://flaynn.io/',tag:'SaaS',angle:'Outil de pré-diligence pour business angels : ce qui est vérifié, déclaré ou inféré dans un dossier'},
  {k:'nakama',name:'Nakama',url:'https://www.nakama-app.fr/',tag:'Plateforme',angle:'Matching comportemental entre sportifs et coachs, réservation et suivi'},
  {k:'okeat',name:'Okeat',url:'https://okeat.app/',tag:'Application mobile',angle:'On scanne un produit, l\'appli dit s\'il est compatible avec ses allergies'},
  {k:'secureats',name:'SecurEats',url:'https://secure-site-weld.vercel.app/',tag:'Site + application',angle:'Fast-food 2-en-1 : site vitrine et application installable'}]},
 {cat:'Boutiques en ligne',items:[
  {k:'ozk-shop',name:'OZK Shop',url:'https://ozkshop.fr/',tag:'Boutique',angle:'Boutique CBD à Paris 15e : catalogue complet, retrait en boutique en 2 h'},
  {k:'blondelice',name:'Blondélice',url:'https://blondelice.com/',tag:'Boutique',angle:'Extensions de cheveux à Paris : nuances, longueurs, commande et livraison'}]},
 {cat:'Sites sur mesure',items:[
  {k:'agencelinky',name:'Agence Linky',url:'https://agencelinky.fr/',tag:'Agence B2B',angle:'Site d\'acquisition B2B, une mascotte et un parcours jusqu\'à l\'audit'},
  {k:'emon',name:'EMON',url:'https://www.emonworldwide.com/',tag:'Maison de cuir',angle:'Site vitrine ultra-luxe, direction artistique éditoriale'},
  {k:'4dayvelopment',name:'4Dayvelopment',url:'https://4dayvelopment.fr/',tag:'Agence digitale',angle:'Positionnement vitesse + qualité traduit en design'},
  {k:'compose-paris',name:'Compose Paris',url:'https://composeparis.fr/',tag:'Restaurant',angle:'Ambiance premium pour attirer les bons clients'},
  {k:'clara-martinez',name:'Clara Martinez',url:'https://clara-martinez-project.vercel.app/',tag:'Business coach',angle:'Site vitrine premium, direction artistique sombre et fond animé'},
  {k:'scory',name:'Scory',url:'https://scory.dev/',tag:'Portfolio',angle:'Portfolio immersif en 3D d\'un développeur créatif'},
  {k:'emoi-agency',name:'Emoi Agency',url:'https://emoi-agency.fr/',tag:'Agence digitale',angle:'Identité forte pour une agence en lancement'},
  {k:'inspi-officiel',name:'Inspi Officiel',url:'https://inspiofficiel.fr/',tag:'École de cinéma',angle:'Présence digitale qui reflète l\'univers créatif'},
  {k:'secours-pare-brise',name:'Secours Pare-Brise',url:'https://www.secoursparebrise.fr/',tag:'Services auto',angle:'Site vitrine avec devis en ligne, pensé pour le référencement local'},
  {k:'amont-paris',name:'Amont Paris',avis:'Livré en moins d’une semaine, je suis bluffé ! Ils ont grave capté mon univers et le site me ressemble à mille pour cent. Au-delà de la technique, c\'est surtout un vrai tremplin pour se lancer sans stress, avec un accompagnement aux petits oignons qui rassure vraiment. Un immense merci à toute l’équipe pour le boulot ! ⭐️⭐️⭐️⭐️⭐️',avisCite:'Amont Paris, chauffeur privé',url:'https://amont-paris.fr/',tag:'Chauffeur privé',img:'/musee/amont-paris.svg',angle:'Chauffeur privé à Paris en BMW i7 ou van : devis et réservation en ligne'}]},
 {cat:'Maquettes par métier',maquettes:true,items:[
  {k:'metier-restaurant',name:'La Craie',url:'https://4dayvelopment.fr/exemples/restaurant',tag:'Restaurant',angle:'Bistrot parisien : l\'ardoise du jour mise en avant, réservation en un clic'},
  {k:'metier-coiffeur',name:'Trois Fauteuils',url:'https://4dayvelopment.fr/exemples/coiffeur',tag:'Coiffeur et barbier',angle:'Chaque coiffeur avec ses dispos du jour, réservation directe'},
  {k:'metier-institut',name:'Lunule',url:'https://4dayvelopment.fr/exemples/institut',tag:'Onglerie',angle:'On essaie sa couleur de vernis à l\'écran avant de réserver'},
  {k:'metier-studio-pilates',name:'Chariot',url:'https://4dayvelopment.fr/exemples/studio-pilates',tag:'Studio de Pilates',angle:'Planning des cours et places restantes en direct'},
  {k:'metier-renovation',name:'Kerleau Rénovation',url:'https://4dayvelopment.fr/exemples/renovation',tag:'Rénovation',angle:'Avant / après des chantiers, à comparer au curseur'},
  {k:'metier-pompe-a-chaleur',name:'Berthier Énergies',url:'https://4dayvelopment.fr/exemples/pompe-a-chaleur',tag:'Pompe à chaleur',angle:'Estimation du projet en 4 questions'},
  {k:'metier-solaire',name:'Cabanel Solaire',url:'https://4dayvelopment.fr/exemples/solaire',tag:'Panneaux solaires',angle:'On pose ses panneaux sur le toit, la production se calcule en direct'},
  {k:'metier-borne-irve',name:'Deûle Électricité',url:'https://4dayvelopment.fr/exemples/borne-irve',tag:'Bornes de recharge',angle:'Simulateur : quelle borne pour sa voiture et son trajet'},
  {k:'metier-gite',name:'Maison Tixier',url:'https://4dayvelopment.fr/exemples/gite',tag:'Chambres d\'hôtes',angle:'Galerie, prix à la nuit et demande de dates'},
  {k:'metier-lieu-de-reception',name:'Mas de l\'Aiguier',url:'https://4dayvelopment.fr/exemples/lieu-de-reception',tag:'Lieu de mariage',angle:'Ambiance éditoriale, vérification de la date en ligne'},
  {k:'metier-creation',name:'Clé de 15',url:'https://4dayvelopment.fr/exemples/creation',tag:'Atelier vélo',angle:'Horaires en direct, dépôt de vélo et tarifs clairs'},
  {k:'metier-page-ads',name:'Montagnon Chauffage',url:'https://4dayvelopment.fr/exemples/page-ads',tag:'Page Google Ads',angle:'Page de dépannage pensée pour transformer un clic en appel'},
  {k:'maquette-club',name:'Orbe',url:'https://maquettes.4dayvelopment.fr/orbe/',tag:'Club de sport',angle:'Maquette proposée à un club de combat parisien : planning, coachs, cours d\'essai. Nom changé.'},
  {k:'nakama',name:'Nakama, aperçu',url:'https://nakama-apercu.vercel.app/',tag:'Maquette, sportifs et coachs',angle:'Aperçu de la plateforme Nakama : trouver un coach près de chez soi, réserver et suivre ses séances'}]},
 {cat:'Publicité',items:[
  {k:'nexity',name:'Nexity',tag:'2022 à 2024',angle:'Assistant chef de projet SEA/SMA puis chef de projet digital. Campagnes nationales sur l\'immobilier neuf, sur Google, Meta, LinkedIn, TikTok, Snapchat et Pinterest.'}]},
 {cat:'Logiciels internes et devis automatiques',items:[{k:'devis-auto',name:'Du brief au devis PDF',tag:'Outil interne',angle:'Le guide de ce site pose les questions, le devis se remplit, un bouton sort le PDF. Exemple sur un brief fictif.'}]},
].filter(w=>w.items.length);

// La fourchette affichée au visiteur. Seules les réponses listées dans « par » la resserrent ; null = pas de fourchette (audit ou musée).
// Les réponses restent les libellés français (la version anglaise envoie l'option française de même rang).
const eurFr=n=>n.toLocaleString('fr-FR').replace(/\u202f/g,'\u00a0')+'\u00a0€'; // l'espace fine manque dans la police des titres
const eurEn=n=>'€'+n.toLocaleString('en-US');
export function fourchette(id,answers={},lang='fr'){const n=NEEDS.find(x=>x.id===id),f=n&&n.fourchette;if(!f)return null;
 const en=lang==='en',eur=en?eurEn:eurFr;
 if(f.audit)return{min:f.audit,max:f.mois,unite:'€/mois',exact:false,texte:en?`audit ${eur(f.audit)}, then ${eur(f.mois)} per month`:`audit ${eur(f.audit)}, puis ${eur(f.mois)} par mois`};
 let [min,max]=[f.min,f.max];for(const q in f.par||{}){const r=f.par[q][answers[q]];if(r)[min,max]=r}
 const exact=min===max,mois=f.unite==='€/mois'?(en?' per month':' par mois'):'';
 return{min,max,unite:f.unite,exact,texte:(exact?eur(min):`${eur(min)} ${en?'to':'à'} ${eur(max)}`)+mois}}

// Le contenu dans la langue de la page : l'anglais remplace seulement les textes.
export function contenu(lang){if(lang!=='en')return{NEEDS,WORKS};
 return{NEEDS:NEEDS.map(n=>({...n,...NEEDS_EN[n.id]})),
  WORKS:WORKS.map(w=>({...w,cat:CATS_EN[w.cat]||w.cat,items:w.items.map(i=>{const e=WORKS_EN[i.k];return e?{...i,tag:e[0],angle:e[1],name:e[2]||i.name}:i})}))}}
