# Journal de bord — Bookademy

## Fonctionne / Ne fonctionne pas / Reste à faire

### Fonctionne
- Étape 1.1 : projet Next.js 16 + TypeScript 7 strict initialisé ; `npm test` (1 test d'exemple) et `npm run build` passent.
- Étape 1.2 : migrations 001 à 007, triggers d'historique, seed et script de migration. Testés par l'IA sur MySQL 8.0.46 (pas 9.7.4, voir « Ne fonctionne pas ») : migrations et seed OK, script idempotent, UPDATE/DELETE sur `reservation_events` refusés (erreur 1644), TRUNCATE refusé à l'utilisateur applicatif, contraintes CHECK et FK OK.

- Étape 1.3 (phase rouge) : 114 tests unitaires écrits pour R1–R4, R6, R7, C1–C3 et les cas limites de date ; ils échouaient tous (« Not implemented »), comme attendu en TDD.
- Étape 1.3 (phase verte) : fonctions pures de `src/domain/` implémentées sans librairie ; 115/115 tests passent, quel que soit le fuseau horaire de la machine (testé avec TZ=UTC, Europe/Paris, America/New_York, Asia/Tokyo). Aucun test modifié.

- Étape 1.4 : authentification. Connexion (e-mail + mot de passe bcrypt), session en BDD (jeton haché SHA-256, 8h), cookie httpOnly, déconnexion, protection des pages par rôle, rôle relu en BDD à chaque requête. 16 tests d'intégration passent ; vérification HTTP manuelle de l'IA (`next start` + curl) : sans cookie → /login, étudiant sur page gestionnaire → /forbidden, gestionnaire sur /reservations → /forbidden, session expirée → /login.

- Étape 1.5 : réservations. Demande (transaction READ COMMITTED, verrous `FOR UPDATE` utilisateur puis ressource, R1/R2/R3/R6/C1/C2/C3, ligne d'historique), liste « Mes réservations », annulation (R4 + historique). 34 tests d'intégration passent (dont les 5 imposés). Preuve que les verrous comptent : sans `FOR UPDATE`, les 3 tests de concurrence échouent. Parcours complet testé par l'IA dans un vrai navigateur (Chrome piloté par script) : connexion, refus de page, demande, conflits, durée trop courte, heure inexistante, heure en double, annulation, déconnexion.

- Étape 1.6 : gestionnaire. Demandes en attente (valider/refuser, R7, historique), CRUD des ressources (création, modification limitée par D16, suppression physique si jamais réservée sinon désactivation, R6), historique complet filtrable (ressource, demandeur, action, période). Le rôle gestionnaire est revérifié dans chaque service, pas seulement sur la page. 127 tests unitaires (+11) et 55 tests d'intégration (+21) passent ; parcours testé dans un navigateur.

- Étape 1.7 : refonte visuelle complète (charte « emploi du temps » : en-tête bleu nuit, créneaux horaires surlignés en jaune, bloc date, indicateur de quota), page de connexion avec un emploi du temps illustré, page 403, page d'erreur quand la base est injoignable, bouton « Annuler » remplacé par une explication quand il reste moins de 24 h, scénario de test manuel `SCENARIO_TEST.md` (chaque message d'erreur). 129 tests unitaires et 55 tests d'intégration passent ; pages vérifiées par captures d'écran (bureau et mobile).

- Étape 1.8 (bonus) : export CSV de l'historique pour le gestionnaire (bouton « Exporter en CSV » sur la page Historique, mêmes filtres que la page, 10 000 lignes au plus). 135 tests unitaires et 60 tests d'intégration passent ; téléchargement vérifié dans un navigateur et refus sans session (HTTP 401) vérifié avec curl.

- Étape 2.1 : mot de passe oublié. Demande par e-mail (même message que l'adresse existe ou non), jeton aléatoire stocké haché (SHA-256), valable 5 minutes, utilisable une seule fois, une nouvelle demande remplace l'ancienne ; page de nouveau mot de passe ; envoi par nodemailer (relais SMTP Brevo). 145 tests unitaires (+10) et 70 tests d'intégration (+10) passent. Parcours complet vérifié dans un navigateur, y compris la réception du mail et l'ouverture du lien, avec un serveur SMTP de test local ; l'envoi réel via Brevo a été vérifié par l'utilisateur.

- Étape 2.2 : page « Mon profil » (accessible à tous les rôles depuis l'en-tête). Modification du prénom, du nom et de l'e-mail (changer d'e-mail demande le mot de passe actuel, e-mail unique) ; changement de mot de passe avec l'ancien, qui doit être correct. 153 tests unitaires (+8) et 80 tests d'intégration (+10) passent ; parcours testé dans un navigateur.

- Étape 2.3 : tests unitaires du mot de passe. Expiration du jeton (4 min 59 s accepté, 5 min pile refusé, 1 h refusé) et réutilisation refusée étaient déjà couverts ; ajout de `checkPasswordChange` (règle pure : ancien mot de passe faux refusé en premier, puis règles du nouveau, puis « différent de l'ancien ») avec 6 tests écrits avant le code (vus en échec). `changePassword` utilise maintenant cette règle ; les 10 tests d'intégration du profil passent sans modification. 159 tests unitaires et 80 tests d'intégration passent.

- Vérifié par l'utilisateur sur sa machine : MySQL 9.7.4 dans Docker, migrations et seed (après le correctif de la création des bases et de `bookademy_app` dans `scripts/migrate.mts`), connexion des trois comptes, et réception réelle du mail de réinitialisation via Brevo.

### Ne fonctionne pas
- En mode `npm run dev`, quand MySQL est arrêté, Next.js affiche son panneau d'erreur de développement par-dessus la page « Le service ne répond pas » (comportement normal de Next en développement ; en production seule la page s'affiche).
- Tous les tests de l'IA ont tourné sur MySQL 8.0.46 (Docker Hub inaccessible depuis son environnement) ; l'utilisateur fait tourner l'application sur MySQL 9.7.4.

### Reste à faire
- Étape finale (vérification complète, tableau de couverture, matière brute du bilan)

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

Décisions de l'étape 1.4 :

| # | Décision | Raison |
|---|---|---|
| D13 | Base de test recréée une fois par lancement des tests d'intégration (DROP + CREATE + migrations), chaque test crée ses propres données | Les triggers interdisent de vider `reservation_events` ; rapide |
| D14 | Logique d'auth dans une couche service testable (`src/server/auth/`) ; Server Actions et pages = fines enveloppes autour du cookie | `next/headers` ne fonctionne que dans une requête Next, pas dans Vitest |
| D15 | `npm test` = tests unitaires seulement ; `npm run test:integration` à part | `npm test` doit marcher sans Docker |

Décisions de la grande étape 2 :

| # | Décision | Raison |
|---|---|---|
| D19 | Nouvelle dépendance `nodemailer` 10.6.2 (elle fournit ses propres types), identifiants uniquement dans `.env` | Le mail doit arriver dans une vraie boîte ; choix de l'utilisateur |
| D24 | Envoi par le relais SMTP de **Brevo** (gratuit, 300 mails/jour, toutes adresses, expéditeur = adresse validée par un clic) ; configuration SMTP générique (`SMTP_PASSWORD`, `MAIL_FROM` séparé de l'identifiant) | Gmail : Google a refusé de créer le mot de passe d'application. Resend : sans domaine vérifié, n'envoie qu'à l'adresse du compte Resend (erreur 550), alors que l'objectif est d'écrire à toutes les adresses. Brevo : le champ « organisation » est un simple texte. Choix de l'utilisateur |
| D20 | Le mail part vers l'adresse saisie, seulement si un compte existe pour elle ; l'expéditeur est le Gmail configuré | Choix de l'utilisateur |
| D21 | Profil : nom, prénom et e-mail modifiables (e-mail unique) | Choix de l'utilisateur |
| D22 | Nouveau mot de passe : 8 caractères minimum, 72 octets maximum (limite bcrypt), différent de l'ancien, avec confirmation | Choix de l'utilisateur (cas non prévu) |
| D23 | Les sessions déjà ouvertes restent valides après une réinitialisation ou un changement de mot de passe | Choix de l'utilisateur (cas non prévu) |

Choix techniques de l'étape 2.1 :
- Migration `008_create_password_reset_tokens.sql` (table prévue au plan de l'étape 0).
- Règles pures dans `src/domain/passwordReset.ts` (expiration, usage unique, longueur et confirmation du mot de passe), écrites après leurs tests unitaires.
- Jeton : mêmes fonctions que la session (`src/server/auth/tokens.ts` : 32 octets aléatoires, SHA-256 en base). Le lien est `APP_BASE_URL/reset-password?token=…` ; la page ne transmet pas l'adresse aux autres sites (`referrer: no-referrer`).
- Réinitialisation dans une transaction avec `SELECT … FOR UPDATE` sur le jeton : deux clics simultanés ne peuvent pas l'utiliser deux fois.
- Le mail est envoyé après la réponse (`after()` de Next) : la page répond aussi vite que l'adresse existe ou non, et une panne SMTP ne bloque pas l'utilisateur (l'erreur est écrite dans le terminal du serveur).
- Le service ne dépend pas de l'envoi : `createPasswordResetRequest` renvoie le mail à envoyer, ce qui permet de le tester sans envoyer de vrai mail.

Choix techniques de l'étape 2.3 :
- La vérification bcrypt de l'ancien mot de passe reste côté serveur (calcul), mais la **décision** est une règle pure (`checkPasswordChange`) qui reçoit le résultat : c'est elle qui est testée unitairement, sans base de données.
- Nouvel ordre des contrôles du changement de mot de passe : ancien mot de passe d'abord (un mot de passe actuel faux est toujours signalé en premier).

Choix techniques de l'étape 2.2 :
- Règles pures dans `src/domain/profile.ts` (`checkProfileInput`, `isEmailChange`), écrites après leurs tests unitaires.
- Changer d'e-mail demande le mot de passe actuel (l'e-mail sert à se connecter et à recevoir le lien de réinitialisation : sans cette protection, quelqu'un qui trouve une session ouverte pourrait s'approprier le compte). Le champ n'apparaît que si l'e-mail change.
- E-mails enregistrés en minuscules et sans espaces ; doublon détecté par la contrainte UNIQUE (`EMAIL_TAKEN`).
- `changePassword` : verrou sur la ligne de l'utilisateur, vérification de l'ancien mot de passe avec bcrypt, puis règles D22. Les sessions restent ouvertes (D23).
- Le rôle n'est pas dans le formulaire et n'est jamais lu depuis le formulaire : il reste modifiable uniquement en SQL (D2).
- Lien « mon profil » sur le nom dans l'en-tête.

Décisions de l'étape 1.8 :

| # | Décision | Raison |
|---|---|---|
| D17 | Export par une Route Handler Next.js (`GET /manager/history/export`), dans le même projet | Un téléchargement de fichier se fait mal avec une Server Action ; ce n'est pas une API séparée |
| D18 | CSV « compatible Excel FR » : séparateur `;`, UTF-8 avec BOM, fins de ligne CRLF | S'ouvre directement avec les accents dans Excel / Numbers en français |

Choix techniques de l'étape 1.8 :
- `src/domain/csv.ts` : échappement (guillemets, `;`, retours à la ligne) et protection contre l'injection de formules (une cellule qui commence par `=`, `+`, `-`, `@` est préfixée par `'`), avec tests unitaires.
- `src/server/manager/historyFilters.ts` : lecture des filtres partagée entre la page et l'export (mêmes règles).
- `src/server/manager/historyExport.ts` : `exportHistory(token, filtres, now)` testable sans Next ; la route ne fait que lire le cookie et renvoyer la réponse. Rôle gestionnaire revérifié en base : 401 sans session, 403 pour un autre rôle.
- Nom du fichier : `historique-bookademy-AAAA-MM-JJ.csv` (date de Paris), en-tête `Cache-Control: no-store`.

Choix techniques de l'étape 1.7 :
- Charte : bleu nuit `#172338` (texte, en-tête), fond gris-bleu froid `#F2F4F7`, vert sarcelle `#0F6B63` pour les actions, jaune surligneur `#FFD54D` réservé aux créneaux horaires (l'élément marquant) et au focus clavier. Police système Avenir Next sur Mac (aucun téléchargement, aucune dépendance), chiffres tabulaires pour les heures.
- Composants partagés : `SlotTime` (créneau surligné, « fin le … » si on passe minuit), `DateBlock`, `ReservationRow` (utilisé par l'étudiant/enseignant et par le gestionnaire), `PageHeading`, `NavLinks` (lien actif), `FormMessage`. Classes globales de boutons `.btn`, `.btn-primary`, `.btn-quiet`, `.btn-danger`, `.btn-approve`, `.btn-small` dans `globals.css`.
- « Mes réservations » : séparées en « À venir » et « Terminées, refusées ou annulées », avec un indicateur « x sur quota ». Le bouton « Annuler » n'apparaît que si `checkCanCancel` l'autorise ; sinon, à moins de 24 h, une phrase l'explique (le serveur revérifie toujours).
- Page « Réserver » : rappel des règles adapté au rôle (quota, salles de TP, durée, validation, 24 h).
- `src/app/error.tsx` : page d'erreur lisible (base injoignable) avec bouton « Réessayer ».
- Ajout de `formatParisDay` et `isSameParisDay` (domaine, avec tests unitaires).
- Accessibilité : focus clavier visible (contour jaune), cibles de 44 px, `aria-current` sur le lien actif, mouvements réduits respectés, mise en page testée à 390 px de large.

Décisions de l'étape 1.6 :

| # | Décision | Raison |
|---|---|---|
| D16 | Une ressource qui a des réservations actives (en attente ou validées, pas encore terminées) ne peut changer ni de type, ni de « salle de TP », ni de « validation requise » ; seul son nom reste modifiable | Choix de l'utilisateur : éviter que des réservations existantes ne respectent plus les règles de leur ressource |

Choix techniques de l'étape 1.6 :
- Règles pures dans `src/domain/resources.ts` (`checkResourceInput`, `checkResourceEdit`, `getRemovalMode`) avec tests unitaires.
- « Jamais réservée » = aucune ligne dans `reservations`, quel que soit le statut (une réservation annulée a un historique, donc la ressource est désactivée, pas supprimée).
- Un seul bouton « Supprimer ou désactiver » : le serveur choisit selon R6 et redirige vers la liste avec le message correspondant.
- Valider/Refuser : `SELECT … FOR UPDATE` sur la réservation, R7, mise à jour + ligne d'historique dans la même transaction. Le bouton « Valider » est masqué quand le début est passé, mais le serveur refuse de toute façon.
- Suppression/désactivation : verrou sur la ressource, comme `createReservation`, pour qu'une demande et une suppression simultanées ne se croisent pas.
- Historique : filtres en paramètres d'URL (formulaire GET), dates du filtre en heure de Paris (jour « au » inclus), 500 lignes les plus récentes.
- Navigation dans l'en-tête selon le rôle.

Choix techniques de l'étape 1.5 :
- Service `createReservation` : contrôles purs d'abord (C1, C2) sans toucher la base, puis transaction : verrou utilisateur, verrou ressource, lecture des réservations actives de l'utilisateur et des chevauchements de la ressource, application des règles du domaine, insertion + historique. Une règle refusée → rollback, rien n'est écrit.
- Ordre des contrôles : R6 (droit de réserver), R3 (quota), C3 (créneau de l'utilisateur), R1 (créneau de la ressource).
- `withTransaction()` (src/server/transaction.ts) : READ COMMITTED + commit/rollback/release au même endroit.
- Formulaire : date et heure de début, date et heure de fin (une réservation peut passer minuit) ; la date de fin suit la date de début tant qu'on ne la change pas. Message d'information si une heure existe deux fois.
- Liste des ressources filtrée selon le rôle (pas de salles de TP pour un étudiant), mais le serveur revérifie quand même (R6).
- Ajout de `formatParisForDisplay` (JJ/MM/AAAA HH:MM) avec son test unitaire.
- Script d'initialisation Docker supprimé : Docker ne crée plus que `root`, et `scripts/migrate.mts` crée/resynchronise les bases et `bookademy_app` à chaque lancement (noms vérifiés : lettres, chiffres, `_` uniquement).

Choix techniques de l'étape 1.4 :
- Pool mysql2 unique, gardé dans `globalThis` pour ne pas recréer des connexions à chaque rechargement en développement.
- Jeton : 32 octets aléatoires (`randomBytes`), en base64url dans le cookie, SHA-256 en base. Cookie `bookademy_session` : httpOnly, SameSite=Lax, Secure en production, expiration = celle de la session.
- E-mail inconnu : on compare quand même le mot de passe à un faux hash bcrypt (même coût 12), pour que le temps de réponse ne révèle pas si l'e-mail existe. Message identique dans les deux cas.
- Mot de passe limité à 72 caractères (limite de bcrypt), e-mail à 255.
- Les sessions expirées d'un utilisateur sont supprimées quand il se reconnecte.
- Contrôle d'accès dans chaque `page.tsx` via `requireRole()` (pas de middleware/proxy).
- Après connexion : gestionnaire → `/manager/requests`, étudiant/enseignant → `/reservations` (pages provisoires).
- Garde-fou des tests d'intégration : refus si `DB_TEST_NAME` ne contient pas « test » ou vaut `DB_NAME`.
- Libellés français des rôles et statuts dans `src/domain/labels.ts` (D1).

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
| 2.1 | Le premier choix d'envoi (Gmail + mot de passe d'application) n'a pas fonctionné : Google a renvoyé une erreur à la création du mot de passe d'application. L'IA n'avait pas prévu de solution de repli | Configuration SMTP rendue générique (D24) |
| 2.1 | Deuxième proposition (Brevo) mal expliquée : l'IA n'avait pas précisé que le champ « organisation » est un simple texte, l'utilisateur a cru qu'il fallait une vraie entreprise | Passage temporaire à Resend |
| 2.1 | Troisième proposition (Resend sans domaine) : l'IA avait signalé la limite (envoi seulement à l'adresse du compte Resend) mais n'avait pas demandé l'objectif réel (écrire à toutes les adresses). Erreur 550 au premier test | Retour à Brevo en expliquant le champ « organisation » ; aucun changement de code (configuration SMTP générique) |
| 1.7 | Sur la page Ressources, une cellule de tableau en `display: flex` décalait la bordure de la première ligne (vu sur capture d'écran) | Les étiquettes sont placées dans un `div` à l'intérieur de la cellule |
| 1.6 | Après une désactivation, le bloc « Supprimer » disparaissait avec son message de confirmation : l'utilisateur ne voyait aucun retour (repéré par l'IA pendant son test navigateur) | Redirection vers la liste des ressources avec un message, comme pour la suppression |
| 1.5 | Le premier correctif (script rendu non exécutable, mode 644) n'a pas suffi : l'image MySQL 9.7 affichait toujours « bad interpreter: Permission denied » sur le script monté depuis le Mac. L'IA avait affirmé la cause sans pouvoir la vérifier sur l'image réelle. | Suppression du script d'init Docker : `scripts/migrate.mts` crée maintenant les bases et `bookademy_app` (CREATE IF NOT EXISTS + ALTER USER + GRANT) avec les valeurs de `.env`. Testé sur une base vierge, puis avec un mot de passe désynchronisé (resynchronisé), puis connexion des 3 comptes dans un navigateur. |
| 1.2 → 1.5 | Vraie cause de « Access denied » puis de « ECONNREFUSED » : le script `db/docker/01_create_databases_and_app_user.sh` avait été rendu exécutable par l'IA. L'image MySQL tente alors de l'exécuter depuis le dossier monté et échoue (« /bin/bash: bad interpreter: Permission denied ») : ni bases ni `bookademy_app` créés, puis MySQL ne redémarre plus sur le volume à moitié initialisé. L'IA n'avait testé le script qu'en le lançant à la main avec `bash`, jamais via l'entrypoint de l'image Docker. | Script rendu non exécutable (mode 644, l'image le lit avec son propre bash) et `set -euo pipefail` retiré (il aurait modifié le shell de l'entrypoint) ; volume Docker recréé par l'utilisateur. |
| 1.4 | « Access denied » à la connexion chez l'utilisateur pour tous les comptes : l'IA n'avait testé qu'avec sa propre base, sans prévoir le cas d'un compte `bookademy_app` absent ou désynchronisé, ni de procédure de dépannage | Script d'init rendu rejouable (`ALTER USER`) + section « Dépannage » dans le README (à confirmer par l'utilisateur) |
| 1.4 | Le garde-fou des tests d'intégration bloquait les tests : `DB_NAME` était déjà remplacé par la base de test quand le fichier de setup se relançait dans le worker Vitest | Chargement de l'environnement de test rendu idempotent (indicateur `BOOKADEMY_TEST_ENV_LOADED`) |
| 1.2 | Le compte rendu donnait des commandes de vérification mais oubliait les commandes pour faire tourner l'app (ex. démarrage de Docker), l'utilisateur a dû deviner | Chaque fin d'étape contient désormais une section « Commandes à taper » complète, dans l'ordre |
| 1.2 | Première version du script de migration : connexion refusée par mysql2 (« caching_sha2_password … RSA public key … disabled by default ») | Ajout de `allowPublicKeyRetrieval` limité à l'hôte local |
| 1.1 | Première config Vitest nommée `vitest.config.ts` : Vite affichait un avertissement (syntaxe ESM chargée en CommonJS) | Renommée en `vitest.config.mts` |
