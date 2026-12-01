# Journal de bord — Bookademy

## Fonctionne / Ne fonctionne pas / Reste à faire

### Fonctionne
- Étape 1.1 : projet Next.js 16 + TypeScript 7 strict initialisé ; `npm test` (1 test d'exemple) et `npm run build` passent.
- Étape 1.2 : migrations 001 à 007, triggers d'historique, seed et script de migration. Testés par l'IA sur MySQL 8.0.46 (pas 9.7.4, voir « Ne fonctionne pas ») : migrations et seed OK, script idempotent, UPDATE/DELETE sur `reservation_events` refusés (erreur 1644), TRUNCATE refusé à l'utilisateur applicatif, contraintes CHECK et FK OK.

- Étape 1.3 (phase rouge) : 114 tests unitaires écrits pour R1–R4, R6, R7, C1–C3 et les cas limites de date ; ils échouaient tous (« Not implemented »), comme attendu en TDD.
- Étape 1.3 (phase verte) : fonctions pures de `src/domain/` implémentées sans librairie ; 115/115 tests passent, quel que soit le fuseau horaire de la machine (testé avec TZ=UTC, Europe/Paris, America/New_York, Asia/Tokyo). Aucun test modifié.

### Ne fonctionne pas
- Non vérifié par l'IA : `docker compose up` avec l'image MySQL 9.7.4 (Docker Hub inaccessible depuis l'environnement de l'IA). À vérifier par l'utilisateur.

### Reste à faire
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

Décisions de l'étape 1.2 :

| # | Décision | Raison |
|---|---|---|
| D11 | Migrations appliquées par un script Node sans dépendance (`scripts/migrate.mts`) + table `schema_migrations` | Rejouable sans supprimer le volume ; réutilisable pour la base de test |
| D12 | Image MySQL 9.7.4 LTS | Dernière LTS (annonce Oracle d'octobre 2026) |

Choix techniques de l'étape 1.3 :
- Les fonctions de règle renvoient `{ ok: true }` ou `{ ok: false, code, message }`. Les tests vérifient le `code` (stable), pas le texte du message (qui pourra être retouché à l'étape 1.7).
- Phase rouge avec des fonctions vides qui lèvent « Not implemented » : les tests compilent (`tsc` OK) et chaque test échoue individuellement, au lieu d'un seul échec d'import.
- `now` est toujours passé en paramètre : les tests contrôlent l'heure.
- Les dates des tests de changement d'heure sont en 2027 (28 mars et 31 octobre 2027).
- R7 : un début égal à maintenant compte comme « passé » (validation refusée).
- Conversion Paris → UTC sans librairie : on essaie les deux décalages possibles de Paris (+2h puis +1h) et on garde ceux qui, relus avec `Intl.DateTimeFormat` (fuseau Europe/Paris), redonnent la même heure. Aucun résultat = heure inexistante ; deux résultats = heure en double, on garde le premier (heure d'été). Limite connue : valable tant que Paris n'utilise que +1h/+2h (vrai depuis 1976).
- Messages d'erreur en français regroupés dans `src/domain/errors.ts` (un message par code).

Choix techniques de l'étape 1.2 :
- Utilisateur applicatif `bookademy_app` limité à SELECT/INSERT/UPDATE/DELETE : sans le droit DROP, il ne peut pas faire `TRUNCATE`, qui contourne les triggers. Les migrations tournent en `root`.
- `allowPublicKeyRetrieval` activé uniquement si `DB_HOST` vaut `127.0.0.1` ou `localhost` : mysql2 3.26 le refuse par défaut et MySQL 9 n'a plus `mysql_native_password`. Acceptable en local, à revoir pour une mise en ligne.
- Triggers en une seule instruction `SIGNAL` (pas de `BEGIN … END`), pour pouvoir les exécuter sans `DELIMITER`.
- Bases créées en `utf8mb4` / `utf8mb4_0900_ai_ci`.
- Conséquence pour la suite : on ne peut pas vider `reservation_events` ; les tests d'intégration devront recréer la base de test (en root) plutôt que supprimer des lignes. À proposer à l'étape 1.5.

Choix techniques de l'étape 1.1 :
- TypeScript 7.0.2 conservé : `next build` et `tsc --noEmit` fonctionnent avec (vérifié).
- Config Vitest en `vitest.config.mts` pour éviter l'avertissement « ESM syntax in a file loaded as CommonJS ».

## Erreurs de l'IA et corrections

| Étape | Ce qui s'est passé | Correction |
|---|---|---|
| 1.2 | Le compte rendu donnait des commandes de vérification mais oubliait les commandes pour faire tourner l'app (ex. démarrage de Docker), l'utilisateur a dû deviner | Chaque fin d'étape contient désormais une section « Commandes à taper » complète, dans l'ordre |
| 1.2 | Première version du script de migration : connexion refusée par mysql2 (« caching_sha2_password … RSA public key … disabled by default ») | Ajout de `allowPublicKeyRetrieval` limité à l'hôte local |
| 1.1 | Première config Vitest nommée `vitest.config.ts` : Vite affichait un avertissement (syntaxe ESM chargée en CommonJS) | Renommée en `vitest.config.mts` |
