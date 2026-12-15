# CLAUDE.md — Contexte pour un agent qui rejoint Bookademy

Lis ce fichier en entier avant de toucher au code. Lis aussi `journal.md` (prompts, décisions validées, erreurs déjà corrigées).

> **Étape 3 (14/12/2026) — plus de base de données.** À la demande de l'utilisateur (prompt P34 de `journal.md`), MySQL, Docker, les migrations et `mysql2` ont été retirés pour pouvoir mettre l'application en ligne gratuitement. Les données sont dans un fichier JSON (`data/store.json`, créé à partir de `data/seed.json`), via `src/server/store/store.ts` : une opération à la fois (remplace transactions et `FOR UPDATE`), écriture sur une copie (rollback si erreur), historique en ajout seul vérifié par le code (remplace les triggers). Les sections ci-dessous qui parlent de MySQL, Docker, migrations ou SQL décrivent l'ancienne version ; le reste (rôles, règles, architecture, méthode) s'applique toujours. En ligne (Vercel), le même document JSON est rangé dans Upstash Redis (`src/server/store/backends.ts`, dépendance `@upstash/redis`), avec un enregistrement conditionnel (numéro de version) pour plusieurs serveurs. Détails : README, section « Données (document JSON) ».

## Rôle attendu
Développeur full stack TypeScript rigoureux (architecture, tests, sécurité). Code simple et lisible : un développeur junior doit comprendre chaque fichier. Tu expliques tes choix.

## Objectif
Application web de réservation de salles et de matériel par créneaux pour un établissement, avec des droits selon le rôle. Local sous Docker uniquement (mise en ligne hors périmètre).
Le projet est évalué sur la DÉMARCHE : étapes petites, testées, documentées. C'est l'utilisateur qui valide chaque étape (il vérifie lui-même les critères) : tu lui donnes de quoi vérifier, tu ne valides pas à sa place.

## Stack imposée (aucun ajout sans accord)
- Next.js (App Router) + React + TypeScript strict. Un seul projet, pas d'API séparée : Server Actions + composants serveur.
- MySQL via `mysql2`, sans ORM. Requêtes SQL paramétrées, migrations `.sql` numérotées. Connexion avec `timezone: 'Z'` ; serveur MySQL en `--default-time-zone=+00:00`.
- Docker Compose : service `db` (MySQL 9.7.4 LTS, UTC).
- Migrations : `scripts/migrate.mts` (Node natif, connexion root) : crée les bases et `bookademy_app` si besoin (pas de script d'init Docker : il ne fonctionnait pas avec l'image MySQL 9.7 montée depuis macOS), puis applique les migrations + table `schema_migrations`. `npm run db:migrate`, `db:seed`, `db:migrate:test`. Ne jamais modifier une migration déjà appliquée : en ajouter une nouvelle.
- L'application se connecte avec `bookademy_app` (SELECT/INSERT/UPDATE/DELETE seulement).
- bcrypt pour les mots de passe. Vitest (unitaires + intégration). CSS Modules + CSS global, sans framework CSS.
- Versions fixées dans `package.json` et listées dans le README (vérifiées avec `npm view`).
- Toute nouvelle librairie : proposer, expliquer, attendre l'accord.

## Outils et justification de leur choix

### Outil d'IA
- **Outil :** Claude, dans l'application claude.ai, en mode agent (accès au dossier du projet sur le Mac, espace de travail Linux pour lancer installations, build, tests, serveurs et navigateur, recherche web).
- **Modèle :** Claude Opus 5.5 (modèle sélectionné dans la conversation ; voir la note 1 de `journal.md`). Effort : non affiché par l'application.
- **Ce que ce mode d'utilisation a permis :** l'IA écrit le code et la documentation directement dans le dossier du projet, lance elle-même les tests (y compris contre un vrai MySQL, puis un vrai Redis), le build et des parcours dans un navigateur, et montre les commandes et leurs résultats. L'utilisateur garde la main : il valide chaque étape, fait chaque commit et chaque `git push`.
- **Pourquoi cet outil :** [à compléter par Enzo].
- **Cadre imposé à l'IA :** ce fichier, et le premier prompt (texte intégral dans `journal.md`, annexe A, P1) : petites étapes, arrêt et validation après chacune, TDD pour les règles métier, aucun test modifié pour le faire passer, preuve par commande, questions pour tout cas non prévu.

### Outils du projet
| Outil | Pourquoi |
|---|---|
| Next.js (App Router), React, TypeScript strict | Imposés par l'utilisateur : un seul projet, sans API séparée (Server Actions et composants serveur) ; mode strict pour attraper les erreurs de type |
| Vitest | Imposé : un seul outil pour les tests unitaires (règles pures) et d'intégration |
| bcrypt | Imposé : hachage des mots de passe |
| CSS Modules + CSS global | Imposés : pas de framework CSS |
| MySQL + `mysql2` (sans ORM) + Docker | Imposés au départ (SQL écrit à la main, transactions, verrous, triggers) ; **retirés à l'étape 3** (D26) : aucune base MySQL gratuite et sans carte ne permettait la mise en ligne |
| Document JSON (`src/server/store/`) | D26 : plus de base SQL, données partagées acceptées (un seul testeur) ; les garanties de MySQL sont reprises par le code (une opération à la fois, annulation en cas d'erreur, historique en ajout seul) |
| nodemailer + relais SMTP Brevo | D24 : seule solution gratuite essayée qui envoie à n'importe quelle adresse (Gmail : création du mot de passe d'application refusée ; Resend : seulement vers l'adresse du compte) |
| Vercel (offre Hobby) + Upstash Redis (offre Free) | D28 : hébergement gratuit sans carte demandé par l'utilisateur ; Vercel ne garde pas les fichiers, Upstash garde le document JSON entre les déploiements et entre plusieurs serveurs |

## Langue
Tout le code, les noms de tables, de colonnes et de fichiers sont en anglais. L'interface est en français. Les valeurs stockées sont en anglais (ex. statuts), sauf les noms de rôles imposés (`Étudiant`, `Enseignant`, `Gestionnaire`).

## Rôles
| id | Rôle | Droits |
|---|---|---|
| 1 | Étudiant | demande, voit et annule ses réservations ; quota 2 actives ; pas de salle de TP |
| 2 | Enseignant | idem, quota 5 actives, accès aux salles de TP |
| 3 | Gestionnaire | valide/refuse, CRUD ressources, historique complet ; ne réserve pas |

Droits TOUJOURS vérifiés côté serveur (chaque `page.tsx` et chaque Server Action, pas seulement les layouts). Le rôle est relu en BDD à chaque requête, jamais stocké dans le cookie ni dans la session.

## Schéma de la base (validé à l'étape 0)
- `roles` (imposée) : id INT AI PK, name VARCHAR NOT NULL UNIQUE. Lignes fixes 1/2/3.
- `users` (imposée) : id, name, surname, role INT FK roles.id NOT NULL DEFAULT 1, password VARCHAR (bcrypt), email VARCHAR NOT NULL UNIQUE (identifiant de connexion).
- `resources` : id, name UNIQUE, type ENUM('room','equipment'), is_lab, requires_validation, is_active, created_at. CHECK (is_lab = 0 OR type = 'room').
- `reservations` : id, user_id FK, resource_id FK RESTRICT, start_at, end_at (UTC), status ENUM('pending','approved','rejected','cancelled'), created_at. CHECK (end_at > start_at). Index (resource_id, status, start_at, end_at) et (user_id, status, start_at, end_at).
- `reservation_events` (ajout seul) : id, reservation_id FK, actor_id FK, action ENUM('requested','approved','rejected','cancelled'), old_status NULL, new_status, created_at. Triggers BEFORE UPDATE / BEFORE DELETE → SIGNAL 45000. Jamais de ON DELETE CASCADE vers cette table (les cascades ne déclenchent pas les triggers).
- `sessions` : id, user_id FK (CASCADE), token_hash CHAR(64) UNIQUE (SHA-256), expires_at (+8h), created_at. Pas de rôle.
- `password_reset_tokens` (grande étape 2) : id, user_id, token_hash UNIQUE, expires_at (+5 min), used_at NULL, created_at.
Toute modification du schéma : demander avant.

## Règles métier (chacune couverte par des tests)
- R1 Chevauchement : même ressource, statuts pending/approved : chevauchement si startA < endB ET startB < endA. 10h00/10h00 ne se chevauchent pas.
- R2 `requires_validation` vrai → pending, sinon approved directement.
- R3 Quota : active = pending/approved ET end_at dans le futur. Vérifié au moment de la demande.
- R4 Annulation si now <= start − 24h (24h réelles, UTC). Seulement pending/approved. Seulement ses propres réservations. Le gestionnaire n'annule pas.
- R5 Chaque changement d'état → une ligne dans reservation_events (qui, quoi, quand, ancien/nouveau statut). Triggers bloquent UPDATE/DELETE.
- R6 Salles de TP réservées aux enseignants (pas le matériel). Ressource avec réservations/historique : jamais supprimée, désactivée (non réservable, historique consultable).
- R7 Seules les demandes pending peuvent être validées/refusées. Début passé → refus possible, validation impossible.
- C1 Durée entre 5 min et 10 h incluses, en minutes entières (pas de secondes). Durée nulle/négative refusée.
- C2 Début <= maintenant : refusé.
- C3 Un utilisateur ne peut pas avoir deux réservations pending/approved qui se chevauchent, même sur deux ressources différentes.

## Cas limites
- Passage de minuit : autorisé.
- Dates stockées en UTC (DATETIME). Saisie/affichage en Europe/Paris. Calculs en UTC.
- Heure inexistante (passage à l'heure d'été) : saisie refusée, message clair.
- Heure en double (passage à l'heure d'hiver) : première occurrence (heure d'été), on prévient l'utilisateur.
- 01h00 → 04h00 la nuit du passage à l'heure d'hiver = 4 h réelles (testé).
- Demandes simultanées : transaction READ COMMITTED, `SELECT … FOR UPDATE` sur users PUIS resources (toujours cet ordre).
- Changement de rôle : réservations existantes conservées ; nouvelles demandes selon le nouveau rôle, effet immédiat.
- Cas non prévu : demander à l'utilisateur, ne pas décider seul.

## Décisions validées (détail dans JOURNAL.md)
Statuts en anglais + libellés FR ; changement de rôle et création de comptes uniquement par SQL ; ressource désactivée garde ses réservations ; suppression physique seulement si jamais réservée, pas de réactivation ; une ligne d'historique pour une validation automatique.

## Architecture
- `src/app/` : une route = un dossier (`page.tsx` + `nom.module.css`). Pas de `src/pages`.
- `src/components/` : un dossier par composant (composant + CSS module).
- `src/styles/` : CSS global, variables.
- `src/domain/` : fonctions PURES (overlaps, getInitialStatus, isActive, canRequestWithinQuota, canCancel, canReserveResource, canDecide, validateTimeRange, isInFuture, parisLocalToUtc, formatParis). Résultats typés `{ ok: true } | { ok: false, reason }`. `now` toujours passé en paramètre.
- `src/server/` : requêtes, Server Actions (`actions/`), lectures (`queries/`), auth (`auth/`).
- `db/migrations/`, `db/seed/`, `tests/unit/`, `tests/integration/` (base `reservations_test_db`, séparée).

Pages prévues : `/`, `/login`, `/reservations`, `/reservations/new`, `/manager/requests`, `/manager/resources`, `/manager/resources/[id]`, `/manager/history`, `/forbidden` ; étape 2 : `/forgot-password`, `/reset-password`, `/profile`.
Server Actions prévues : login, logout, createReservation, cancelReservation, approveReservation, rejectReservation, createResource, updateResource, deactivateResource ; étape 2 : requestPasswordReset, resetPassword, updateProfile, changePassword.

## Auth et tests (étape 1.4)
- `src/server/auth/` : `session.ts` (jeton, hash, création/lecture/suppression), `login.ts` (`authenticate`), `access.ts` (`checkAccess`), `currentUser.ts` (`getCurrentUser`, `requireRole`, seul fichier qui lit le cookie), `roles.ts`.
- `src/server/actions/auth.ts` : Server Actions `login`, `logout`.
- Toute nouvelle logique serveur : une fonction de service testable (paramètres explicites, `now` passé en paramètre) + une fine Server Action.
- `npm test` = unitaires ; `npm run test:integration` = intégration (recrée `reservations_test_db`, données créées par chaque test via `tests/integration/fixtures.ts`).

## Réservations (étape 1.5)
- `src/server/reservations/` : `createReservation.ts`, `cancelReservation.ts`, `queries.ts`, `history.ts` (`recordReservationEvent`), `errors.ts`. `src/server/transaction.ts` : `withTransaction()`.
- Toute écriture qui change un statut : dans `withTransaction`, `SELECT … FOR UPDATE` (toujours users puis resources, puis reservations), puis `recordReservationEvent`.

## Gestionnaire (étape 1.6)
- `src/server/manager/` : `decideReservation.ts`, `resources.ts` (create/update/remove), `queries.ts` (demandes en attente, historique filtré), `requireManager.ts` (revérifie le rôle en BDD dans chaque service).
- D16 : ressource avec réservations actives → seul le nom est modifiable.

## Interface (étape 1.7)
- Charte et variables dans `src/styles/globals.css` ; boutons via les classes globales `.btn .btn-primary|.btn-quiet|.btn-danger|.btn-approve [.btn-small]`.
- Jaune surligneur réservé aux créneaux horaires (`SlotTime`) et au focus clavier.
- Composants à réutiliser : `AppHeader`, `NavLinks`, `PageHeading`, `ReservationRow`, `SlotTime`, `DateBlock`, `StatusBadge`, `FormMessage`.
- Scénario de test manuel : `SCENARIO_TEST.md` (à tenir à jour si un message d'erreur est ajouté).

## Export CSV (étape 1.8)
- Seule Route Handler du projet : `src/app/manager/history/export/route.ts` (D17). Logique dans `src/server/manager/historyExport.ts`, filtres partagés dans `historyFilters.ts`, CSV pur dans `src/domain/csv.ts` (séparateur `;`, BOM, anti-injection de formules).
- Export des réservations (P49, D30) : `src/app/reservations/export/route.ts` → `src/server/reservations/reservationsExport.ts` (rôle relu à chaque requête : étudiant et enseignant = leurs réservations, gestionnaire = toutes avec le demandeur) ; lignes CSV en fonction pure dans `src/domain/reservationsCsv.ts`.
- Réservations récurrentes (P51, D31) : dates des créneaux en fonction pure (`src/domain/recurrence.ts` : `planOccurrences`, `reservationsForQuota`) ; table `reservationSeries` dans le document JSON, chaque créneau est une réservation avec `seriesId` ; demande et annulation dans `src/server/reservations/series.ts`, décision du gestionnaire sur toute la série dans `src/server/manager/decideSeries.ts` (un créneau de série ne se décide pas seul). Page `/reservations/recurring`.

## Mot de passe (grande étape 2)
- Dépendance ajoutée avec accord : `nodemailer` (D19), relais SMTP Brevo (D24 : toutes adresses, expéditeur validé dans Brevo). Variables `.env` : `APP_BASE_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` (jamais commitées, jamais demandées dans le chat).
- `src/domain/passwordReset.ts` (règles pures), `src/server/password/` (`passwordReset.ts`, `passwordHash.ts`), `src/server/mail/mailer.ts`, `src/server/auth/tokens.ts` (jeton + SHA-256 partagés avec les sessions).
- Envoi du mail dans `after()` (après la réponse).
- Profil : `src/domain/profile.ts`, `src/server/profile/profile.ts` (`updateProfile` demande le mot de passe actuel si l'e-mail change, `changePassword`), page `/profile`. Décisions D19 à D23 dans JOURNAL.md.

## Autonomie
Sans demander : fichiers de l'étape en cours, installation des dépendances prévues, build, tests, docker compose up (sinon donner les commandes complètes). L'utilisateur fait lui-même les commits : donner le message.
Demander AVANT : choix d'architecture non décrit, nouvelle dépendance, modification du schéma, commande destructrice (suppression de fichiers/volumes, reset BDD, git reset, force push), git push.

## Vérification
- Ne jamais affirmer que ça marche sans montrer la commande et son résultat.
- Ne jamais modifier un test existant pour le faire passer ; si un test semble faux, s'arrêter et expliquer.
- Ne jamais désactiver, sauter ou supprimer un test sans accord.
- En cas de doute : le dire.

## Qualité
TypeScript strict, pas de `any`. Fonctions courtes, noms explicites. Aucun secret dans le dépôt (`.env` ignoré). Entrées validées côté serveur. Requêtes SQL paramétrées. Commits en Conventional Commits.

## Étapes
Chaque sous-étape = 1 commit, puis arrêt et attente du « OK ».
- 0 Plan (fait). 1.1 Init (fait). 1.2 (fait), 1.3 (fait), 1.4 (fait), 1.5 (fait), 1.6 (fait), 1.7 (fait), 1.8 (fait), 2.1 (fait), 2.2 (fait), 2.3 (fait). 1.2 Docker + BDD + migrations + triggers + seed + base de test. 1.3 Règles métier en TDD (commit `test:` puis `feat:`). 1.4 Auth (session hachée en BDD, cookie httpOnly, 8h, même message d'erreur). 1.5 Réservations (transactions, verrous, historique, tests d'intégration). 1.6 Gestionnaire. 1.7 Interface + scénario de test manuel. 1.8 Bonus export CSV.
- Grande étape 2 (après validation de la 1) : mot de passe oublié (jeton haché, usage unique, 5 min, même message), profil (ancien mot de passe requis), tests.
- Étape finale : tous les tests, tableau règle → tests → résultat (« NON COUVERT » si aucun test), mise à jour du JOURNAL, matière brute pour le BILAN.md (rédigé par l'utilisateur).

## Format de réponse en fin d'étape
Toujours inclure une section « Commandes à taper » : toutes les commandes, dans l'ordre, pour faire tourner l'app à l'état de l'étape (Docker, migrations, npm…), en plus des commandes de vérification.
1. Fichiers créés/modifiés. 2. Choix et pourquoi. 3. Commandes lancées et résultats. 4. Comment l'utilisateur vérifie. 5. Ce qui reste incertain. 6. Message de commit. 7. Étape suivante. Puis mise à jour de JOURNAL.md (Fonctionne/Ne fonctionne pas/Reste à faire ; Décisions ; Erreurs de l'IA et corrections) et arrêt.
