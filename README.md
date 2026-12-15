# Bookademy

Application web de réservation de salles et de matériel par créneaux, avec des droits différents selon le rôle (Étudiant, Enseignant, Gestionnaire).

Projet unique Next.js (App Router) + TypeScript strict, sans API séparée : le code serveur passe par des Server Actions et des composants serveur. **Pas de base de données SQL** : toutes les données forment un seul document JSON, gardé dans un fichier (`data/store.json`) en local et dans Upstash Redis une fois en ligne sur Vercel. Les mots de passe et les jetons y sont hachés.

## Prérequis

- Node.js 26 ou plus (`node -v`)
- npm

Docker et MySQL ne sont plus nécessaires.

## Lancer le projet après un clone

```bash
git clone <url-du-depot> bookademy
cd bookademy
npm install
cp .env.example .env      # puis remplir les identifiants Brevo (envoi des e-mails)
npm test                  # tests unitaires
npm run test:integration  # tests d'intégration (fichier JSON temporaire, rien à démarrer)
npm run build             # build de production
npm run dev               # serveur de développement sur http://localhost:3000
```

Ensuite, ouvre http://localhost:3000 et connecte-toi avec un des comptes de départ (voir plus bas).

## Données (document JSON)

- En local, au premier lancement, l'application copie `data/seed.json` (comptes et ressources de départ, commité) vers `data/store.json` (ignoré par Git), puis ne travaille plus que sur `data/store.json`.
- **Remettre les données à zéro** : arrêter le serveur, supprimer `data/store.json`, relancer.
- Le fichier contient les « tables » de l'ancien schéma : `roles`, `users`, `resources`, `reservations`, `reservationEvents`, `sessions`, `passwordResetTokens`, et le prochain identifiant de chacune (`nextIds`).
- Tout passe par `src/server/store/store.ts` :
  - une seule opération à la fois (file d'attente dans le serveur) : remplace les transactions et les `SELECT … FOR UPDATE` de MySQL. Les tests « deux demandes en même temps, une seule passe » le vérifient ;
  - chaque écriture travaille sur une copie : si elle échoue, rien n'est enregistré (comme un retour arrière de transaction) ;
  - le fichier est écrit d'un coup (fichier temporaire puis renommage), il n'est jamais à moitié écrit ;
  - l'historique `reservationEvents` est en ajout seul : toute écriture qui modifierait ou supprimerait une ligne existante est refusée (remplace les triggers MySQL).
- Hachage : mots de passe en bcrypt, jetons de session et de « mot de passe oublié » en SHA-256. Rien n'est stocké en clair.
- Variable facultative `DATA_FILE` pour changer l'emplacement du fichier.
- **En ligne (Vercel)**, le système de fichiers n'est pas conservé : si les variables `UPSTASH_REDIS_REST_URL` et `UPSTASH_REDIS_REST_TOKEN` (ou `KV_REST_API_URL` et `KV_REST_API_TOKEN`, créées par Vercel) existent, le même document JSON est rangé dans Upstash Redis (clé `bookademy:store`), avec un numéro de version (clé `bookademy:version`). Une Redis vide démarre à partir de `data/seed.json`.
- Plusieurs serveurs Vercel peuvent tourner en même temps : un enregistrement ne passe que si personne n'a enregistré depuis la lecture (petit script Lua exécuté par Redis, d'un seul bloc) ; sinon, l'opération est refaite sur les données à jour. Les règles (chevauchement, quota…) restent donc respectées entre serveurs.

### Tests d'intégration

`npm run test:integration` crée un fichier JSON vide dans le dossier temporaire du système, puis lance les tests sur ce fichier : `data/store.json` n'est jamais touché. Chaque test crée ses propres utilisateurs (e-mails uniques).

### Mise en ligne (Vercel + Upstash Redis, gratuits, sans carte bancaire)

1. Pousser le dépôt sur GitHub.
2. Sur https://vercel.com : « Sign Up » avec GitHub (offre Hobby, gratuite), puis « Add New… » → « Project » → importer le dépôt `Bookademy`. Vercel reconnaît Next.js : ne rien changer aux commandes.
3. Avant de cliquer sur « Deploy », ouvrir « Environment Variables » et ajouter `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` (mêmes valeurs que dans `.env`). Cliquer sur « Deploy ». Le site s'ouvre, mais la connexion échoue tant que l'étape 4 n'est pas faite (pas d'endroit où écrire).
4. Ajouter le stockage : dans le projet Vercel, onglet « Storage » → « Create Database » (ou « Browse Marketplace ») → **Upstash** → « Redis » → offre **Free** → nom `bookademy` → « Create », puis le relier au projet (« Connect Project »). Vercel ajoute tout seul les variables `KV_REST_API_URL` et `KV_REST_API_TOKEN`.
5. Ajouter la variable `APP_BASE_URL` avec l'adresse du site donnée par Vercel (par exemple `https://bookademy-xxxx.vercel.app`), utilisée dans les liens « mot de passe oublié ».
6. Onglet « Deployments » → sur le dernier déploiement, « … » → « Redeploy » (les variables ne sont prises en compte qu'au déploiement suivant).

Ensuite, chaque `git push` sur `main` redéploie le site. Les données restent dans Upstash entre les déploiements. **Remettre les données à zéro** : dans la console Upstash, supprimer les clés `bookademy:store` et `bookademy:version` (l'application repart alors de `data/seed.json`).

L'offre gratuite d'Upstash suffit largement pour un testeur (250 Mo et 500 000 commandes par mois ; une page en utilise 2 à 3).

### Envoi des e-mails (mot de passe oublié)

Les e-mails partent par le relais SMTP de **Brevo** : gratuit (300 mails par jour), sans carte bancaire, et vers **n'importe quelle adresse**. N'importe quel autre service SMTP fonctionne aussi : seules les variables changent.

1. Créer un compte gratuit sur https://www.brevo.com. Le champ « organisation / entreprise » est un simple texte : mettre son nom ou « Bookademy ».
2. **Valider l'adresse expéditrice** : menu « Expéditeurs, domaines et IP dédiées » → « Expéditeurs » → « Ajouter un expéditeur » → ton adresse (par exemple ton Gmail) → cliquer sur le lien (ou saisir le code) reçu par mail.
3. **Créer une clé SMTP** : menu « SMTP & API » → onglet « SMTP » → « Générer une nouvelle clé SMTP ». Noter aussi le **Login** affiché sur cette page (de la forme `xxxx@smtp-brevo.com`).
4. Dans `.env` (jamais commité), puis relancer `npm run dev` :

```
APP_BASE_URL=http://localhost:3000
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=le_login_affiché@smtp-brevo.com
SMTP_PASSWORD=la_clé_smtp
MAIL_FROM=adresse.validée.à.l.étape.2@gmail.com
```

Le port 587 négocie une connexion chiffrée (STARTTLS) ; le port 465 (SSL direct) fonctionne aussi.

Le lien de réinitialisation n'est envoyé que si l'adresse saisie correspond à un compte Bookademy (page « Mon profil » : clic sur son nom dans l'en-tête). Si rien n'arrive : regarder le terminal de `npm run dev` (ligne « Password reset e-mail could not be sent » suivie de la raison) et le dossier spam. Un mail envoyé depuis une adresse Gmail par un autre serveur que Google peut être classé en spam.

### Comptes de départ (`data/seed.json`)

| Rôle | Nom | E-mail | Mot de passe |
|---|---|---|---|
| Étudiant | Léa Martin | etudiant@gmail.com | test |
| Enseignant | Paul Durand | peakthedev@gmail.com | test |
| Gestionnaire | Claire Bernard | gestionnaire@gmail.com | test |

Le mot de passe `test` ne respecte pas la règle de 8 caractères : exception assumée pour les comptes de test (décision D25). La règle s'applique à tout changement de mot de passe dans l'application.

### Ressources de départ

| Ressource | Type | Salle de TP | Validation requise |
|---|---|---|---|
| Salle A101 | salle | non | non |
| Salle B202 | salle | non | oui |
| Salle TP Informatique | salle | oui | oui |
| Salle TP Électronique | salle | oui | non |
| Vidéoprojecteur 1 | matériel | non | non |
| Caméra 4K | matériel | non | oui |

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement |
| `npm run build` | build de production (inclut la vérification TypeScript) |
| `npm start` | lance le build de production |
| `npm run typecheck` | vérification TypeScript seule |
| `npm test` | tests unitaires (`tests/unit/`) |
| `npm run test:integration` | tests d'intégration (`tests/integration/`) sur un fichier JSON temporaire |
| `npm run test:watch` | tests unitaires en mode surveillance |

## Versions (vérifiées avec `npm view <paquet> version` le 30/11/2026)

| Paquet | Version |
|---|---|
| next | 16.4.6 |
| react / react-dom | 19.3.1 |
| typescript | 7.0.2 |
| vitest | 5.1.2 |
| bcrypt | 6.0.0 |
| nodemailer | 10.6.2 |
| @upstash/redis | 1.41.1 (ajouté le 14/12/2026) |
| @types/node | 26.6.11 |
| @types/react | 19.3.3 |
| @types/react-dom | 19.3.0 |
| @types/bcrypt | 6.0.0 |

Les versions sont fixées (sans `^`) dans `package.json`.

## Arborescence

```
src/app/            une route = un dossier (page.tsx + nom.module.css)
src/components/     composants réutilisables (un dossier par composant)
src/styles/         CSS global et variables
src/domain/         règles métier en fonctions pures (sans accès aux données)
src/server/         accès aux données (store/), Server Actions, authentification, rôles
data/seed.json      données de départ (comptes et ressources)
data/store.json     données de l'application en local (créé au lancement, ignoré par Git)
tests/unit/         tests Vitest des fonctions pures
tests/integration/  tests Vitest sur un fichier JSON temporaire
```

Scénario de test manuel (chaque message d'erreur) : `SCENARIO_TEST.md`.

Export CSV (gestionnaire) : bouton « Exporter en CSV » sur la page Historique, ou `GET /manager/history/export` avec les mêmes paramètres que la page (`resourceId`, `userId`, `action`, `from`, `to`). Séparateur `;`, UTF-8 avec BOM (ouverture directe dans Excel en français).

Export CSV des réservations (toute personne connectée) : bouton « Exporter mes réservations (CSV) » sur « Mes réservations » (étudiant, enseignant : leurs propres réservations), « Exporter toutes les réservations (CSV) » sur « Demandes » (gestionnaire : toutes les réservations, avec le demandeur, son e-mail et son rôle). Adresse directe : `GET /reservations/export`. Colonnes : n°, [demandeur, e-mail, rôle], ressource, type, salle de TP, date et heure de début, date et heure de fin, durée, statut, date de la demande. Heures de Paris.

Réservations récurrentes (étudiant, enseignant) : bouton « Réservation récurrente » (page `/reservations/recurring`). On choisit la ressource, la récurrence (tous les jours, chaque semaine, chaque mois), la date du premier créneau, la date de fin et l'horaire ; de 2 à 16 créneaux, en heure de Paris (le créneau reste à la même heure après un changement d'heure). La demande part toujours en attente et le gestionnaire valide ou refuse **toute la série** (page « Demandes », section « Demandes récurrentes »). Une série compte pour **une seule réservation** dans le quota. Si un seul créneau est déjà pris (ressource ou personne), toute la demande est refusée avec la date en conflit. La personne peut annuler toute la série ou un seul créneau (24 h avant chaque créneau).

Documentation complémentaire : `LIVRABLES.md` (les cinq livrables du cours et où les trouver), `CLAUDE.md` (contexte complet pour un agent, choix des outils), `BILAN.md` (bilan critique) et `journal.md` (journal complet : une ligne par prompt, prompts mot pour mot, commits, décisions, erreurs corrigées, vérification finale).
