# Journal de bord — Bookademy

## Fonctionne / Ne fonctionne pas / Reste à faire

### Fonctionne
- Étape 1.1 : projet Next.js 16 + TypeScript 7 strict initialisé ; `npm test` (1 test d'exemple) et `npm run build` passent.

### Ne fonctionne pas
- Rien de connu à ce stade.

### Reste à faire
- 1.2 Docker, BDD, migrations, triggers, seed, base de test
- 1.3 Règles métier en TDD
- 1.4 Authentification
- 1.5 Réservations
- 1.6 Gestionnaire
- 1.7 Interface
- 1.8 Bonus export CSV
- Grande étape 2 (mot de passe), étape finale

## Décisions

Décisions validées par l'utilisateur à l'étape 0 :

| # | Décision | Raison |
|---|---|---|
| D1 | Valeurs de statut en anglais (`pending`, `approved`, `rejected`, `cancelled`), libellés en français à l'affichage | Le code et la base sont en anglais ; l'interface est en français |
| D2 | Changement de rôle uniquement par SQL (pas de page) | Hors périmètre pour l'instant ; couvert par les tests d'intégration |
| D3 | Comptes créés uniquement par SQL / seed, pas d'inscription | Hors périmètre pour l'instant |
| D4 | Une ressource désactivée garde ses réservations ; les demandes en attente restent à valider ou refuser | Ne pas perdre de données, rester simple |
| D5 | Ressource jamais réservée : suppression physique ; sinon désactivation ; pas de réactivation | Application stricte de R6, sans ajout |
| D6 | C2 : une demande dont le début est <= maintenant est refusée | Pas de réservation dans le passé |
| D7 | Validation automatique (R2) : une seule ligne d'historique `requested`, `NULL → approved` | Un changement d'état = une ligne |
| D8 | C1 : durée de 5 min à 10 h incluses, en minutes entières (pas de secondes) | Choix de l'utilisateur |
| D9 | C3 : un utilisateur ne peut pas avoir deux réservations (`pending`/`approved`) qui se chevauchent, même sur deux ressources différentes | Choix de l'utilisateur |
| D10 | `UNIQUE` sur `roles.name` ; colonnes `created_at` dans les tables proposées | Validé par l'utilisateur |

Choix techniques de l'étape 0 (expliqués dans la réponse de l'étape 0) :
- Jeton de session : 32 octets aléatoires, haché en SHA-256 (`node:crypto`) pour pouvoir le retrouver par index ; bcrypt réservé aux mots de passe.
- MySQL démarré avec `--default-time-zone=+00:00` en plus de `timezone: 'Z'` dans mysql2.
- Transactions en `READ COMMITTED`, verrous `FOR UPDATE` toujours dans l'ordre utilisateur puis ressource.
- Contrôle des rôles dans chaque `page.tsx` et chaque Server Action (pas seulement dans les layouts).

Choix techniques de l'étape 1.1 :
- TypeScript 7.0.2 conservé : `next build` et `tsc --noEmit` fonctionnent avec (vérifié).
- Config Vitest en `vitest.config.mts` pour éviter l'avertissement « ESM syntax in a file loaded as CommonJS ».

## Erreurs de l'IA et corrections

| Étape | Ce qui s'est passé | Correction |
|---|---|---|
| 1.1 | Première config Vitest nommée `vitest.config.ts` : Vite affichait un avertissement (syntaxe ESM chargée en CommonJS) | Renommée en `vitest.config.mts` |
