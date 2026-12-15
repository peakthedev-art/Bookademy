# Scénario de test manuel — Bookademy

Objectif : déclencher **chaque message d'erreur** de l'application au moins une fois, à la main, avec les comptes du seed.
Coche chaque case quand le message attendu s'affiche exactement. Les données sont dans `data/store.json` en local (plus de base MySQL).

## Préparation

```bash
cd "/Users/peak/Projets/Projet cours/Bookademy"
rm -f data/store.json             # repart des données de départ (data/seed.json)
npm run dev
```

Comptes :

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Étudiant (Léa Martin) | etudiant@gmail.com | test |
| Enseignant (Paul Durand) | peakthedev@gmail.com | test |
| Gestionnaire (Claire Bernard) | gestionnaire@gmail.com | test |

Sur la version en ligne (Vercel), les données sont gardées dans Upstash Redis : elles ne repartent de ces comptes que si les clés `bookademy:store` et `bookademy:version` sont supprimées.

Notations : **J** = aujourd'hui, **J+3** = dans 3 jours, etc. Toutes les heures sont celles de Paris.
Pour les étapes « DevTools » : clic droit sur le champ → *Inspecter*, puis double-clic sur l'attribut HTML à modifier. Ces étapes montrent que le serveur revérifie tout, même quand le navigateur est contourné.

## A. Connexion

- [ ] **A1. Mot de passe faux.** E-mail `etudiant@gmail.com`, mot de passe `faux`.
  Attendu : « E-mail ou mot de passe incorrect. »
- [ ] **A2. E-mail inconnu.** E-mail `personne@gmail.com`, mot de passe `test`.
  Attendu : **exactement le même** message qu'en A1.
- [ ] **A3. Champs vides (DevTools).** Supprimer l'attribut `required` des deux champs, laisser vides, cliquer « Se connecter ».
  Attendu : « Veuillez saisir votre e-mail et votre mot de passe. »

## B. Accès selon le rôle

- [ ] **B1.** Connecté en **étudiant**, taper l'URL `http://localhost:3000/manager/requests`.
  Attendu : page « 403 — Cette page n'est pas accessible avec votre rôle ».
- [ ] **B2.** Connecté en **gestionnaire**, taper `http://localhost:3000/reservations/new`.
  Attendu : la même page 403 (un gestionnaire ne réserve pas).
- [ ] **B3.** Se déconnecter, puis taper `http://localhost:3000/reservations`.
  Attendu : retour à la page de connexion.

## C. Demande de réservation (en étudiant)

Se connecter en **étudiant**, menu « Réserver ».

- [ ] **C0.** Ouvrir la liste « Ressource ».
  Attendu : **aucune** salle de TP n'est proposée (R6).
- [ ] **C1. Ressource non choisie (DevTools).** Supprimer `required` du menu « Ressource », remplir le reste, envoyer.
  Attendu : « Veuillez choisir une ressource. »
- [ ] **C2. Salle de TP forcée (DevTools).** Dans le menu « Ressource », remplacer la `value` d'une option par `3` (Salle TP Informatique), la choisir, J+3 10:00 → 11:00.
  Attendu : « Seuls les enseignants peuvent réserver une salle de TP. »
- [ ] **C3. Début dans le passé.** Salle A101, date **J**, heure de début = il y a une heure, fin = dans une heure.
  Attendu : « Le début de la réservation doit être dans le futur. »
- [ ] **C4. Durée nulle.** Salle A101, J+3, 10:00 → 10:00.
  Attendu : « L'heure de fin doit être après l'heure de début. »
- [ ] **C5. Fin avant le début.** Salle A101, J+3, 11:00 → 10:00.
  Attendu : même message qu'en C4.
- [ ] **C6. Trop court.** Salle A101, J+3, 10:00 → 10:04.
  Attendu : « Une réservation doit durer au moins 5 minutes. »
- [ ] **C7. Trop long.** Salle A101, J+3, 08:00 → 18:01.
  Attendu : « Une réservation ne peut pas durer plus de 10 heures. »
- [ ] **C8. Heure qui n'existe pas.** Vidéoprojecteur 1, **28/03/2027**, 02:30 → 04:00.
  Attendu : « Début : Cette heure n'existe pas à Paris ce jour-là (passage à l'heure d'été) : choisissez une autre heure. »
- [ ] **C9. Heure en double.** Vidéoprojecteur 1, **31/10/2027**, 02:30 → 04:00.
  Attendu : « Réservation enregistrée (statut : Validée). » **et** le message orange « L'heure de début (02:30) existe deux fois cette nuit-là … la première, en heure d'été, a été retenue. »
- [ ] **C10. Réservation valide.** Salle A101, J+3, 10:00 → 11:00.
  Attendu : « Réservation enregistrée (statut : Validée). »
- [ ] **C11. Quota atteint.** (C9 et C10 font déjà 2 réservations actives.) Salle B202, J+4, 10:00 → 11:00.
  Attendu : « Vous avez atteint votre nombre maximum de réservations actives. »
  Dans « Mes réservations », l'indicateur affiche « 2 sur 2 ».
- [ ] **C12. Même utilisateur, même créneau.** Dans « Mes réservations », annuler la réservation du Vidéoprojecteur (C9). Puis réserver Vidéoprojecteur 1, J+3, 10:30 → 11:30.
  Attendu : « Vous avez déjà une réservation sur ce créneau. » (chevauche C10, sur une autre ressource)
- [ ] **C13. Passage de minuit.** Vidéoprojecteur 1, J+5 23:00 → J+6 01:00 (changer la date de fin).
  Attendu : enregistrée ; dans « Mes réservations », la ligne indique « fin le … » le lendemain.

## D. Conflit entre deux utilisateurs

- [ ] **D1.** Se connecter en **enseignant**. Réserver Salle A101, J+3, 10:30 → 11:30 (la Salle A101 est prise de 10:00 à 11:00 par l'étudiant, C10).
  Attendu : « Cette ressource est déjà réservée sur ce créneau. »
- [ ] **D2. 10h/10h.** Enseignant : Salle A101, J+3, 11:00 → 12:00.
  Attendu : enregistrée (une fin à 11:00 et un début à 11:00 ne se chevauchent pas).
- [ ] **D3. Salle de TP pour un enseignant.** Enseignant : Salle TP Informatique, J+3, 14:00 → 16:00.
  Attendu : « Réservation enregistrée (statut : En attente). Elle doit maintenant être validée par un gestionnaire. »

## E. Annulation

- [ ] **E1. Moins de 24 h avant.** Enseignant : réserver Vidéoprojecteur 1, **J**, de « maintenant + 2 h » à « maintenant + 3 h ».
  Attendu dans « Mes réservations » : pas de bouton « Annuler » pour cette ligne, mais « Annulation impossible à moins de 24 h du début. »
- [ ] **E2. Déjà annulée (deux onglets).** Ouvrir « Mes réservations » dans **deux onglets**. Dans l'onglet 1, cliquer « Annuler » sur la réservation D2. Dans l'onglet 2 (pas rechargé), cliquer « Annuler » sur la même ligne.
  Attendu dans l'onglet 2 : « Seule une réservation en attente ou validée peut être annulée. »

## F. Gestionnaire — demandes

Se connecter en **gestionnaire**, menu « Demandes ».

- [ ] **F1.** La demande D3 (Salle TP Informatique) est listée. Cliquer « Valider ».
  Attendu : elle disparaît de la liste ; côté enseignant elle passe « Validée ».
- [ ] **F2. Déjà décidée (deux onglets).** Enseignant : demander Salle B202, J+6, 10:00 → 11:00 (« En attente »). Gestionnaire : ouvrir « Demandes » dans deux onglets ; onglet 1 « Refuser » ; onglet 2 (pas rechargé) « Valider ».
  Attendu dans l'onglet 2 : « Seule une demande en attente peut être validée ou refusée. »
- [ ] **F3. Début passé.** Enseignant : demander Caméra 4K, J, de « maintenant + 6 min » à « maintenant + 30 min ». Gestionnaire : ouvrir « Demandes » **avant** l'heure de début et garder l'onglet ouvert sans recharger. Attendre que l'heure de début soit passée, puis cliquer « Valider ».
  Attendu : « Le début de cette demande est passé : elle peut seulement être refusée. »
  Recharger la page : la ligne affiche « Début passé » et seul « Refuser » reste. Cliquer « Refuser » : accepté.

## G. Gestionnaire — ressources

Menu « Ressources ».

- [ ] **G1. Nom vide.** Nom = trois espaces, créer.
  Attendu : « Le nom de la ressource est obligatoire (100 caractères maximum). »
- [ ] **G2. Matériel « salle de TP ».** Nom `Micro`, type Matériel, cocher « Salle de TP », créer.
  Attendu : « Seule une salle peut être une salle de TP, pas un matériel. »
- [ ] **G3. Nom déjà pris.** Nom `Salle A101`, type Salle, créer.
  Attendu : « Une ressource porte déjà ce nom. »
- [ ] **G4. Modifier une ressource réservée (D16).** Ouvrir Salle A101 (réservations actives), cocher « Salle de TP », enregistrer.
  Attendu : « Cette ressource a des réservations actives : seul son nom peut être modifié … »
  Puis décocher, renommer en `Salle A101 bis`, enregistrer : « Ressource modifiée. »
- [ ] **G5. Supprimer une ressource jamais réservée.** Créer `Salle Test`, l'ouvrir, « Supprimer ou désactiver ».
  Attendu : « Ressource supprimée : elle n'avait jamais été réservée. » et elle n'est plus dans la liste.
- [ ] **G6. Supprimer une ressource réservée.** Ouvrir `Salle A101 bis`, « Supprimer ou désactiver ».
  Attendu : « Ressource désactivée : … » ; elle reste dans la liste avec « désactivée ».
- [ ] **G7. Ressource désactivée pendant qu'on réserve.** Enseignant : ouvrir « Réserver » et choisir Salle B202, **sans envoyer**. Gestionnaire (autre navigateur ou fenêtre privée) : désactiver Salle B202. Enseignant : envoyer (J+7, 10:00 → 11:00).
  Attendu : « Cette ressource est désactivée et ne peut plus être réservée. »

## H. Historique

- [ ] **H1.** Menu « Historique » : toutes les actions des sections C à G apparaissent (demandes, validation, refus, annulations), y compris sur `Salle A101 bis` (désactivée).
- [ ] **H2.** Filtrer Action = « Refus » : seule la ligne de F2 et celle de F3 apparaissent.

- [ ] **H3. Export CSV.** Avec le filtre « Refus » actif, cliquer « Exporter en CSV (filtres appliqués) ».
  Attendu : un fichier `historique-bookademy-AAAA-MM-JJ.csv` qui s'ouvre dans Excel/Numbers avec les accents corrects, une ligne d'en-tête et les mêmes lignes qu'à l'écran.
- [ ] **H4. Export sans les droits.** Connecté en **étudiant**, taper `http://localhost:3000/manager/history/export`.
  Attendu : « Seul un gestionnaire peut exporter l'historique. » Déconnecté : « Connectez-vous pour exporter l'historique. »
- [ ] **H5. Export de ses réservations.** Connecté en **étudiant**, page « Mes réservations », cliquer « Exporter mes réservations (CSV) ».
  Attendu : un fichier `mes-reservations-bookademy-AAAA-MM-JJ.csv` avec seulement les réservations de l'étudiant (ressource, dates et heures de Paris, durée, statut), sans colonne « Demandeur ».
- [ ] **H6. Export de toutes les réservations.** Connecté en **gestionnaire**, page « Demandes », cliquer « Exporter toutes les réservations (CSV) ».
  Attendu : un fichier `reservations-bookademy-AAAA-MM-JJ.csv` avec les réservations de tout le monde et, pour chacune, le demandeur, son e-mail et son rôle. Déconnecté, `http://localhost:3000/reservations/export` affiche « Connectez-vous pour exporter les réservations. »

## J. Mot de passe oublié (grande étape 2)

Pré-requis : `.env` rempli avec tes identifiants Brevo (voir README, « Envoi des e-mails »), et un compte qui porte ton adresse perso (le compte enseignant porte déjà `peakthedev@gmail.com` ; sinon, changer l'e-mail d'un compte dans « Mon profil »).

- [ ] **J1. Adresse inconnue.** Page de connexion → « Mot de passe oublié ? » → `personne@gmail.com`.
  Attendu : « Si un compte existe pour cette adresse, un e-mail … vient d'être envoyé. Le lien est valable 5 minutes. » et aucun mail reçu.
- [ ] **J2. Ton adresse.** Même chose avec ton adresse perso.
  Attendu : exactement le même message, et un mail « Bookademy : réinitialisation de votre mot de passe » reçu.
- [ ] **J3. Confirmation différente.** Ouvrir le lien, saisir deux mots de passe différents.
  Attendu : « Les deux mots de passe saisis ne sont pas identiques. »
- [ ] **J4. Trop court.** Saisir `court` deux fois (DevTools : retirer `minlength`).
  Attendu : « Le mot de passe doit contenir au moins 8 caractères. »
- [ ] **J5. Même mot de passe.** Saisir l'ancien mot de passe deux fois. Avec `test` (4 caractères), c'est le message « au moins 8 caractères » qui sort : faire d'abord J6, puis redemander un lien et saisir le mot de passe choisi en J6.
  Attendu : « Le nouveau mot de passe doit être différent de l'ancien. »
- [ ] **J6. Réussite.** Saisir un nouveau mot de passe valide deux fois.
  Attendu : retour à la connexion avec « Mot de passe modifié. Connectez-vous avec le nouveau. » ; l'ancien mot de passe ne marche plus, le nouveau oui.
- [ ] **J7. Lien réutilisé.** Rouvrir le même lien et valider un autre mot de passe.
  Attendu : « Ce lien a déjà été utilisé. Demandez un nouveau lien si besoin. »
- [ ] **J8. Lien expiré.** Redemander un lien, attendre 5 minutes, l'ouvrir et valider.
  Attendu : « Ce lien a expiré (il est valable 5 minutes). Demandez un nouveau lien. »
- [ ] **J9. Lien remplacé.** Demander deux liens d'affilée ; ouvrir le **premier**.
  Attendu : « Ce lien de réinitialisation n'est pas valide. Demandez un nouveau lien. »

## K. Profil (grande étape 2)

Connecté en **étudiant**, cliquer sur son nom dans l'en-tête (« mon profil »).

- [ ] **K1. Prénom.** Changer le prénom, « Enregistrer ».
  Attendu : « Informations enregistrées. » et le nouveau prénom dans l'en-tête.
- [ ] **K2. Nom vide (DevTools).** Retirer `required` du champ Nom, le vider, enregistrer.
  Attendu : « Le prénom et le nom sont obligatoires (100 caractères maximum chacun). »
- [ ] **K3. E-mail invalide (DevTools).** Passer le champ e-mail en `type="text"`, saisir `lea.exemple.fr`.
  Attendu : « L'adresse e-mail n'est pas valide. »
- [ ] **K4. Changer d'e-mail.** Modifier l'e-mail : un champ « Mot de passe actuel » apparaît. Saisir un mauvais mot de passe.
  Attendu : « Le mot de passe actuel est incorrect. »
- [ ] **K5. E-mail déjà pris.** E-mail `peakthedev@gmail.com` + bon mot de passe.
  Attendu : « Cette adresse e-mail est déjà utilisée par un autre compte. »
- [ ] **K6. E-mail OK.** Une nouvelle adresse + bon mot de passe : « Informations enregistrées. » Se déconnecter et se reconnecter avec la nouvelle adresse.
- [ ] **K7. Ancien mot de passe faux.** Bloc « Mot de passe » : mauvais mot de passe actuel.
  Attendu : « Le mot de passe actuel est incorrect. »
- [ ] **K8. Même mot de passe.** Mot de passe actuel correct, et le même comme nouveau. Avec `test` (4 caractères), c'est « au moins 8 caractères » qui sort : faire d'abord K9, puis K8 avec le nouveau mot de passe.
  Attendu : « Le nouveau mot de passe doit être différent de l'ancien. »
- [ ] **K9. Réussite.** Nouveau mot de passe valide, confirmé.
  Attendu : « Mot de passe modifié. » ; la session reste ouverte ; à la reconnexion, seul le nouveau mot de passe marche.

## L. Réservations récurrentes

- [ ] **L1. Demande.** En **enseignant**, « Réserver » → « Réservation récurrente » : Salle A101, chaque semaine, du lundi 01/02/2027 au 01/03/2027, 10:00–12:00, « Envoyer la demande récurrente ».
  Attendu : « Demande récurrente envoyée : 5 créneaux, en attente de validation par un gestionnaire. Elle compte pour une seule réservation dans votre quota. » Dans « Mes réservations » : la série dans « Mes réservations récurrentes », 5 créneaux « En attente », et « 1 sur 5 » dans le quota.
- [ ] **L2. Conflit.** Refaire la même demande.
  Attendu : « Vous avez déjà une réservation sur ce créneau. (créneau du 01/02/2027 10:00) », rien n'est créé.
- [ ] **L3. Trop de créneaux.** Tous les jours du 01/02/2027 au 28/02/2027.
  Attendu : « Une réservation récurrente compte au plus 16 créneaux : rapprochez la date de fin. »
- [ ] **L4. Salle de TP.** En **étudiant**, la liste ne propose pas les salles de TP.
- [ ] **L5. Validation.** En **gestionnaire**, « Demandes » → « Demandes récurrentes » : la série de L1 avec « Valider la série ». La valider.
  Attendu : la série disparaît des demandes ; chez l'enseignant, les 5 créneaux sont « Validée ».
- [ ] **L6. Annulation.** En **enseignant**, « Annuler la série ».
  Attendu : les créneaux passent en « Annulée » (sauf ceux qui commencent dans moins de 24 h) et le quota revient à « 0 sur 5 ».

## I. Base de données arrêtée (supprimé)

Il n'y a plus de base de données à arrêter : les données sont dans un fichier JSON lu par l'application. La page « Le service ne répond pas » existe toujours pour une erreur imprévue du serveur.

## Messages non déclenchables depuis l'interface

Ces messages existent comme filet de sécurité côté serveur ; l'interface empêche d'y arriver. Ils sont couverts par les tests automatiques :

| Message | Pourquoi l'interface l'empêche | Test |
|---|---|---|
| « Les heures doivent être en minutes entières » | Le champ heure n'accepte que HH:MM ; une heure avec secondes est refusée plus tôt (« L'heure est invalide ») | `timeRange.test.ts` (C1 whole minutes) |
| « Vous ne pouvez annuler que vos propres réservations. » | Seules ses propres réservations sont affichées | `reservations.test.ts` (R4 NOT_OWNER) |
| « Un gestionnaire ne peut pas faire de réservation. » | Les pages de réservation renvoient le gestionnaire en 403 (B2) | `reservations.test.ts`, `access.test.ts` |
| « Seul un gestionnaire peut faire cette action. » | Les pages gestionnaire renvoient les autres rôles en 403 (B1) | `manager.test.ts` (Roles) |
