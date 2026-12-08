# Recevoir les briefs du site

Le guide de la ville envoie chaque brief à un petit script Google. Il range le brief dans une feuille et vous envoie un e-mail. Gratuit, rien à héberger.

## Mise en place (une fois, 10 minutes)

1. Créez une feuille Google vide, par exemple « Briefs sirven.dev ».
2. Dans la feuille : **Extensions > Apps Script**. Effacez le contenu, collez tout `outils/brief-google.gs`, enregistrez.
3. **Paramètres du projet** (roue dentée) > **Propriétés du script** > ajoutez `CLE` avec une longue valeur au hasard. Elle protège la lecture des briefs par l'outil devis.
4. **Déployer > Nouveau déploiement** > type **Application Web**. Exécuter en tant que : **Moi**. Qui a accès : **Tout le monde**. Autorisez l'accès quand Google le demande.
5. Copiez l'adresse qui se termine par `/exec` :
   - en local : dans un fichier `.env` à la racine, `PUBLIC_BRIEF_URL=https://script.google.com/macros/s/.../exec`
   - sur Vercel : **Settings > Environment Variables**, même nom, même valeur, puis redéployez.

Chaque modification du script demande **Déployer > Gérer les déploiements > Modifier > Nouvelle version**, sinon l'ancienne version continue de tourner.

## Faire un devis

Ouvrez `outils/devis.html` dans votre navigateur, cliquez **Charger les briefs reçus** (adresse `/exec` et clé `CLE` demandées la première fois), choisissez le brief, **Générer le PDF**.

`outils/` n'est pas publié avec le site.

## Devis simulé (pièce « Sur-mesure »)

Le même script envoie aussi le devis d'exemple au visiteur qui le demande par e-mail, et range sa demande dans l'onglet « Simulations » de la feuille (créé tout seul).

- Après avoir collé la nouvelle version du script : Déployer > Gérer les déploiements > modifier > Nouvelle version. L'adresse ne change pas.
- Garde-fous : 1 envoi par adresse et par heure, 30 envois par tranche de 10 minutes pour tout le site, aucun lien accepté dans les champs libres.
- Quota Google : 100 e-mails par jour avec un compte Gmail gratuit, briefs compris.
- La table des métiers et des prix d'exemple existe en deux exemplaires (`src/pages/index.astro` et `outils/brief-google.gs`) : modifier les deux.
