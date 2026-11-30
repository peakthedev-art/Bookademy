# Bookademy

Application web de réservation de salles et de matériel par créneaux, avec des droits différents selon le rôle (Étudiant, Enseignant, Gestionnaire).

Projet unique Next.js (App Router) + TypeScript strict, sans API séparée : le code serveur passe par des Server Actions et des composants serveur. Base MySQL dans Docker.

## Prérequis

- Node.js 26 ou plus (`node -v`)
- npm
- Docker et Docker Compose (à partir de l'étape 1.2)

## Lancer le projet après un clone

```bash
git clone <url-du-depot> bookademy
cd bookademy
npm install
npm test          # tests unitaires (Vitest)
npm run build     # build de production
npm run dev       # serveur de développement sur http://localhost:3000
```

La base de données (Docker) et le fichier `.env` sont ajoutés à l'étape 1.2 : cette section sera complétée à ce moment-là.

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement |
| `npm run build` | build de production (inclut la vérification TypeScript) |
| `npm start` | lance le build de production |
| `npm run typecheck` | vérification TypeScript seule |
| `npm test` | lance tous les tests une fois |
| `npm run test:watch` | tests en mode surveillance |

## Versions (vérifiées avec `npm view <paquet> version` le 30/11/2026)

| Paquet | Version |
|---|---|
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
tests/unit/         tests Vitest des fonctions pures
tests/integration/  tests Vitest contre la base MySQL de test (Docker)
```

Documentation complémentaire : `CLAUDE.md` (contexte complet pour un agent) et `JOURNAL.md` (suivi, décisions, erreurs corrigées).
