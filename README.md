# Bookademy

Application web de réservation de salles et de matériel par créneaux, avec des droits différents selon le rôle (Étudiant, Enseignant, Gestionnaire).

Projet unique Next.js (App Router) + TypeScript strict, sans API séparée : le code serveur passe par des Server Actions et des composants serveur. Base MySQL dans Docker.

## Prérequis

- Node.js 26 ou plus (`node -v`)
- npm
- Docker et Docker Compose

## Lancer le projet après un clone

```bash
git clone <url-du-depot> bookademy
cd bookademy
npm install
cp .env.example .env      # puis changer les mots de passe dans .env
npm run db:up             # démarre MySQL et attend qu'il soit prêt
npm run db:seed           # migrations + données de test sur reservations_db
npm run db:migrate:test   # migrations sur la base de test reservations_test_db
npm test                  # tests unitaires (sans Docker)
npm run test:integration  # tests d'intégration (MySQL doit tourner)
npm run build             # build de production
npm run dev               # serveur de développement sur http://localhost:3000
```

Ensuite, ouvre http://localhost:3000 et connecte-toi avec un des comptes du seed (voir plus bas).

Si le port 3306 est déjà utilisé sur ta machine (autre MySQL), change `DB_PORT` dans `.env`.

## Base de données

- MySQL 9.7.4 LTS dans Docker (service `db`, conteneur `bookademy-db`), démarré en UTC (`--default-time-zone=+00:00`). Docker ne crée que le compte `root`.
- `scripts/migrate.mts` (exécuté directement par Node, sans dépendance) se connecte en `root` et, à chaque lancement :
  1. crée si besoin les bases `reservations_db` (développement) et `reservations_test_db` (tests d'intégration) ;
  2. crée si besoin l'utilisateur de l'application `bookademy_app`, lui remet le mot de passe de `.env`, et lui donne seulement `SELECT, INSERT, UPDATE, DELETE` sur ces deux bases ;
  3. applique dans l'ordre les fichiers de `db/migrations/` (et de `db/seed/` avec `--seed`) qui ne l'ont pas encore été, en les notant dans la table `schema_migrations`.
- Relancer la commande ne refait que ce qui manque.
- L'application, elle, se connecte avec `bookademy_app`.

| Commande | Rôle |
|---|---|
| `npm run db:up` | démarre MySQL (`docker compose up -d --wait db`) |
| `npm run db:migrate` | migrations sur `reservations_db` |
| `npm run db:seed` | migrations + seed sur `reservations_db` |
| `npm run db:migrate:test` | migrations sur `reservations_test_db` (jamais de seed) |

### Dépannage

- **« Access denied for user 'bookademy_app' »** : le mot de passe de `.env` a changé ou le compte manque. Relance `npm run db:migrate` (le script remet le compte d'aplomb).
- **« ECONNREFUSED 127.0.0.1:3306 »** : MySQL ne tourne pas. Lance `docker compose up -d --wait db` et regarde `docker compose logs db --tail 40`.
- **Port 3306 déjà pris** (`lsof -nP -iTCP:3306 -sTCP:LISTEN` affiche autre chose que Docker) : mets `DB_PORT=3307` dans `.env`, puis relance `docker compose up -d --wait db`.
- **Repartir de zéro** (⚠️ supprime toutes les données MySQL) : `docker compose down -v`, puis `docker compose up -d --wait db` et `npm run db:seed`.

### Tests d'intégration

`npm run test:integration` supprime puis recrée **uniquement** la base `reservations_test_db` (connexion root), applique les migrations, puis lance les tests avec l'utilisateur `bookademy_app`. Par sécurité, le lancement est refusé si `DB_TEST_NAME` ne contient pas « test » ou est égal à `DB_NAME`. Chaque test crée ses propres utilisateurs (e-mails uniques).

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

Le lien de réinitialisation n'est envoyé que si l'adresse saisie correspond à un compte Bookademy (page « Mon profil » : clic sur son nom dans l'en-tête, ou en SQL). Si rien n'arrive : regarder le terminal de `npm run dev` (ligne « Password reset e-mail could not be sent » suivie de la raison) et le dossier spam. Un mail envoyé depuis une adresse Gmail par un autre serveur que Google peut être classé en spam.

### Comptes du seed (développement uniquement)

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Étudiant | etudiant@bookademy.test | Etudiant123! |
| Enseignant | enseignant@bookademy.test | Enseignant123! |
| Gestionnaire | gestionnaire@bookademy.test | Gestionnaire123! |

### Ressources du seed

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
| `npm test` | tests unitaires (`tests/unit/`), sans base de données |
| `npm run test:integration` | tests d'intégration (`tests/integration/`) : recrée `reservations_test_db` puis lance les tests |
| `npm run test:watch` | tests unitaires en mode surveillance |

## Versions (vérifiées avec `npm view <paquet> version` le 30/11/2026)

| Paquet | Version |
|---|---|
| MySQL (image Docker) | 9.7.4 LTS |
| next | 16.4.6 |
| react / react-dom | 19.3.1 |
| typescript | 7.0.2 |
| vitest | 5.1.2 |
| mysql2 | 3.26.0 |
| bcrypt | 6.0.0 |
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
src/domain/         règles métier en fonctions pures (sans BDD)
src/server/         accès BDD, Server Actions, authentification, rôles
db/migrations/      fichiers .sql numérotés
db/seed/            données de test
scripts/            script de migration (bases, utilisateur applicatif, migrations, seed)
tests/unit/         tests Vitest des fonctions pures
tests/integration/  tests Vitest contre la base MySQL de test (Docker)
```

Scénario de test manuel (chaque message d'erreur) : `SCENARIO_TEST.md`.

Export CSV (gestionnaire) : bouton « Exporter en CSV » sur la page Historique, ou `GET /manager/history/export` avec les mêmes paramètres que la page (`resourceId`, `userId`, `action`, `from`, `to`). Séparateur `;`, UTF-8 avec BOM (ouverture directe dans Excel en français).

Documentation complémentaire : `CLAUDE.md` (contexte complet pour un agent) et `journal.md` (journal complet : une ligne par prompt, prompts mot pour mot, commits, décisions, erreurs corrigées, vérification finale).
