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

- MySQL 9.7.4 LTS dans Docker (service `db`, conteneur `bookademy-db`), démarré en UTC (`--default-time-zone=+00:00`).
- Au **premier** démarrage du volume, `db/docker/01_create_databases_and_app_user.sh` crée :
  - les bases `reservations_db` (développement) et `reservations_test_db` (tests d'intégration) ;
  - l'utilisateur de l'application `bookademy_app`, limité à `SELECT, INSERT, UPDATE, DELETE` sur ces deux bases.
- `scripts/migrate.mts` (exécuté directement par Node, sans dépendance) applique dans l'ordre les fichiers de `db/migrations/` (et de `db/seed/` avec `--seed`) et note chaque fichier appliqué dans la table `schema_migrations`. Relancer la commande n'applique que les nouveaux fichiers.
- Le script de migration se connecte en `root` ; l'application, elle, utilisera `bookademy_app`.

| Commande | Rôle |
|---|---|
| `npm run db:up` | démarre MySQL (`docker compose up -d --wait db`) |
| `npm run db:migrate` | migrations sur `reservations_db` |
| `npm run db:seed` | migrations + seed sur `reservations_db` |
| `npm run db:migrate:test` | migrations sur `reservations_test_db` (jamais de seed) |

### Tests d'intégration

`npm run test:integration` supprime puis recrée **uniquement** la base `reservations_test_db` (connexion root), applique les migrations, puis lance les tests avec l'utilisateur `bookademy_app`. Par sécurité, le lancement est refusé si `DB_TEST_NAME` ne contient pas « test » ou est égal à `DB_NAME`. Chaque test crée ses propres utilisateurs (e-mails uniques).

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
db/docker/          script d'initialisation de MySQL (bases + utilisateur applicatif)
scripts/            script de migration
tests/unit/         tests Vitest des fonctions pures
tests/integration/  tests Vitest contre la base MySQL de test (Docker)
```

Documentation complémentaire : `CLAUDE.md` (contexte complet pour un agent) et `JOURNAL.md` (suivi, décisions, erreurs corrigées).
