<div align="center">

# 📘 Journal du projet Bookademy

**Application de réservation de salles et de matériel** · Next.js · TypeScript · MySQL · Docker

*Sujet 2 — Réservations, rôles et règles métier* · réalisé par **Enzo Bourgade** avec Claude

</div>

---

Ce journal retrace **chaque prompt** envoyé à l'IA, **chaque commit** et **chaque modification** du projet, du lundi 30/11/2026 (23 h 51) au lundi 14/12/2026. Heures de Paris. **Tout est commité et poussé** sur la branche `main`, y compris l'étape 3 : depuis le 14/12, l'application n'a plus de base de données SQL (données dans un document JSON, en fichier en local et dans Upstash Redis en ligne) et elle est déployée sur Vercel. Les cinq livrables du cours sont réunis dans [`LIVRABLES.md`](LIVRABLES.md).

| 💬 Prompts | 🧾 Commits | 🧪 Tests unitaires | 🔗 Tests d'intégration | ⏱️ Développement |
|:--:|:--:|:--:|:--:|:--:|
| **51** | **24** <sub>tous poussés</sub> | **177** ✅ | **105** ✅ | 01/12 12 h 05 → 14/12 15 h 22  |

**Sommaire** · [Tableau des prompts](#tableau) · [Bilan](#bilan) · [Commits](#commits) · [Annexe A : prompts mot pour mot](#annexe-a) · [Annexe B : journal de bord](#annexe-b)

**Lecture du verdict** · 🟢 Très bon · 🔵 Bon · 🟡 Moyen · 🟠 À améliorer · 🔴 Faible — chaque verdict porte sur **la façon de prompter** et donne sa raison.

<a id="tableau"></a>

## 📋 Tableau des prompts

<sub>Cliquer sur un numéro (P1, P2…) mène au texte intégral du prompt. CLAUDE.md, le fichier de contexte de l'agent, est à part.</sub>

| Auteur | Outil, modèle, effort | Ce que j'ai demandé | Verdict et raison | Jetons<br><sub>total estimé ³</sub> | Temps ⁴ | Commit |
|:--|:--|:--|:--|:--|:--|:--|
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P1](#p1)** · <sub>30/11 23:51</sub><br>Cahier des charges complet : rôle de l'IA, objectif, stack imposée, rôles, tables USERS/ROLES, règles R1–R7, cas limites, architecture, autonomie, règles de vérification, découpage en étapes 0 → finale, format de compte rendu. | 🟢 **Très bon**<br>Structuré, règles numérotées, critères de validation pour chaque étape, format de réponse imposé : l'IA peut avancer par petites étapes vérifiables. **Limites :** contradiction « tu fais les commits » / « je ferais le commit » ; mode d'envoi du mail non précisé ; aucune règle de mot de passe ; beaucoup de cas non prévus, d'où 10 questions à l'étape 0. | ≈ 4 200 | ≈ 6 min | — (étape 0 : plan sans code) |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P2](#p2)** · <sub>30/11 23:57</sub><br>Réponses aux 10 questions de l'étape 0 (statuts en anglais, rôles et comptes en SQL, début dans le passé refusé, durée 5 min à 10 h, pas de chevauchement pour un même utilisateur…). | 🔵 **Bon**<br>Réponse point par point, avec des valeurs chiffrées. **Limite :** « Selon ce qui est deja dit, sans plus » est ambigu ; l'IA a dû redemander confirmation. | ≈ 460 | ≈ 1 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P3](#p3)** · <sub>30/11 23:58</sub><br>« Oui tout est bon, OK » : valide les 3 confirmations et le plan. | 🔵 **Bon**<br>Validation explicite ; les trois points étaient listés par l'IA, pas besoin de les répéter. | ≈ 5 | ≈ 5 min | `0b564a0` (01/12 00:03) — étape 1.1, 20 fichiers, +3 102 lignes |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P4](#p4)** · <sub>01/12 09:02</sub><br>« OK », puis réponses aux questions : script Node pour les migrations, MySQL 9.7.4 LTS. | 🔵 **Bon**<br>Validation de l'étape et choix rapides (options recommandées). | ≈ 15 | ≈ 16 min | `a6ea3a9` (09:15) — étape 1.2, 17 fichiers, +345 / −11 |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P5](#p5)** · <sub>09:18</sub><br>« OK », et reproche : les commandes pour faire tourner l'app (docker compose) manquaient ; veut les commandes à taper, pas des commandes de vérification. | 🟢 **Très bon**<br>Retour précis et actionnable, devenu une règle permanente (section « Commandes à taper »). **Limite :** ce besoin aurait pu figurer dès P1. | ≈ 60 | ≈ 11 min | `71e3ce8` (09:28) — 1.3 phase rouge, 20 fichiers, +758 / −1 |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P6](#p6)** · <sub>09:29</sub><br>« OK » (phase rouge vue, passer au vert). | 🔵 **Bon**<br>Respect du TDD imposé : tests en échec vus avant le code. | ≈ 1 | ≈ 3 min | `de22d0f` (09:32) — 1.3 phase verte, 10 fichiers, +215 / −18 |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P7](#p7)** · <sub>09:32</sub><br>« OK », puis réponses : recréer la base de test à chaque lancement, couche service testable, `npm test` = unitaires seulement. | 🔵 **Bon**<br>Trois décisions d'architecture tranchées sans ambiguïté. | ≈ 20 | ≈ 10 min | `6293cf6` (09:42) — 1.4, 32 fichiers, +821 / −16 |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P8](#p8)** · <sub>09:42</sub><br>« En me connectant, rien ne fonctionne, j'ai Access denied pour tout le monde. Mais OK pour continuer » | 🔴 **Faible**<br>Valide une étape alors que l'application ne marche pas chez lui, contre sa propre règle « je vérifie avant de dire OK ». Aucun message complet ni log : l'IA a dû deviner (et s'est trompée sur la cause). | ≈ 25 | ≈ 11 min | `cd2a9cd` (10:18) — 1.5, 27 fichiers, +1 156 / −25 (commité après P14) |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P9](#p9)** · <sub>09:53</sub><br>Réclame les identifiants du seed et les commandes pour détruire Docker et tout refaire. | 🟡 **Moyen**<br>Reproche légitime (identifiants pas donnés visiblement) et demande claire. **Limite :** demande une commande destructrice sans diagnostic préalable ; la vraie cause n'était pas les données. | ≈ 40 | ≈ 1 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P10](#p10)** · <sub>09:54</sub><br>Capture d'écran « connect ECONNREFUSED 127.0.0.1:3306 » + le message d'erreur. | 🔵 **Bon**<br>Erreur exacte et pile d'appels : diagnostic immédiat (MySQL arrêté). | ≈ 1 610 | ≈ 1 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P11](#p11)** · <sub>09:55</sub><br>Sortie complète du terminal (`docker compose ps`, `up`, `logs`). | 🟢 **Très bon**<br>Log complet ; il contient la vraie cause (« bad interpreter: Permission denied »). | ≈ 1 350 | ≈ 2 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P12](#p12)** · <sub>09:57</sub><br>Capture d'écran seule (même erreur ECONNREFUSED, fenêtre Chrome « Enregistrer le mot de passe »), sans texte. | 🔴 **Faible**<br>Aucune information nouvelle ni sortie de commande : la capture ne dit pas ce qui a été fait. | ≈ 1 600 | ≈ 1 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P13](#p13)** · <sub>09:58</sub><br>Sortie complète du bloc de diagnostic demandé (droits, chmod, down -v, up, ps, logs). | 🟢 **Très bon**<br>Exactement les commandes demandées, sortie intégrale : a prouvé que le premier correctif de l'IA ne suffisait pas. | ≈ 1 480 | ≈ 8 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P14](#p14)** · <sub>10:06</sub><br>« Ca fonctionne, donc OK, etape suivante », puis réponse : interdire de modifier TP / type / validation d'une ressource qui a des réservations actives (D16). | 🔵 **Bon**<br>Validation après vérification réelle, décision métier claire. | ≈ 15 | ≈ 13 min | `249a397` (10:24) — 1.6, 34 fichiers, +1 771 / −17 |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P15](#p15)** · <sub>10:19</sub><br>« OK » (dépôt de l'étape 1.6). | 🔵 **Bon** | ≈ 1 | ≈ 4 min | (dépôt de `249a397`) |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P16](#p16)** · <sub>10:23</sub><br>« Je veux que ca soit visuellement encore plus beau, là ya rien » | 🟡 **Moyen**<br>Besoin réel, mais aucun critère (style, références, couleurs, priorités) : l'IA a choisi seule toute l'identité visuelle. | ≈ 15 | ≈ 15 min | `68497ff` (10:43) — 1.7, 56 fichiers, +1 697 / −574 |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P17](#p17)** · <sub>10:38</sub><br>« OK », puis réponses : Route Handler pour l'export, CSV compatible Excel FR. | 🔵 **Bon** | ≈ 15 | ≈ 6 min | `67b06b8` (10:46) — 1.8, 12 fichiers, +318 / −46 |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P18](#p18)** · <sub>10:44</sub><br>« OK » (dépôt de l'étape 1.8). | 🔵 **Bon** | ≈ 1 | ≈ 2 min | (dépôt de `67b06b8`) |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P19](#p19)** · <sub>10:46</sub><br>« OK », puis réponses : nodemailer + Gmail, profil = nom/prénom/e-mail, mot de passe 8 à 72 caractères, sessions laissées ouvertes ; texte libre : propose de donner son mot de passe Google à l'IA. | 🟡 **Moyen**<br>Décisions claires. **Risque :** proposer de donner un mot de passe dans le chat (l'IA a refusé et fait mettre la clé dans `.env`). | ≈ 60 | ≈ 27 min | `1e460a2` (11:20) — 2.1, 32 fichiers, +817 / −7 (commité après P22) |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P20](#p20)** · <sub>11:13</sub><br>Capture de l'erreur Google + « Ca marche pas, j'aime pas, trouve une alternative » | 🟡 **Moyen**<br>Erreur montrée. **Limite :** aucune contrainte donnée (gratuit ? n'importe quel destinataire ? sans entreprise ?), d'où deux mauvaises alternatives ensuite. | ≈ 1 612 | ≈ 3 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P21](#p21)** · <sub>11:16</sub><br>« pour ca, il faut une organisation, j'en ai pas, trouve le plus simple possible, une idée » | 🟡 **Moyen**<br>Ajoute une contrainte, mais fondée sur un malentendu (le champ « organisation » de Brevo est libre) ; « le plus simple » sans dire l'objectif (écrire à toutes les adresses) → Resend, qui a échoué. | ≈ 20 | ≈ 4 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P22](#p22)** · <sub>11:20</sub><br>« OK » (2.1 validée, passer à 2.2). | 🔵 **Bon** | ≈ 1 | ≈ 8 min | `480518d` (11:28) — 2.2, 19 fichiers, +588 / −7 |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P23](#p23)** · <sub>11:28</sub><br>A mis son adresse sur le compte enseignant, a demandé un lien, n'a rien reçu. | 🔵 **Bon**<br>Contexte précis (quel compte, quelle action). **Limite :** pas de message d'erreur ni de log du terminal. | ≈ 40 | ≈ 2 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P24](#p24)** · <sub>11:30</sub><br>Erreur complète « 550 You can only send testing emails… » + « L'objectif est d'envoyer un email à toute les adresse mail possibles », puis choix : Brevo. | 🟢 **Très bon**<br>Erreur exacte **et** objectif explicite : la bonne solution est trouvée tout de suite. C'est ce qui manquait à P20. | ≈ 185 | ≈ 3 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P25](#p25)** · <sub>11:33</sub><br>Capture du tableau de bord Brevo, sans texte. | 🟡 **Moyen**<br>On devine la question (« où cliquer ? ») mais elle n'est pas posée. | ≈ 1 600 | ≈ 6 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P26](#p26)** · <sub>11:39</sub><br>« Ca fonctionne, c'est ok ! » (envoi réel via Brevo vérifié). | 🔵 **Bon**<br>Validation après test réel. | ≈ 6 | ≈ 4 min | `08e27f6` (11:42) — docs Brevo, 5 fichiers, +30 / −26 ; `a9e715d` (11:56) — 2.3, 5 fichiers, +78 / −13 |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P27](#p27)** · <sub>11:43</sub><br>Étape finale + nouveau fichier : historique complet de tous ses prompts, mot pour mot, avec un résumé de ce que l'IA a fait. | 🔵 **Bon**<br>Exigence d'exhaustivité explicite. **Limite :** deux gros livrables dans un seul prompt. | ≈ 60 | ≈ 17 min | `1bfe4fb` (11:56) — 2 fichiers, +953 / −1 |
| Enzo Bourgade | 🛠️ Git, à la main<br><sub>sans IA</sub> | **Commit sans prompt** · <sub>11:56</sub><br>Suppression des 4 captures `Claude outputs/*.png`. | 🟠 **À améliorer**<br>Message hors convention imposée (« delete picture » au lieu de `chore: remove screenshots`), suppression non notée dans le journal. | — | — | `716e686` (11:56) — 4 fichiers supprimés |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P28](#p28)** · <sub>12:00</sub><br>Vider la table des utilisateurs et créer 3 comptes (enseignant peakthedev@gmail.com, gestionnaire gestionnaire@gmail.com, étudiant etudiant@gmail.com, mot de passe « test »), puis réponses : modifier les comptes en place, garder « test ». | 🟡 **Moyen**<br>Données précises. **Limites :** « vider la table » est impossible (réservations, sessions et historique en ajout seul pointent vers les comptes) ; « test » contredit sa propre règle de 8 caractères ; noms et prénoms non donnés. Exception assumée et notée (D25). | ≈ 60 | ≈ 4 min | `c1d9c70` (12:05) — avec P29 |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P29](#p29)** · <sub>12:04</sub><br>Capture d'écran + « Retire le petit N en bas à gauche de mo nécran » | 🔵 **Bon**<br>Court, visuel, sans ambiguïté. | ≈ 1 615 | ≈ 1 min | `c1d9c70` (12:05) — `next.config.ts` + `JOURNAL.md` (D25), +2 lignes |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P30](#p30)** · <sub>14/12 14:30</sub><br>Journaliser tous les prompts mot pour mot, chaque commit et chaque modification, dans un tableau aux colonnes imposées, avec les jetons ; puis réponses : fichier `JOURNAL_PROMPTS.md`, jetons estimés, tout réunir dans un seul md sauf `CLAUDE.md`. | 🔵 **Bon**<br>Colonnes imposées, objectif d'évaluation explicite. **Limites :** « journal.md » aurait écrasé `JOURNAL.md` (Mac insensible à la casse) ; les jetons par prompt et l'effort ne sont pas mesurables par l'IA ; « tout réunir » laisse à interpréter le sort des autres fichiers. | ≈ 170 | ≈ 43 min | `f8fbf9b` (14/12 14:36) — 4 fichiers, +1 323 / −1 152 (`JOURNAL_PROMPTS.md` créé, `JOURNAL.md` et `HISTORIQUE_PROMPTS.md` fusionnés dedans) |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P31](#p31)** · <sub>14/12 15:13</sub><br>Même demande que P30, mais dans un fichier `journal.md` à la racine, pour que son professeur voie ce qu'il a fait, avec une ligne par prompt, les jetons, les commits, et « fait le beau […] avec un vrai tableau ». | 🔵 **Bon**<br>Colonnes imposées et destinataire clair (le professeur). **Limites :** refait la demande P30 déjà traitée (`JOURNAL_PROMPTS.md`) sans dire ce qui n'allait pas ; « fait le beau » sans critère ; les jetons par prompt ne sont toujours pas mesurables par l'IA. | ≈ 215 | ≈ 7 min | `4a18ff4` (14/12 15:23) — `journal.md` créé (renommage de `JOURNAL_PROMPTS.md`), `README.md` |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P32](#p32)** · <sub>14/12 15:20</sub><br>Une seule estimation de jetons par prompt au lieu de quatre ; écrire dans le journal que tout est commité et poussé. | 🔵 **Bon**<br>Deux consignes courtes et précises. **Limite :** le journal a affirmé « commité et poussé » avant que le commit existe (vrai depuis `4a18ff4`). | ≈ 38 | ≈ 3 min | `4a18ff4` (15:23) — `journal.md` + `README.md`, +174 / −59 |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P33](#p33)** · <sub>14/12 15:23</sub><br>Mettre l'application en ligne sur un hébergeur gratuit, sans modifier le code ; puis réponse : « je veux publier gratuitement, sans mettre ma carte bancaire ». | 🟡 **Moyen**<br>Objectif clair. **Limites :** la contrainte « sans carte » n'arrive qu'après la recherche de l'IA ; gratuit + sans carte + sans modifier le code se sont révélés incompatibles (base MySQL). | ≈ 52 | ≈ 6 min | — (aucune modification) |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P34](#p34)** · <sub>14/12 15:29</sub><br>Changer de stratégie : plus de SQL ni de base de données, données stockées en JSON dans l'application (hachées si besoin), pour pouvoir mettre en ligne ; ajouter ce prompt au journal. | 🔵 **Bon**<br>Décision nette qui débloque la mise en ligne, conséquence acceptée (données partagées, un seul testeur). **Limites :** gros changement d'architecture en fin de projet (transactions, verrous, triggers et 80 tests d'intégration conçus pour MySQL) ; « par exemple » laisse le format ouvert ; où garder les fichiers une fois en ligne n'est pas dit. | ≈ 105 | ≈ 2 min | `a148be9` (15:30) — `journal.md` (P32 à P34) ; le code de l'étape 3 est dans le commit de P35 |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P35](#p35)** · <sub>14/12 15:31</sub><br>« fait tout en un seul commit, go » : feu vert pour le plan de l'étape 3 (passage de MySQL au JSON), en un seul commit. | 🟡 **Moyen**<br>Feu vert clair et rapide. **Limites :** les trois questions du plan (remise à zéro sur Render, adaptation des tests d'intégration, suppressions) sont acceptées sans être reprises ; un seul commit pour toute l'étape va contre sa propre règle « une sous-étape = un commit », ce qui rend le changement moins lisible pour le correcteur. | ≈ 8 | ≈ 20 min | `21438d7` (15:52) — commit unique de l'étape 3, `feat: replace MySQL with a JSON file store and prepare free hosting on Render` |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P36](#p36)** · <sub>14/12 15:51</sub><br>S'étonne qu'une réservation soit « Validée » tout de suite : le gestionnaire ne doit-il pas valider avant ? | 🔵 **Bon**<br>Bon réflexe de testeur : il signale ce qui lui semble anormal, en recopiant le message exact. **Limite :** ne dit pas quelle ressource a été réservée (l'IA a dû expliquer la règle R2 pour les trois cas). | ≈ 26 | ≈ 2 min | — (question, aucune modification) |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P37](#p37)** · <sub>14/12 15:53</sub><br>« Je veux publier mon site sur ca : https://vercel.com/ » | 🟡 **Moyen**<br>Choix d'hébergeur clair. **Limite :** arrive juste après le commit préparé pour Render, sans dire pourquoi Render ne convient pas ; Vercel ne garde pas les fichiers, ce qui a demandé de revoir le stockage. | ≈ 13 | ≈ 5 min | — (question posée par l'IA) |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P38](#p38)** · <sub>14/12 15:58</sub><br>« choisi la meilleure, je veux héberger mon site avec des données stockées » : laisse l'IA choisir entre les options Vercel. | 🔵 **Bon**<br>Objectif clair (données conservées en ligne), qui suffit à trancher : Vercel + Upstash Redis. **Limite :** délègue le choix d'une nouvelle dépendance (`@upstash/redis`) sans la nommer ; l'accord est implicite. | ≈ 18 | ≈ 7 min | `b7f81cd` (16:05) — `feat: store the JSON data in Upstash Redis to host on Vercel` |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P39](#p39)** · <sub>14/12 16:12</sub><br>Capture seule de la page Vercel « Choose a Plan » (Hobby coché, champ Team Name vide). | 🟡 **Moyen**<br>Bon réflexe de vérifier avant de choisir une offre, mais aucune question : l'IA devine ce qui bloque. | ≈ 1 600 | < 1 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P40](#p40)** · <sub>14/12 16:12</sub><br>Capture de la page Vercel « Onboard Your Agent » + « Je fais quoi ? Je vais ou, guide moi ». | 🔵 **Bon**<br>Demande claire avec la capture de l’écran exact. | ≈ 1 609 | ≈ 2 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P41](#p41)** · <sub>14/12 16:14</sub><br>Capture seule de la page « New Project » (import du dépôt, variables d’environnement). | 🟡 **Moyen**<br>Capture utile mais sans question. | ≈ 1 600 | ≈ 4 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P42](#p42)** · <sub>14/12 16:18</sub><br>Colle `.env.example` et demande « J'ai tout ca à mettre non ? ». | 🔵 **Bon**<br>Vérifie avant d’agir, et colle le modèle sans secret (pas le vrai `.env`). **Limite :** confond le modèle et le fichier des vraies valeurs. | ≈ 303 | ≈ 1 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P43](#p43)** · <sub>14/12 16:19</sub><br>Capture des 5 variables SMTP saisies sur Vercel (valeurs masquées) + « COmme ca ? ». | 🔵 **Bon**<br>Fait valider avant de lancer, sans montrer les secrets. | ≈ 1 602 | ≈ 1 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P44](#p44)** · <sub>14/12 16:20</sub><br>Capture seule : projet créé, intégration « Upstash for Redis » proposée, bouton Deploy. | 🟡 **Moyen**<br>Sans question, mais au bon moment (avant de déployer). | ≈ 1 600 | ≈ 1 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P45](#p45)** · <sub>14/12 16:21</sub><br>Capture seule de la configuration Upstash (région, éviction, offres Free / payantes). | 🟡 **Moyen**<br>Vérifie avant de choisir l’offre ; sans question. | ≈ 1 600 | ≈ 2 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P46](#p46)** · <sub>14/12 16:23</sub><br>Capture seule de la confirmation Upstash (offre Free, région fra1) avant « Create ». | 🟡 **Moyen**<br>Vérifie avant de créer ; sans question. | ≈ 1 600 | ≈ 3 min | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P47](#p47)** · <sub>14/12 16:26</sub><br>Capture seule « Deployed to Production » : la page de connexion de Bookademy s'affiche sur Vercel. | 🔵 **Bon**<br>Preuve du résultat. **Limite :** le test de connexion en ligne n’est pas rapporté. | ≈ 1 600 | — | — |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P48](#p48)** · <sub>14/12 23:55</sub><br>Capture des « Livrables communs » du cours + « Je veux ca, en doc dans le projet », puis choix : brouillon du bilan à retoucher. | 🟡 **Moyen**<br>Donne enfin l’énoncé exact des livrables. **Limites :** arrive en fin de projet alors que le carnet de bord exigeait une colonne « temps » dès le début ; « je veux ça » ne précise pas la forme ; contredit la règle de P1 « c’est moi qui rédige le bilan » (tranché par la question de l’IA). | ≈ 1 608 | ≈ 6 min | `342721a` (15/12 00:01) — `docs: add the five course deliverables (deliverables index, tool choices, time column, draft report)` |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P49](#p49)** · <sub>15/12 10:59</sub><br>Ajouter un export CSV des réservations : chaque personne connectée exporte les salles réservées ; le gestionnaire exporte toutes les réservations avec qui, quoi, dates et horaires. Mettre à jour les docs avec ce prompt. | 🔵 **Bon**<br>Besoin et droits par rôle clairement séparés, colonnes attendues pour le gestionnaire listées. **Limites :** « exporter les salles réservées » pour un étudiant est ambigu (les siennes, ou toutes sans les noms ?) : l'IA a choisi les siennes ; « salles » alors que le matériel se réserve aussi. | ≈ 64 | ≈ 28 min | `3f14fe1` (15/12 11:27) — `feat: add CSV export of reservations (own for users, all with requester for the manager)` |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P50](#p50)** · <sub>15/12 11:27</sub><br>Capture de « Mes réservations » (enseignant) sans bouton d'export + « J'ai pas ». | 🟡 **Moyen**<br>Le problème est visible sur la capture. **Limites :** message de 2 mots ; ne dit pas s'il regarde le site en ligne ou en local, ni s'il a poussé (il venait de pousser : Vercel n'avait pas fini de redéployer). | ≈ 1 602 | ≈ 14 min | — (aucune modification) |
| Enzo Bourgade | 🤖 Claude · Opus 5.5 ¹<br><sub>effort n. c. ²</sub> | **[P51](#p51)** · <sub>15/12 11:41</sub><br>Ajouter des réservations récurrentes : elles comptent dans les réservations de la personne, doivent être validées par le gestionnaire ; la personne choisit la récurrence, la salle, l'horaire. Puis réponses : une série = une réservation dans le quota ; tous les jours, chaque semaine, chaque mois ; conflit = toute la demande refusée ; annulation de la série ou d'un seul créneau. | 🔵 **Bon**<br>Règles métier essentielles données (validation obligatoire, compte dans le quota, choix laissés à la personne) et réponses rapides aux 4 questions de l'IA. **Limites :** « ça compte dans les réservations » était ambigu (une ou plusieurs places du quota ?) ; ni durée maximale, ni conflits, ni annulation, ni changement d'heure prévus dans le prompt. | ≈ 88 | en cours | ✅ commit des réservations récurrentes<br><sub>`feat: add recurring reservations (daily, weekly, monthly) approved by the manager as a whole series`</sub> |

**Notes**

1. **Modèle.** Claude Opus 5.5 est le modèle sélectionné dans la conversation au moment de la rédaction de ce journal. L'interface permet de changer de modèle en cours de route ; l'IA ne peut pas vérifier après coup quel modèle a répondu à chaque prompt.
2. **Effort.** Le niveau d'effort (de réflexion) de chaque réponse n'est pas affiché dans la conversation : il n'est pas indiqué plutôt qu'inventé.
3. **Jetons.** Une seule valeur par prompt : une **estimation du total**, faite à partir de la taille du prompt de l'utilisateur (texte : nombre de caractères ÷ 4 ; capture d'écran : ≈ 1 600 jetons). Aucune mesure par prompt n'est disponible, et cette estimation ne compte pas le contexte relu à chaque tour (instructions, fichiers, historique) ni les réponses de l'IA, qui représentent en réalité l'essentiel de la consommation. La **seule mesure réelle** couvre la fin de la conversation, depuis son dernier résumé automatique, en total cumulé : **fin de P27, P28, P29 et début de P30** (22 requêtes) : entrée 48 · sortie 18 301 · cache lu 4 800 230 · cache écrit 121 925 ; **fin de P27, P28, P29 et début de P31** (21 requêtes, P30 et P31 partant du même point de la conversation) : entrée 46 · sortie 17 303 · cache lu 4 560 643 · cache écrit 112 564. Sur cette période, environ 59 % du coût venait des instructions et du contexte relus à chaque tour, 14 % des commandes du terminal et 10 % de l'écriture de fichiers. Une réponse antérieure n'a aucune mesure enregistrée.
4. **Temps.** Durée entre ce prompt et le prompt suivant (ou le commit de l'étape, s'il arrive avant). Elle comprend la réponse de l'IA **et** les vérifications de l'utilisateur. Les pauses (nuit, après-midi du 1er au 14/12, soirée du 14/12) ne sont pas comptées : « — ». Calculée à partir des heures des messages et des commits, pas mesurée par un outil.

<a id="bilan"></a>

## 🧭 Bilan de la façon de prompter <sub>(constats de l'IA)</sub>

### ✅ Points forts
- Un premier prompt très complet (rôle, règles numérotées, critères de validation, format de compte rendu) qui a cadré tout le projet.
- Une discipline tenue : validation étape par étape, un commit par sous-étape, messages au format Conventional Commits (sauf `716e686`).
- Les meilleurs prompts de débogage contiennent la sortie complète d'une commande (P11, P13, P24) : chaque fois, la cause a été trouvée immédiatement.
- Des retours qui deviennent des règles durables (P5 : « Commandes à taper »).

### ⚠️ Points à améliorer
- Valider une étape qui ne marche pas (P8 : « rien ne fonctionne… Mais OK ») va contre la règle qu'il s'était fixée.
- Donner l'objectif et les contraintes dès le premier message d'un problème : pour l'envoi des mails, l'objectif (« toutes les adresses ») n'est arrivé qu'au 4ᵉ message (P24), après trois solutions inadaptées.
- Dire ce qui ne va pas quand on redemande une chose déjà faite (P31 refait P30 sans préciser le problème).
- Les demandes de goût (P16 « encore plus beau », P31 « fait le beau ») gagneraient à donner des critères ou des exemples.
- Les captures d'écran sans texte (P12, P25) obligent l'IA à deviner la question.
- Vérifier la cohérence avec ses propres règles avant de demander (P28 : mot de passe de 4 caractères contre la règle de 8 ; table impossible à vider).
- Ne jamais proposer de donner un mot de passe dans le chat (P19).

<a id="commits"></a>

## 🗂️ Tous les commits

| Commit | Date | Message | Volume | Prompt(s) à l'origine |
|:--|:--|:--|:--|:--|
| `0b564a0` | 01/12 00:03 | chore: initialize Next.js 16 + TypeScript strict project with Vitest, README, CLAUDE.md and JOURNAL.md | 20 fichiers, +3 102 | P3 (étape 1.1) |
| `a6ea3a9` | 01/12 09:15 | feat: add MySQL Docker setup, SQL migrations with append-only history triggers, seed and migration script | 17 fichiers, +345 / −11 | P4 (étape 1.2) |
| `71e3ce8` | 01/12 09:28 | test: add failing unit tests for business rules R1-R4, R6, R7, C1-C3 and Paris time edge cases | 20 fichiers, +758 / −1 | P5 (1.3 rouge) |
| `de22d0f` | 01/12 09:32 | feat: implement pure business rules (overlap, quota, cancellation, access, decision, duration, Paris time) | 10 fichiers, +215 / −18 | P6 (1.3 vert) |
| `6293cf6` | 01/12 09:42 | feat: add authentication with hashed DB sessions, httpOnly cookie, role-based page protection and integration tests | 32 fichiers, +821 / −16 | P7 (1.4) |
| `cd2a9cd` | 01/12 10:18 | feat: add reservation requests and cancellation with transactional locking, history events and integration tests | 27 fichiers, +1 156 / −25 | P8 à P14 (1.5 + correctif Docker) |
| `249a397` | 01/12 10:24 | feat: add manager pages to approve or reject requests, manage resources with deactivation and browse filtered history | 34 fichiers, +1 771 / −17 | P14, P15 (1.6) |
| `68497ff` | 01/12 10:43 | feat: redesign the interface (timetable visual identity, quota indicator, error page) and add manual test scenario | 56 fichiers, +1 697 / −574 | P16 (1.7) |
| `67b06b8` | 01/12 10:46 | feat: add CSV export of the filtered history for managers | 12 fichiers, +318 / −46 | P17, P18 (1.8) |
| `1e460a2` | 01/12 11:20 | feat: add forgot-password flow with hashed single-use 5-minute tokens, sent by SMTP (Resend) | 32 fichiers, +817 / −7 | P19 à P22 (2.1) |
| `480518d` | 01/12 11:28 | feat: add profile page to edit name and e-mail and change password with current password check | 19 fichiers, +588 / −7 | P22 (2.2) |
| `08e27f6` | 01/12 11:42 | docs: switch e-mail sending to Brevo SMTP relay so reset links reach any address | 5 fichiers, +30 / −26 | P24 à P26 |
| `a9e715d` | 01/12 11:56 | test: add unit tests for wrong current password and extract password change rule | 5 fichiers, +78 / −13 | P26 (2.3) |
| `1bfe4fb` | 01/12 11:56 | docs: add final verification (coverage table, raw material for the report) and complete prompt history | 2 fichiers, +953 / −1 | P27 (étape finale) |
| `716e686` | 01/12 11:56 | delete picture | 4 fichiers supprimés | aucun (commit fait à la main) |
| `c1d9c70` | 01/12 12:05 | chore: hide the Next.js dev indicator | 2 fichiers, +2 | P28 (D25), P29 |
| `f8fbf9b` | 14/12 14:36 | docs: merge prompt history, commits and journal into JOURNAL_PROMPTS.md | 4 fichiers, +1 323 / −1 152 | P30 |
| `4a18ff4` | 14/12 15:23 | docs: add journal.md (one row per prompt, commits, tokens, full prompt texts) | 2 fichiers, +174 / −59 | P31, P32 |
| `a148be9` | 14/12 15:30 | docs: log prompts 32 to 34 in the journal | `journal.md` | P34 |
| `21438d7` | 14/12 15:52 | feat: replace MySQL with a JSON file store and prepare free hosting on Render | code, tests, docs ; MySQL, Docker et migrations retirés | P35 |
| `b7f81cd` | 14/12 16:05 | feat: store the JSON data in Upstash Redis to host on Vercel | stockage Upstash, 2 tests, docs | P37, P38 |
| `342721a` | 15/12 00:01 | docs: add the five course deliverables (deliverables index, tool choices, time column, draft report) | `LIVRABLES.md`, `BILAN.md`, `CLAUDE.md`, `journal.md` | P48 |
| `3f14fe1` | 15/12 11:27 | feat: add CSV export of reservations (own for users, all with requester for the manager) | export, 9 tests, boutons, docs | P49 |
| ✅ commit des réservations récurrentes | 15/12 | feat: add recurring reservations (daily, weekly, monthly) approved by the manager as a whole series | séries, 27 tests, 2 pages, docs | P51 |

<a id="annexe-a"></a>

## 📜 Annexe A — Tous les prompts, mot pour mot

Conventions : chaque prompt est reproduit **mot pour mot**, fautes de frappe comprises, dans un bloc délimité par `~~~~` ; les réponses aux questions de l'IA sont recopiées avec la question ; les captures d'écran sont décrites ; les textes collés sont recopiés intégralement. Après chaque prompt : ce que l'IA a fait.

<a id="p1"></a>

### Prompt 1 — lundi 30/11/2026, 23 h 51 — le cahier des charges

~~~~text
RÔLE
Tu es un développeur full stack TypeScript expérimenté, rigoureux sur l'architecture, les tests et la sécurité. Tu codes proprement, simplement et de façon lisible : un développeur junior doit pouvoir relire et comprendre chaque fichier. Tu expliques tes choix.

OBJECTIF
Développer une application web de réservation de salles et de matériel par créneaux pour un établissement, avec des droits différents selon le rôle de l'utilisateur. L'application tourne en local sous Docker. La mise en ligne est hors périmètre pour l'instant.
Ce projet est évalué sur la DÉMARCHE : découpage, vérification et explication du travail. Chaque étape doit donc être petite, testée et documentée.
C'est MOI qui valide chaque étape : avant de dire « OK », je vérifie moi-même les critères de validation de l'étape. Ton rôle est de me donner tout ce qu'il faut pour que je puisse vérifier, pas de valider à ma place.

CONTEXTE
- Le dépôt GitHub est vide : tu pars de zéro.
- Un seul projet, sans API séparée : Next.js (App Router) + TypeScript. Le code serveur passe par des Server Actions et des composants serveur.
- Base de données : MySQL dans Docker.
- Ma version de node : v26.13.1
- npm view typescript version : 7.0.2
- Tu écris le code et tu fais les commits. Pour tout ce qui demande Node 26 ou Docker (npm install, build, tests, docker compose up), donne les commandes exactes

STACK IMPOSÉE (aucun ajout sans mon accord)
- Next.js (App Router) + React + TypeScript en mode strict.
- MySQL via le driver mysql2. Pas d'ORM : on écrit des requêtes SQL et des fichiers de migration .sql numérotés. La connexion mysql2 est configurée avec timezone: 'Z' pour que les DATETIME soient lus et écrits en UTC.
- Docker Compose : services db (MySQL).
- bcrypt pour hacher les mots de passe.
- Vitest pour les tests unitaires et les tests d'intégration.
- CSS Modules et CSS global, sans framework CSS.
Utilise les dernières versions stables au moment de l'initialisation. Vérifie-les avec npm view <paquet> version (ne te fie pas à ta mémoire), fixe-les dans package.json et note-les dans le README.
Si tu penses qu'une autre librairie est nécessaire, tu me la proposes en expliquant pourquoi, puis tu attends mon accord.

RÔLES
| Rôle | Peut faire |
|---|---|
| Étudiant | Demander une réservation, voir et annuler les siennes. Quota : 2 réservations actives. Pas d'accès aux salles de TP. |
| Enseignant | Pareil, avec un quota de 5 réservations actives et l'accès aux salles de TP. |
| Gestionnaire | Valider ou refuser les demandes, gérer les ressources (CRUD), consulter l'historique complet. Le gestionnaire ne fait pas de réservations. |
Les droits sont TOUJOURS vérifiés côté code.
Le rôle de l'utilisateur est relu en BDD à chaque requête. Il n'est jamais stocké dans le cookie ni figé dans la session.

BASE DE DONNÉES — TABLES IMPOSÉES
Ces deux tables sont déjà décidées. Tu ne changes pas leurs noms ni leurs colonnes sans mon accord. Par contre, tout doit être anglais, nom des tables, attributs, et meme dans le code, tout doit être anglais. Seul les valeurs dans les tables sont celles données.

ROLES
- id : INT, AUTO_INCREMENT, PK, NOT NULL
- name : VARCHAR, NOT NULL
Les rôles sont insérés par une migration avec des id fixes : 1 = Étudiant, 2 = Enseignant, 3 = Gestionnaire.

USERS
- id : INT, AUTO_INCREMENT, PK, NOT NULL
- name : VARCHAR, NOT NULL
- surname : VARCHAR, NOT NULL
- role : INT, FK vers roles.id, NOT NULL, DEFAULT 1 (Étudiant)
- password : VARCHAR, haché avec bcrypt, NOT NULL
- email : VARCHAR, NOT NULL, UNIQUE (l'e-mail sert d'identifiant de connexion)

Tout le reste du schéma (ressources, réservations, historique, sessions, jetons de mot de passe, etc.) est à proposer par toi à l'étape 0.
La table des ressources doit permettre de distinguer une salle d'un matériel, d'identifier les salles de TP, et de désactiver une ressource sans la supprimer (suppression logique, voir R6).

RÈGLES MÉTIER à respecter, aucune initiative au début, ça sera plus tard (chacune doit être couverte par des tests)
R1. Chevauchement : deux réservations de la même ressource (statut en_attente ou validée) ne peuvent pas se chevaucher. Il y a chevauchement si debutA < finB ET debutB < finA. Une fin à 10h00 et un début à 10h00 ne se chevauchent PAS.
R2. Validation : chaque ressource a un champ validation_requise. Si vrai, la réservation part en statut en_attente. Sinon, elle est directement validée.
R3. Quota : une réservation est « active » si son statut est en_attente ou validée et si sa fin est dans le futur. Le quota s'applique au moment de la demande.
R4. Annulation : l'utilisateur peut annuler sa réservation si maintenant <= début - 24h. Après ce délai, l'annulation est refusée avec un message clair.
   - Une réservation en_attente ou validée peut être annulée. Une réservation refusée ou déjà annulée ne peut pas l'être.
   - Un utilisateur ne peut annuler que SES réservations. Le gestionnaire n'annule pas les réservations des autres : il valide ou refuse les demandes.
   - Les 24h sont 24h réelles, calculées en UTC (même la nuit du changement d'heure).
R5. Historique : chaque changement d'état (demande, validation, refus, annulation) crée une ligne dans reservation_events (qui, quoi, quand, ancien et nouveau statut). Cette table est en AJOUT SEUL : des triggers MySQL bloquent tout UPDATE et tout DELETE.
R6. Accès et ressources :
   - Seuls les enseignants peuvent réserver une salle de TP. La restriction ne concerne que les salles de TP, pas le matériel.
   - Une ressource ayant des réservations ou un historique n'est jamais supprimée physiquement : elle est désactivée et ne peut plus être réservée. Ses réservations et son historique restent consultables.
R7. Validation par le gestionnaire :
   - Seules les demandes en_attente peuvent être validées ou refusées.
   - Une demande dont le début est déjà passé ne peut plus être validée, seulement refusée.

CAS LIMITES (comportement attendu)
- Durée nulle ou négative : refus avec un message d'erreur.
- Réservation qui passe minuit : autorisée et gérée normalement.
- Changement d'heure : toutes les dates sont stockées en UTC (DATETIME). L'affichage et la saisie se font en Europe/Paris. Les calculs (durée, 24h) se font en UTC.
   - Heure qui n'existe pas (ex. 02h30 la nuit du passage à l'heure d'été, fin mars) : la saisie est refusée avec un message clair.
   - Heure qui existe deux fois (ex. 02h30 la nuit du passage à l'heure d'hiver, fin octobre) : on prend la première occurrence (heure d'été) et on l'indique à l'utilisateur.
   - Une réservation de 01h00 à 04h00 la nuit du passage à l'heure d'hiver dure 4h réelles. Les tests doivent le vérifier.
- Deux demandes simultanées sur le même créneau : transaction MySQL + SELECT ... FOR UPDATE sur la ressource. Une seule demande passe, l'autre reçoit une erreur claire.
- Deux demandes simultanées du même utilisateur sur des ressources différentes : le quota ne doit pas pouvoir être dépassé. Dans la même transaction, tu verrouilles aussi la ligne de l'utilisateur (SELECT ... FOR UPDATE sur users), toujours dans le même ordre (utilisateur puis ressource) pour éviter les interblocages.
- Utilisateur dont le rôle change : ses réservations existantes sont conservées. Les nouvelles demandes suivent les droits et le quota du nouveau rôle.
   - Exemple : un enseignant avec 4 réservations actives devient étudiant. Il garde ses 4 réservations, y compris en salle de TP. Il ne peut plus en créer tant qu'il n'est pas repassé sous son nouveau quota (2).
   - Le changement de rôle prend effet immédiatement, sans qu'il ait besoin de se reconnecter (le rôle est relu en BDD à chaque requête).
Pour tout cas non prévu ici : tu me poses la question, tu ne décides pas seul.

ARCHITECTURE ET ORGANISATION en anglais
- src/app/ : une route = un dossier au nom de la page, avec page.tsx et sa feuille nom.module.css (ex. src/app/login/page.tsx + login.module.css).
- src/components/ : un dossier par composant réutilisable (composant + CSS module).
- src/styles/ : CSS global et variables communes.
- src/domain/ : règles métier en fonctions PURES, sans accès à la BDD (chevauchement, quota, annulation, durée, conversion des dates). C'est le cœur testé.
- src/server/ : accès BDD (requêtes), Server Actions, authentification, vérification des rôles.
- db/migrations/ : fichiers .sql numérotés. db/seed/ : données de test.
- tests/unit/ : tests Vitest des fonctions pures de src/domain/.
- tests/integration/ : tests Vitest qui tournent contre une base MySQL de test dans Docker (reservations_test_db, séparée de la base de développement). Ils couvrent ce qui ne peut pas être testé avec des fonctions pures : transactions, verrous, triggers, droits, changement de rôle.
Ne crée pas de dossier src/pages : ce nom est réservé par Next.js.

AUTONOMIE
Tu peux sans me demander :
- créer et modifier des fichiers dans le périmètre de l'étape en cours ;
- lancer des commandes : installation des dépendances prévues, build, tests, docker compose up, si tu peux pas les faire ,donne moi les commandes à écrire en entier
- donner le commit local de l'étape en cours. Je ferais le commit.
Tu dois me demander AVANT :
- tout choix d'architecture non décrit ici, toute nouvelle dépendance, toute modification du schéma de la BDD ;
- toute commande destructrice (suppression de fichiers ou de volumes, reset de la BDD, git reset, force push) ;
- tout git push.
Tu peux proposer des améliorations plus tard, mais tu ne les réalises jamais sans mon accord.

RÈGLES DE VÉRIFICATION
- Tu n'affirmes jamais qu'une chose fonctionne sans montrer la commande lancée et son résultat.
- Tu ne modifies JAMAIS un test existant pour le faire passer. Si un test te semble faux, tu t'arrêtes, tu m'expliques pourquoi et tu attends ma décision.
- Tu ne désactives, ne sautes (skip) et ne supprimes aucun test sans mon accord.
- Si tu n'es pas sûr d'un comportement, tu le dis clairement au lieu de le deviner.

ÉTAPES
Chaque sous-étape numérotée = 1 commit local fait par toi. Après chaque sous-étape, tu T'ARRÊTES et tu attends mon « OK ». Tu ne commences jamais l'étape suivante sans mon « OK ».

ÉTAPE 0 — Plan (aucun code)
Reformule le besoin, propose le schéma de la BDD (tables, colonnes, clés, index) en partant des tables ROLES et USERS imposées, la liste des pages et la liste des Server Actions.
Critères de validation : chaque règle R1 à R7 et chaque cas limite est rattaché à une table, une fonction ou une Server Action précise.

GRANDE ÉTAPE 1 — Application fonctionnelle
1. Initialisation : projet Next.js + TypeScript, arborescence ci-dessus, Vitest configuré avec un test d'exemple qui passe. README (comment lancer le projet après un clone), CLAUDE.md (tout le contexte de ce prompt pour un agent qui rejoindrait le projet), JOURNAL.md (vide pour l'instant, voir plus bas).
   Critères de validation : npm run build et npm test passent ; le README permet de lancer le projet depuis un clone propre.
2. Docker et BDD : docker-compose.yml (MySQL), .env.example avec des noms explicites (ex. reservations_db), migrations SQL validées à l'étape 0, triggers d'immutabilité de l'historique, seed (1 utilisateur par rôle, quelques ressources dont des salles de TP, avec et sans validation requise). Base de test reservations_test_db pour les tests d'intégration.
   Critères de validation : docker compose up démarre MySQL; les migrations et le seed s'appliquent sans erreur ; un UPDATE ou un DELETE manuel sur reservation_events est refusé par MySQL (montre la commande et l'erreur).
3. Règles métier, en TDD : fonctions pures dans src/domain/ + tests unitaires pour R1 à R4, R6, R7 et les cas limites qui peuvent se tester sans BDD, avec les bornes exactes (10h/10h, pile 24h, 24h moins une minute, quota atteint, quota juste en dessous, durée nulle, durée négative, passage de minuit, heure inexistante, heure en double, durée réelle la nuit du changement d'heure). Aucune interface à cette étape.
   Méthode imposée : tu écris D'ABORD les tests, tu les lances et tu me montres qu'ils échouent. Ensuite seulement, tu écris le code et tu me montres qu'ils passent. Deux commits : test: puis feat:.
   Critères de validation : chaque test porte un nom qui dit la règle testée ; je retrouve chaque borne listée ci-dessus dans les tests.
4. Authentification : page de connexion (e-mail + mot de passe haché), session stockée en BDD avec un cookie httpOnly, déconnexion, protection des routes selon le rôle.
   - Le jeton de session est aléatoire, stocké HACHÉ en BDD, avec une date d'expiration (8h).
   - Le message d'erreur à la connexion est le même si l'e-mail n'existe pas ou si le mot de passe est faux.
   Critères de validation : un étudiant qui tape l'URL d'une page gestionnaire est refusé ; une session expirée ou supprimée ne donne plus accès ; tests d'intégration correspondants.
5. Réservations : demander, voir et annuler les siennes, avec transaction et verrous (cas des demandes simultanées, voir CAS LIMITES) et écriture dans l'historique. Les droits sont vérifiés côté serveur.
   Tests d'intégration obligatoires :
   - deux demandes lancées en parallèle (Promise.all) sur le même créneau : une seule passe ;
   - deux demandes en parallèle d'un étudiant à qui il reste 1 place de quota, sur deux ressources différentes : une seule passe ;
   - un étudiant qui demande une salle de TP est refusé ;
   - changement de rôle enseignant → étudiant avec 4 réservations actives : elles sont conservées, et une nouvelle demande est refusée ;
   - chaque demande et chaque annulation crée bien une ligne dans reservation_events.
   Critères de validation : tous ces tests passent et tu me montres leur sortie.
6. Gestionnaire : liste des demandes en attente, validation et refus, CRUD des ressources (avec désactivation au lieu de suppression, voir R6), consultation de l'historique complet avec filtres.
   Critères de validation : tests d'intégration sur la validation, le refus, une validation refusée quand le début est passé, et la désactivation d'une ressource qui a des réservations.
7. Interface : finition des pages, des composants et du CSS. Messages d'erreur clairs pour chaque règle métier.
   Critères de validation : tu me donnes un scénario de test manuel (pas à pas, avec les comptes du seed) qui déclenche chaque message d'erreur au moins une fois. Je le déroule moi-même.
8. Bonus : export CSV de l'historique (gestionnaire).

GRANDE ÉTAPE 2 — Gestion du mot de passe
Cette partie ne fait pas partie du sujet : c'est un bonus que je choisis d'ajouter. Elle ne commence qu'une fois la grande étape 1 terminée et validée.
1. Mot de passe oublié : l'utilisateur saisit son e-mail et reçoit un mail à son adresse mail perso avec un lien. Le jeton est aléatoire, stocké HACHÉ en BDD, utilisable UNE seule fois et valable 5 minutes. Le message affiché est le même que l'e-mail existe ou non.
2. Profil : l'utilisateur modifie ses informations personnelles. Pour changer de mot de passe, il doit saisir l'ancien, qui doit être correct.
3. Tests unitaires : expiration du jeton, réutilisation refusée, ancien mot de passe faux refusé.

ÉTAPE FINALE — Vérification
Lance tous les tests (unitaires et intégration), liste les règles et les cas limites couverts ou non couverts, et mets à jour JOURNAL.md.
Produis un tableau « règle / cas limite → test(s) qui le couvrent → résultat ». Une ligne sans test est marquée « NON COUVERT ».
Prépare aussi la matière brute de ma note d'une page : ce qui fonctionne, ce qui ne fonctionne pas, ce qui reste à faire, et les erreurs de l'IA que j'ai dû corriger. Tu n'écris PAS la note finale : c'est moi qui rédige BILAN.md.

QUALITÉ
- TypeScript strict, pas de any.
- Code lisible : des fonctions courtes et des noms explicites.
- Aucun secret dans le dépôt : tout passe par le .env, qui est dans .gitignore.
- Toutes les entrées utilisateur sont validées côté serveur (types, formats, dates), et toutes les requêtes SQL sont paramétrées.
- Messages de commit au format Conventional Commits (feat:, fix:, test:, chore:, docs:).

FORMAT DE RÉPONSE (à la fin de chaque étape)
1. Ce que j'ai fait : la liste des fichiers créés ou modifiés.
2. Mes choix et pourquoi.
3. Vérification : les commandes lancées et leurs résultats (tests, build).
4. Comment TOI tu peux vérifier : les commandes à lancer ou les actions à faire pour contrôler les critères de validation de l'étape.
5. Ce qui ne fonctionne pas ou reste incertain.
6. Le message du commit effectué.
7. Ce que je compte faire à l'étape suivante.

Tu mets aussi à jour JOURNAL.md avec ces sections :
- « Fonctionne / Ne fonctionne pas / Reste à faire » ;
- « Décisions » : chaque choix validé par moi, avec la raison ;
- « Erreurs de l'IA et corrections » : chaque fois que je t'ai corrigé ou que tu t'es trompé, ce qui s'est passé et comment ça a été corrigé.
Ensuite, tu t'arrêtes et tu attends mon « OK ».
~~~~

#### Ce que l'IA a fait (étape 0 — plan, aucun code)

- Vérifié que le dossier `Bookademy` était vide (seulement `.git`).
- Reformulé le besoin.
- Proposé le schéma complet : `roles` et `users` (imposées), `resources` (type salle/matériel, `is_lab`, `requires_validation`, `is_active`), `reservations` (UTC, statuts, CHECK fin > début, deux index), `reservation_events` (ajout seul, triggers `SIGNAL`, jamais de cascade car les cascades ne déclenchent pas les triggers), `sessions` (jeton SHA-256, 8 h, pas de rôle), `password_reset_tokens` (pour la grande étape 2).
- Listé les pages et les Server Actions, et les fonctions pures prévues dans `src/domain/`.
- Décrit la transaction de demande (READ COMMITTED, `FOR UPDATE` utilisateur puis ressource).
- Produit le tableau de traçabilité R1–R7 et cas limites → table / fonction / action / type de test.
- Expliqué ses choix (SHA-256 pour les jetons, MySQL réglé en UTC en plus de `timezone: 'Z'`, contrôle des rôles dans chaque page, faux hash bcrypt pour un e-mail inconnu…).
- Signalé deux incertitudes : compatibilité de TypeScript 7 avec Next.js, disponibilité de `Temporal` dans Node 26.
- Posé 10 questions sur les cas non prévus, puis attendu.

---

<a id="p2"></a>

### Prompt 2 — 30/11/2026, 23 h 57 — réponses aux questions de l'étape 0

~~~~text
1. Valeurs de statut : en anglais (`pending`, `approved`, `rejected`, `cancelled`) avec des libellés en français dans l'interface, ou bien les valeurs du sujet (`en_attente`, `validée`…) ? Je recommande l'anglais, pour rester cohérent avec « tout en anglais ».

les valeurs, c'est anglais, l'idée est que le code ca soit anglais, mais à l'affichage, c'est du francais.

1. Changement de rôle : qui le fait ? Le sujet ne prévoit aucune page pour ça. Une page gestionnaire `/manager/users`, ou seulement du SQL et les tests ?

Que via SQL pour l'instant

1. Création des comptes : uniquement par le seed, sans inscription ? Je recommande oui.

Uniquement pas SQL pour l'instant

1. Ressource désactivée qui a des réservations futures : on les garde telles quelles, et les demandes en attente restent à valider ou refuser ? Ou autre chose ?

On les garde telles quelles

1. Ressource sans aucune réservation : suppression physique autorisée ? (R6 le laisse entendre.) Peut-on aussi réactiver une ressource désactivée ?

Selon ce qui est deja dit, sans plus

1. Créneau dans le passé : peut-on demander une réservation qui commence avant maintenant ? Je recommande de refuser si début ≤ maintenant.

Je suis d'accord avec toi, on refuse

1. Réservation validée automatiquement (R2) : une seule ligne d'historique `requested` (NULL → `approved`) ? Je recommande oui.

Oui

1. Contraintes de créneau : durée maximale, horaires d'ouverture, pas en minutes ? Je recommande aucune limite et une précision à la minute.

Max : 10h, Min : 5min, tout en minutes, pas de 30min45

1. Même utilisateur, deux ressources différentes sur le même créneau : autorisé ? (R1 ne parle que de la même ressource.)

Non

1. Ajouts au schéma : est-ce que tu valides `UNIQUE` sur `roles.name` et `created_at` dans les tables que je propose ?

oui j'autorise
~~~~

#### Ce que l'IA a fait

- Intégré les 10 réponses au plan : statuts en anglais et libellés français (D1), rôles et comptes seulement en SQL (D2, D3), ressource désactivée qui garde ses réservations (D4), début dans le passé refusé (nouvelle règle C2), une ligne d'historique pour la validation automatique, durée de 5 min à 10 h en minutes entières (nouvelle règle C1), pas de chevauchement pour un même utilisateur (nouvelle règle C3), ajouts au schéma validés.
- Modifié l'index utilisateur pour servir au quota et à C3.
- Ajouté les nouvelles lignes au tableau de traçabilité.
- Demandé trois confirmations : interprétation de « selon ce qui est déjà dit » (suppression physique seulement si jamais réservée, pas de réactivation), bornes incluses (5 min et 10 h acceptées), statuts pris en compte par C3 (en attente et validée).

---

<a id="p3"></a>

### Prompt 3 — 30/11/2026, 23 h 58

~~~~text
Oui tout est bon, OK
~~~~

#### Ce que l'IA a fait (étape 1.1 — initialisation)

- Vérifié les versions avec `npm view` : next 16.4.6, react/react-dom 19.3.1, typescript 7.0.2, vitest 5.1.2, mysql2 3.26.0, bcrypt 6.0.0 et les `@types` ; versions fixées sans `^`.
- Écrit le projet à la main (sans `create-next-app`, pour ne pas ajouter ESLint, Tailwind ou des polices) : `package.json`, `tsconfig.json` strict (+ `noUncheckedIndexedAccess`), `next.config.ts`, `vitest.config` (renommé en `.mts` après un avertissement de Vite), `.gitignore`, layout, page d'accueil, CSS global, test d'exemple, dossiers avec `.gitkeep`.
- Rédigé `README.md`, `CLAUDE.md` (tout le contexte du prompt) et `JOURNAL.md` (décisions D1 à D10).
- Vérifié dans une copie à part (Node 22) : `npm test` (1 test), `npm run build`, `tsc` 7.0.2 → TypeScript 7 fonctionne avec Next.
- Donné les commandes pour l'utilisateur et le message de commit.

---

<a id="p4"></a>

### Prompt 4 — mardi 01/12/2026, 9 h 02

~~~~text
OK
~~~~

#### Questions posées par l'IA et réponses de l'utilisateur

> Étape 1.2 : comment appliquer les migrations .sql et le seed ? (A) un petit script Node sans dépendance, scripts/migrate.ts lancé avec `node` (Node 26 exécute le TypeScript nativement), qui garde la trace des migrations déjà appliquées dans une table schema_migrations et sert aussi à préparer la base de test ; (B) le dossier docker-entrypoint-initdb.d de l'image MySQL, qui exécute les .sql une seule fois à la création du volume (rien à coder, mais pour rejouer une migration il faut supprimer le volume).

Réponse : **Script Node (Recommandé)**

> Quelle version de MySQL pour l'image Docker ? Les dernières versions stables (annonce Oracle d'octobre 2026) sont 9.7.4 LTS, 8.4.13 LTS et 26.10 Innovation.

Réponse : **9.7.4 LTS (Recommandé)**

#### Ce que l'IA a fait (étape 1.2 — Docker et base de données)

- Recherché les versions de MySQL sur le web (Docker Hub inaccessible depuis l'environnement de l'IA).
- Créé `docker-compose.yml` (MySQL 9.7.4, UTC, volume, healthcheck), `.env.example`, un script d'initialisation Docker (bases + utilisateur `bookademy_app` limité à SELECT/INSERT/UPDATE/DELETE), les migrations 001 à 007, les triggers d'historique, le seed (3 comptes, 6 ressources), `scripts/migrate.mts` (table `schema_migrations`, option `--seed`, option `--test`).
- Installé MySQL 8.0 dans son propre environnement pour tester : migrations, seed, script relançable, UPDATE/DELETE refusés (erreur 1644), TRUNCATE refusé à l'utilisateur applicatif, contraintes CHECK et FK, fuseau UTC, accents.
- Corrigé un refus de connexion de mysql2 (`allowPublicKeyRetrieval` limité à l'hôte local).
- Donné les commandes de vérification et le commit.

---

<a id="p5"></a>

### Prompt 5 — 01/12/2026, 9 h 18

~~~~text
OK, mais fait gaffe, tu avais oublié de me donner des commandes, par exemple le docker compose (j'ai du le deviner). Je veux pas tester, je veux les commandes à tapper pour faire fonctionner l'app, pas des commandes pour verifier que ca fonctionne
~~~~

#### Ce que l'IA a fait (étape 1.3, phase rouge)

- Reconnu l'oubli, l'a noté dans « Erreurs de l'IA » du journal, et ajouté dans `CLAUDE.md` la règle : chaque fin d'étape contient une section « Commandes à taper ».
- Écrit **d'abord** les tests unitaires (114 tests dans 8 fichiers : R1, C3, R2, R3, R4 avec les nuits de changement d'heure, R6, R7, C1, C2, minuit, heures inexistantes ou en double, formats invalides) et des fonctions vides qui lèvent « Not implemented ».
- Lancé les tests : 114 échecs, 1 test d'exemple qui passe. Arrêt pour le commit `test:`.

---

<a id="p6"></a>

### Prompt 6 — 01/12/2026, 9 h 29

~~~~text
OK
~~~~

#### Ce que l'IA a fait (étape 1.3, phase verte)

- Implémenté les fonctions pures de `src/domain/` (chevauchement, statut initial, quota, annulation, accès, décision, durée, conversion Paris ↔ UTC sans librairie avec `Intl`) et les messages d'erreur français (`errors.ts`).
- Résultat : 115 tests passent, sans modifier un seul test, et quel que soit le fuseau horaire de la machine (UTC, Paris, New York, Tokyo). `build` OK.
- Signalé que les commandes `git rm` des `.gitkeep` n'avaient pas été appliquées.

---

<a id="p7"></a>

### Prompt 7 — 01/12/2026, 9 h 32

~~~~text
OK
~~~~

#### Questions posées par l'IA et réponses de l'utilisateur

> Tests d'intégration : comment remettre la base de test à zéro ? Les triggers interdisent de vider reservation_events, donc on ne peut pas faire de DELETE entre les tests.

Réponse : **Recréer une fois par lancement (Recommandé)**

> Comment tester l'authentification ? Les Server Actions et les pages lisent le cookie via next/headers, ce qui ne marche qu'à l'intérieur d'une requête Next (pas dans Vitest).

Réponse : **Couche service testable (Recommandé)**

> Organisation des scripts de test : `npm test` doit-il lancer aussi les tests d'intégration (qui demandent MySQL démarré) ?

Réponse : **test = unitaires seulement**

#### Ce que l'IA a fait (étape 1.4 — authentification)

- Copié le dépôt de l'utilisateur dans son environnement (avec MySQL 8) pour pouvoir lancer les tests d'intégration.
- Créé la connexion MySQL partagée, les sessions (jeton aléatoire, SHA-256 en base, 8 h), la connexion (faux hash bcrypt pour un e-mail inconnu, même message), `checkAccess`, `requireRole`, les Server Actions `login`/`logout`, les pages `/login`, `/forbidden`, deux pages provisoires protégées.
- Configuré Vitest en deux groupes (`unit`, `integration`), la recréation de la base de test, un garde-fou qui refuse de toucher à la base de développement.
- Corrigé un problème du garde-fou (variables d'environnement déjà remplacées dans le worker Vitest).
- Vérifié : 16 tests d'intégration, puis l'application réelle avec curl (redirections vers `/login` et `/forbidden`).

---

<a id="p8"></a>

### Prompt 8 — 01/12/2026, 9 h 42

~~~~text
En me connectant, rien ne fonctionne, j'ai Access denied pour tout le monde.

Mais OK pour continuer
~~~~

#### Ce que l'IA a fait (diagnostic + étape 1.5 — réservations)

- Diagnostic : rejoué la connexion dans un vrai navigateur (Chrome piloté par script) chez elle → la connexion fonctionnait ; conclu à un problème de compte MySQL `bookademy_app` chez l'utilisateur, reproduit le message « Access denied » en désynchronisant le mot de passe, rendu le script d'initialisation rejouable (`ALTER USER`) et ajouté une section « Dépannage » au README.
- Étape 1.5 : transaction de demande (`withTransaction`, verrous utilisateur puis ressource, règles R6 → R3 → C3 → R1, R2, ligne d'historique), annulation (R4 + historique), requêtes, Server Actions, formulaire de réservation (date de fin séparée pour passer minuit, message pour une heure en double), liste « Mes réservations », pastille de statut.
- 18 tests d'intégration dont les 5 imposés ; preuve que les verrous servent : sans `FOR UPDATE`, les 3 tests de concurrence échouent.
- Parcours complet dans un navigateur (19 contrôles).

---

<a id="p9"></a>

### Prompt 9 — 01/12/2026, 9 h 53

~~~~text
Bah j'ai besoin des données, email et mdp ... Tu m'as pas donné. donne les commande pour détruire docker et tout refaire, remettre les données à l'interieur
~~~~

#### Ce que l'IA a fait

- Redonné le tableau des trois comptes du seed (e-mail et mot de passe).
- Donné les commandes pour tout détruire et tout refaire (`docker compose down -v` avec avertissement, vérification du port 3306, `up`, `db:seed`, `db:migrate:test`, `dev`), avec l'explication de chaque commande.

---

<a id="p10"></a>

### Prompt 10 — 01/12/2026, 9 h 54

Pièce jointe : **capture d'écran** du panneau d'erreur de Next.js : « Runtime Error — Server — connect ECONNREFUSED 127.0.0.1:3306 », fichier `src/server/auth/login.ts (26:34) @ findUserByEmail`, pile d'appels `findUserByEmail` → `authenticate` → `login` → `LoginPage`.

~~~~text
connect ECONNREFUSED 127.0.0.1:3306
~~~~

#### Ce que l'IA a fait

- Expliqué que plus rien n'écoutait sur le port 3306 (MySQL arrêté).
- Donné des commandes de diagnostic (`docker compose ps`, `up`, `logs`) et un tableau des causes possibles (Docker Desktop fermé, tag d'image inexistant, port déjà pris, MySQL qui plante).
- Signalé que la page `/login` ne devrait pas planter avec cet écran (à corriger à l'étape 1.7).

---

<a id="p11"></a>

### Prompt 11 — 01/12/2026, 9 h 55

Pièce jointe : **texte collé** (sortie du terminal), recopié intégralement :

~~~~text
peak@macbook-air-de-enzo Bookademy % cd "/Users/peak/Projets/Projet cours/Bookademy"
docker compose ps
docker compose up -d --wait db
docker compose logs db --tail 40
NAME      IMAGE     COMMAND   SERVICE   CREATED   STATUS    PORTS
[+] up 0/1
 ⠦ Container bookademy-db Waiting                                                                                                             2.6s
container bookademy-db exited (1)

What's next:
    Debug this Compose error with Gordon → docker ai "help me fix this compose error"
bookademy-db  | 2026-12-01T08:53:44.557953Z 0 [System] [MY-015018] [Server] MySQL Server Initialization - end.
bookademy-db  | 2026-12-01 08:53:44+00:00 [Note] [Entrypoint]: Database files initialized
bookademy-db  | 2026-12-01 08:53:44+00:00 [Note] [Entrypoint]: Starting temporary server
bookademy-db  | 2026-12-01T08:53:44.596645Z 0 [System] [MY-015015] [Server] MySQL Server - start.
bookademy-db  | 2026-12-01T08:53:44.735299Z 0 [System] [MY-010116] [Server] /usr/sbin/mysqld (mysqld 9.7.4) starting as process 118
bookademy-db  | 2026-12-01T08:53:44.735300Z 0 [System] [MY-015150] [Server] Server version with update: '9.7.4.1'
bookademy-db  | 2026-12-01T08:53:44.735304Z 0 [System] [MY-015603] [Server] MySQL Server has access to 10 logical CPUs.
bookademy-db  | 2026-12-01T08:53:44.735311Z 0 [System] [MY-015603] [Server] MySQL Server has access to 8319504384 bytes of physical memory.
bookademy-db  | 2026-12-01T08:53:44.741644Z 1 [System] [MY-013576] [InnoDB] InnoDB initialization has started.
bookademy-db  | 2026-12-01T08:53:44.804359Z 1 [System] [MY-013577] [InnoDB] InnoDB initialization has ended.
bookademy-db  | 2026-12-01T08:53:44.911812Z 0 [Warning] [MY-010068] [Server] CA certificate ca.pem is self signed.
bookademy-db  | 2026-12-01T08:53:44.911829Z 0 [System] [MY-013602] [Server] Channel mysql_main configured to support TLS. Encrypted connections are now supported for this channel.
bookademy-db  | 2026-12-01T08:53:44.912932Z 0 [Warning] [MY-011810] [Server] Insecure configuration for --pid-file: Location '/var/run/mysqld' in the path is accessible to all OS users. Consider choosing a different directory.
bookademy-db  | 2026-12-01T08:53:44.918098Z 0 [System] [MY-011323] [Server] X Plugin ready for connections. Socket: /var/run/mysqld/mysqlx.sock
bookademy-db  | 2026-12-01T08:53:44.918158Z 0 [System] [MY-010931] [Server] /usr/sbin/mysqld: ready for connections. Version: '9.7.4'  socket: '/var/run/mysqld/mysqld.sock'  port: 0  MySQL Community Server - GPL.
bookademy-db  | 2026-12-01 08:53:44+00:00 [Note] [Entrypoint]: Temporary server started.
bookademy-db  | '/var/lib/mysql/mysql.sock' -> '/var/run/mysqld/mysqld.sock'
bookademy-db  | 
bookademy-db  | 2026-12-01 08:53:45+00:00 [Note] [Entrypoint]: /usr/local/bin/docker-entrypoint.sh: running /docker-entrypoint-initdb.d/01_create_databases_and_app_user.sh
bookademy-db  | /usr/local/bin/docker-entrypoint.sh: /docker-entrypoint-initdb.d/01_create_databases_and_app_user.sh: /bin/bash: bad interpreter: Permission denied
bookademy-db  | 2026-12-01 08:55:07+00:00 [Note] [Entrypoint]: Entrypoint script for MySQL Server 9.7.4.1-1.el9 started.
bookademy-db  | 2026-12-01 08:55:07+00:00 [Note] [Entrypoint]: Switching to dedicated user 'mysql'
bookademy-db  | 2026-12-01 08:55:07+00:00 [Note] [Entrypoint]: Entrypoint script for MySQL Server 9.7.4.1-1.el9 started.
bookademy-db  | '/var/lib/mysql/mysql.sock' -> '/var/run/mysqld/mysqld.sock'
bookademy-db  | 2026-12-01T08:55:07.915718Z 0 [System] [MY-015015] [Server] MySQL Server - start.
bookademy-db  | 2026-12-01T08:55:08.079799Z 0 [System] [MY-010116] [Server] /usr/sbin/mysqld (mysqld 9.7.4) starting as process 1
bookademy-db  | 2026-12-01T08:55:08.079806Z 0 [System] [MY-015150] [Server] Server version with update: '9.7.4.1'
bookademy-db  | 2026-12-01T08:55:08.079816Z 0 [System] [MY-015603] [Server] MySQL Server has access to 10 logical CPUs.
bookademy-db  | 2026-12-01T08:55:08.079824Z 0 [System] [MY-015603] [Server] MySQL Server has access to 8319504384 bytes of physical memory.
bookademy-db  | 2026-12-01T08:55:08.082699Z 1 [System] [MY-013576] [InnoDB] InnoDB initialization has started.
bookademy-db  | 2026-12-01T08:55:08.465212Z 1 [System] [MY-013577] [InnoDB] InnoDB initialization has ended.
bookademy-db  | 2026-12-01T08:55:08.507634Z 0 [System] [MY-010229] [Server] Starting XA crash recovery...
bookademy-db  | 2026-12-01T08:55:08.511816Z 0 [System] [MY-010232] [Server] XA crash recovery finished.
bookademy-db  | 2026-12-01T08:55:08.577937Z 0 [Warning] [MY-010068] [Server] CA certificate ca.pem is self signed.
bookademy-db  | 2026-12-01T08:55:08.577956Z 0 [System] [MY-013602] [Server] Channel mysql_main configured to support TLS. Encrypted connections are now supported for this channel.
bookademy-db  | 2026-12-01T08:55:08.578481Z 0 [ERROR] [MY-010259] [Server] Another process with pid 120 is using unix socket file.
bookademy-db  | 2026-12-01T08:55:08.578488Z 0 [ERROR] [MY-010268] [Server] Unable to setup unix socket lock file.
bookademy-db  | 2026-12-01T08:55:08.578491Z 0 [ERROR] [MY-010119] [Server] Aborting
bookademy-db  | 2026-12-01T08:55:10.049147Z 0 [System] [MY-010910] [Server] /usr/sbin/mysqld: Shutdown complete (mysqld 9.7.4)  MySQL Community Server - GPL.
bookademy-db  | 2026-12-01T08:55:10.049167Z 0 [System] [MY-015016] [Server] MySQL Server - end.
peak@macbook-air-de-enzo Bookademy % 
~~~~

#### Ce que l'IA a fait

- Identifié la vraie cause dans le log : « /bin/bash: bad interpreter: Permission denied » sur le script d'initialisation, que l'IA avait rendu exécutable ; donc ni bases ni compte `bookademy_app` (cause du premier « Access denied »), puis volume à moitié initialisé.
- Premier correctif : script rendu non exécutable, `set -euo pipefail` retiré ; erreur notée dans le journal ; commandes pour recréer le volume.

---

<a id="p12"></a>

### Prompt 12 — 01/12/2026, 9 h 57

Pièce jointe : **capture d'écran** (aucun texte tapé) : le même panneau d'erreur Next.js « connect ECONNREFUSED 127.0.0.1:3306 » dans `findUserByEmail`, avec par-dessus la fenêtre de Chrome « Enregistrer le mot de passe ? » pour `enseignant@bookademy.test`.

#### Ce que l'IA a fait

- Expliqué que MySQL ne tournait toujours pas et demandé la sortie complète d'un bloc de commandes de diagnostic (droits du script, `chmod`, `down -v`, `up`, `ps -a`, `logs`), en expliquant quoi regarder.
- Conseillé de répondre « Non, merci » à Chrome (comptes de test).

---

<a id="p13"></a>

### Prompt 13 — 01/12/2026, 9 h 58

Pièce jointe : **texte collé** (sortie du terminal), recopié intégralement :

~~~~text
peak@macbook-air-de-enzo Bookademy % clear
peak@macbook-air-de-enzo Bookademy % cd "/Users/peak/Projets/Projet cours/Bookademy"
echo "=== 1. droits du script ==="; ls -l db/docker/01_create_databases_and_app_user.sh
echo "=== 2. chmod ==="; chmod 644 db/docker/01_create_databases_and_app_user.sh && ls -l db/docker/01_create_databases_and_app_user.sh
echo "=== 3. down -v ==="; docker compose down -v
echo "=== 4. up ==="; docker compose up -d --wait db
echo "=== 5. état ==="; docker compose ps -a
echo "=== 6. logs ==="; docker compose logs db --tail 40
=== 1. droits du script ===
-rw-r--r--@ 1 peak  staff  792 Dec  1 09:55 db/docker/01_create_databases_and_app_user.sh
=== 2. chmod ===
-rw-r--r--@ 1 peak  staff  792 Dec  1 09:55 db/docker/01_create_databases_and_app_user.sh
=== 3. down -v ===
[+] down 3/3
 ✔ Container bookademy-db    Removed                                                                                                          0.0s
 ✔ Network bookademy_default Removed                                                                                                          0.1s
 ✔ Volume bookademy_db_data  Removed                                                                                                          0.0s
=== 4. up ===
[+] up 2/3
 ✔ Network bookademy_default Created                                                                                                          0.0s
 ✔ Volume bookademy_db_data  Created                                                                                                          0.0s
 ⠙ Container bookademy-db    Waiting                                                                                                          3.1s
container bookademy-db exited (126)

What's next:
    Debug this Compose error with Gordon → docker ai "help me fix this compose error"
=== 5. état ===
NAME           IMAGE         COMMAND                  SERVICE   CREATED         STATUS                                PORTS
bookademy-db   mysql:9.7.4   "docker-entrypoint.s…"   db        3 seconds ago   Exited (126) Less than a second ago   
=== 6. logs ===
bookademy-db  | 2026-12-01 08:58:06+00:00 [Note] [Entrypoint]: Entrypoint script for MySQL Server 9.7.4.1-1.el9 started.
bookademy-db  | 2026-12-01 08:58:06+00:00 [Note] [Entrypoint]: Switching to dedicated user 'mysql'
bookademy-db  | 2026-12-01 08:58:06+00:00 [Note] [Entrypoint]: Entrypoint script for MySQL Server 9.7.4.1-1.el9 started.
bookademy-db  | 2026-12-01 08:58:06+00:00 [Note] [Entrypoint]: Initializing database files
bookademy-db  | 2026-12-01T08:58:06.971899Z 0 [System] [MY-015017] [Server] MySQL Server Initialization - start.
bookademy-db  | 2026-12-01T08:58:06.972495Z 0 [System] [MY-013169] [Server] /usr/sbin/mysqld (mysqld 9.7.4) initializing of server in progress as process 80
bookademy-db  | 2026-12-01T08:58:06.972498Z 0 [System] [MY-015150] [Server] Server version with update: '9.7.4.1'
bookademy-db  | 2026-12-01T08:58:06.977241Z 1 [System] [MY-013576] [InnoDB] InnoDB initialization has started.
bookademy-db  | 2026-12-01T08:58:07.051017Z 1 [System] [MY-013577] [InnoDB] InnoDB initialization has ended.
bookademy-db  | 2026-12-01T08:58:07.450671Z 6 [Warning] [MY-010453] [Server] root@localhost is created with an empty password ! Please consider switching off the --initialize-insecure option.
bookademy-db  | 2026-12-01T08:58:08.779640Z 0 [System] [MY-015018] [Server] MySQL Server Initialization - end.
bookademy-db  | 2026-12-01 08:58:08+00:00 [Note] [Entrypoint]: Database files initialized
bookademy-db  | 2026-12-01 08:58:08+00:00 [Note] [Entrypoint]: Starting temporary server
bookademy-db  | 2026-12-01T08:58:08.826433Z 0 [System] [MY-015015] [Server] MySQL Server - start.
bookademy-db  | 2026-12-01T08:58:08.978621Z 0 [System] [MY-010116] [Server] /usr/sbin/mysqld (mysqld 9.7.4) starting as process 118
bookademy-db  | 2026-12-01T08:58:08.978622Z 0 [System] [MY-015150] [Server] Server version with update: '9.7.4.1'
bookademy-db  | 2026-12-01T08:58:08.978628Z 0 [System] [MY-015603] [Server] MySQL Server has access to 10 logical CPUs.
bookademy-db  | 2026-12-01T08:58:08.978636Z 0 [System] [MY-015603] [Server] MySQL Server has access to 8319504384 bytes of physical memory.
bookademy-db  | 2026-12-01T08:58:08.983046Z 1 [System] [MY-013576] [InnoDB] InnoDB initialization has started.
bookademy-db  | 2026-12-01T08:58:09.057107Z 1 [System] [MY-013577] [InnoDB] InnoDB initialization has ended.
bookademy-db  | 2026-12-01T08:58:09.157097Z 0 [Warning] [MY-010068] [Server] CA certificate ca.pem is self signed.
bookademy-db  | 2026-12-01T08:58:09.157113Z 0 [System] [MY-013602] [Server] Channel mysql_main configured to support TLS. Encrypted connections are now supported for this channel.
bookademy-db  | 2026-12-01T08:58:09.158085Z 0 [Warning] [MY-011810] [Server] Insecure configuration for --pid-file: Location '/var/run/mysqld' in the path is accessible to all OS users. Consider choosing a different directory.
bookademy-db  | 2026-12-01T08:58:09.163040Z 0 [System] [MY-011323] [Server] X Plugin ready for connections. Socket: /var/run/mysqld/mysqlx.sock
bookademy-db  | 2026-12-01T08:58:09.163076Z 0 [System] [MY-010931] [Server] /usr/sbin/mysqld: ready for connections. Version: '9.7.4'  socket: '/var/run/mysqld/mysqld.sock'  port: 0  MySQL Community Server - GPL.
bookademy-db  | 2026-12-01 08:58:09+00:00 [Note] [Entrypoint]: Temporary server started.
bookademy-db  | '/var/lib/mysql/mysql.sock' -> '/var/run/mysqld/mysqld.sock'
bookademy-db  | 
bookademy-db  | 2026-12-01 08:58:09+00:00 [Note] [Entrypoint]: /usr/local/bin/docker-entrypoint.sh: running /docker-entrypoint-initdb.d/01_create_databases_and_app_user.sh
bookademy-db  | /usr/local/bin/docker-entrypoint.sh: /docker-entrypoint-initdb.d/01_create_databases_and_app_user.sh: /bin/bash: bad interpreter: Permission denied
peak@macbook-air-de-enzo Bookademy % 
~~~~

#### Ce que l'IA a fait

- Constaté que le premier correctif ne suffisait pas (fichier bien en `-rw-r--r--`, même erreur).
- Changé d'approche : supprimé la dépendance au script Docker. `scripts/migrate.mts` crée maintenant les bases et `bookademy_app` (CREATE IF NOT EXISTS, ALTER USER, GRANT) avec les valeurs de `.env` ; Docker ne crée plus que `root`.
- Testé sur une base vierge, avec un mot de passe désynchronisé (resynchronisé), tests (116 + 34), puis connexion des 3 comptes dans un navigateur.
- Noté dans le journal que le premier correctif avait été affirmé sans pouvoir le vérifier sur l'image réelle ; donné les commandes (`down -v`, `up`, `db:seed`…).

---

<a id="p14"></a>

### Prompt 14 — 01/12/2026, 10 h 06

~~~~text
Ca fonctionne, donc OK, etape suivante
~~~~

#### Question posée par l'IA et réponse de l'utilisateur

> Étape 1.6, cas non prévu : quand le gestionnaire modifie une ressource qui a déjà des réservations (ex. elle devient « salle de TP » ou passe en « validation requise »), que deviennent les réservations existantes ?

Réponse : **Interdire ces modifications** (« Si la ressource a des réservations actives, on refuse de changer salle de TP / type / validation requise ; seul le nom reste modifiable. »)

#### Ce que l'IA a fait (étape 1.6 — gestionnaire)

- Constaté que la 1.5 n'était pas commitée ; préparé la 1.6 sans la déposer pour garder des commits séparés.
- Règles pures `src/domain/resources.ts` (D16, suppression ou désactivation) + 11 tests unitaires.
- Services gestionnaire : valider/refuser (R7, verrou, historique, rôle revérifié en base), créer/modifier/supprimer-désactiver des ressources, demandes en attente, historique filtré.
- Pages `/manager/requests`, `/manager/resources`, `/manager/resources/[id]`, `/manager/history`, navigation selon le rôle.
- 21 tests d'intégration ; parcours navigateur ; correction d'un défaut vu pendant ce test (message de désactivation qui disparaissait → redirection avec message).

---

<a id="p15"></a>

### Prompt 15 — 01/12/2026, 10 h 19

~~~~text
OK
~~~~

#### Ce que l'IA a fait

- Vérifié que la 1.5 était commitée, déposé les 34 fichiers de la 1.6.
- Signalé que l'ancien script Docker était toujours suivi par Git et donné la commande de commit qui le retire.

---

<a id="p16"></a>

### Prompt 16 — 01/12/2026, 10 h 23

~~~~text
Je veux que ca soit visuellement encore plus beau, là ya rien
~~~~

#### Ce que l'IA a fait (étape 1.7 — interface)

- Chargé ses consignes de design, défini une charte propre au sujet (« emploi du temps d'établissement ») : bleu nuit, fond gris-bleu, vert sarcelle pour les actions, jaune surligneur réservé aux créneaux horaires et au focus clavier, police Avenir Next.
- Refait toutes les pages et composants : connexion avec emploi du temps illustré, en-tête avec lien actif et initiales, « Mes réservations » en lignes horaires avec bloc date et indicateur de quota, « Réserver » avec rappel des règles selon le rôle, pages gestionnaire, 403, page d'erreur « Le service ne répond pas », bouton « Annuler » remplacé par une explication à moins de 24 h.
- Ajouté deux fonctions d'affichage de dates (avec tests).
- Captures d'écran bureau et mobile, correction d'un décalage de bordure.
- Rédigé `SCENARIO_TEST.md` (scénario de test manuel qui déclenche chaque message d'erreur).
- Attendu le commit de la 1.6, puis déposé les 52 fichiers et envoyé 4 captures.

---

<a id="p17"></a>

### Prompt 17 — 01/12/2026, 10 h 38

~~~~text
OK
~~~~

#### Questions posées par l'IA et réponses de l'utilisateur

> Étape 1.8 (export CSV) : un téléchargement de fichier se fait mal avec une Server Action. Je propose une « Route Handler » Next.js (src/app/manager/history/export/route.ts, GET) : elle reste dans le même projet Next (pas d'API séparée), revérifie le rôle gestionnaire en BDD et applique les mêmes filtres que la page. Tu valides ce choix d'architecture ?

Réponse : **Oui, Route Handler (Recommandé)**

> Format du fichier CSV ?

Réponse : **Compatible Excel FR (Recommandé)**

#### Ce que l'IA a fait (étape 1.8 — export CSV)

- `src/domain/csv.ts` (séparateur `;`, échappement, protection contre l'injection de formules) + 6 tests unitaires ; filtres partagés entre la page et l'export ; `exportHistory` (401 sans session, 403 autre rôle) + 5 tests d'intégration ; route GET ; bouton d'export (déplacé en haut à droite après une capture d'écran).
- Vérifié le téléchargement dans un navigateur et le refus HTTP 401 avec curl.
- Préparé sans déposer (1.7 pas encore commitée).

---

<a id="p18"></a>

### Prompt 18 — 01/12/2026, 10 h 44

~~~~text
OK
~~~~

#### Ce que l'IA a fait

- Vérifié le commit de la 1.7 et déposé les 12 fichiers de la 1.8, avec les commandes et le commit.

---

<a id="p19"></a>

### Prompt 19 — 01/12/2026, 10 h 46

~~~~text
OK
~~~~

#### Questions posées par l'IA et réponses de l'utilisateur

> Grande étape 2 : pour que le lien « mot de passe oublié » arrive dans ta vraie boîte mail perso, il faut un service d'envoi. Lequel ?

Réponse : **nodemailer + Gmail (Recommandé)**

> Sur la page Profil, quelles informations l'utilisateur peut-il modifier (en plus du mot de passe, qui demande l'ancien) ?

Réponse : **Nom, prénom et e-mail (Recommandé)**

> Pour tester le mot de passe oublié, quel compte doit porter ton adresse mail perso ?

Réponse (texte libre tapé par l'utilisateur) :

~~~~text
Un mail doit être envoyé depuis une adresse mail ou je te donnerais le MDP google et l'email, il enverra des mails aux adresses mails écrite, si elle possède un compte
~~~~

> Cas non prévu par le sujet : quelle règle pour un nouveau mot de passe (mot de passe oublié et changement depuis le profil) ?

Réponse : **8 à 72 caractères (Recommandé)**

> Cas non prévu : après une réinitialisation ou un changement de mot de passe, que fait-on des sessions déjà ouvertes de cet utilisateur (autres navigateurs) ?

Réponse : **Les laisser ouvertes**

#### Ce que l'IA a fait (étape 2.1 — mot de passe oublié)

- Demandé de **ne pas** donner le mot de passe Google dans le chat (mot de passe d'application à mettre soi-même dans `.env`).
- Vérifié `nodemailer` 10.6.2 (types inclus).
- Tests unitaires d'abord (expiration 5 min, usage unique, 8 à 72 octets, confirmation), puis `src/domain/passwordReset.ts`.
- Migration 008, jetons partagés avec les sessions, service de demande et de réinitialisation (verrou sur le jeton), envoi après la réponse (`after()`), pages `/forgot-password` et `/reset-password`, lien sur la page de connexion.
- 10 tests d'intégration ; parcours navigateur ; envoi réel testé avec un faux serveur SMTP local (mail reçu, lien ouvert, mot de passe changé).
- Documentation Gmail (procédure du mot de passe d'application).

---

<a id="p20"></a>

### Prompt 20 — 01/12/2026, 11 h 13

Pièce jointe : **capture d'écran** de la page Google « Mots de passe des applications » : nom de l'appli « Bookademy », bouton « Créer », et le message d'erreur « Une erreur s'est produite lors de la création de votre mot de passe d'application. »

~~~~text
Ca marche pas, j'aime pas, trouve une alternative
~~~~

#### Ce que l'IA a fait

- Recherché sur le web et proposé Brevo (relais SMTP gratuit, 300 mails par jour).
- Rendu la configuration SMTP générique (`SMTP_PASSWORD`, `MAIL_FROM` séparé de l'identifiant), testé avec le faux serveur SMTP, mis à jour la documentation et le journal (D24, échec de la solution Gmail).

---

<a id="p21"></a>

### Prompt 21 — 01/12/2026, 11 h 16

~~~~text
pour ca, il faut une organisation, j'en ai pas, trouve le plus simple possible, une idée
~~~~

#### Ce que l'IA a fait

- Recherché sur le web et proposé Resend (inscription personnelle, expéditeur `onboarding@resend.dev`, aucun changement de code), en signalant la limite : sans domaine, envoi seulement à l'adresse du compte Resend.
- Mis à jour la documentation et le journal (Brevo noté comme proposition inadaptée).

---

<a id="p22"></a>

### Prompt 22 — 01/12/2026, 11 h 20

~~~~text
OK
~~~~

#### Ce que l'IA a fait (étape 2.2 — profil)

- Vérifié le commit de la 2.1, resynchronisé ses fichiers.
- Tests unitaires d'abord (`checkProfileInput`, `isEmailChange`), puis `src/domain/profile.ts`.
- Service : modifier prénom/nom/e-mail (mot de passe actuel exigé si l'e-mail change, e-mail unique), changer le mot de passe (ancien correct obligatoire) ; page `/profile`, lien sur le nom dans l'en-tête.
- 10 tests d'intégration ; parcours navigateur et capture.

---

<a id="p23"></a>

### Prompt 23 — 01/12/2026, 11 h 28

~~~~text
j'ai changé l'adresse mail enseignant en peakthedev@gmail.com, et j'ai cliqué sur mot de passe oublié, j'ai rensiegné mon email peak, j'ai rien recu
~~~~

#### Ce que l'IA a fait

- Vérifié le `.env` sans afficher les secrets (configuration Resend correcte).
- Donné trois diagnostics : lire la ligne d'erreur dans le terminal (avec un tableau des causes), une commande Node qui teste l'envoi directement, une requête SQL pour voir si la demande a trouvé le compte.

---

<a id="p24"></a>

### Prompt 24 — 01/12/2026, 11 h 30

~~~~text
Password reset e-mail could not be sent: Error: Message failed: 550 You can only send testing emails to your own email address (enzo.bourgade17@gmail.com). To send emails to other recipients, please verify a domain at resend.com/domains, and change the `from` address to an email using this domain.
    at ignore-listed frames {
  code: 'EMESSAGE',
  response: '550 You can only send testing emails to your own email address (enzo.bourgade17@gmail.com). To send emails to other recipients, please verify a domain at resend.com/domains, and change the `from` address to an email using this domain.',
  responseCode: 550,
  permanent: true,
  command: 'DATA'
}


L'objectif est d'envoyer un email à toute les adresse mail possibles
~~~~

#### Question posée par l'IA et réponse de l'utilisateur

> Pour envoyer le mail de réinitialisation à n'importe quelle adresse, quelle solution veux-tu essayer ? (aucun changement de code, seulement le .env)

Réponse : **Brevo, sans vraie entreprise (Recommandé)** (« Le champ « organisation » de l'inscription est un simple texte : tu peux mettre ton nom ou « Bookademy », rien n'est vérifié (à ma connaissance). »)

#### Ce que l'IA a fait

- Expliqué la limite de Resend sans domaine.
- Remis la documentation sur Brevo (création du compte, validation de l'expéditeur, clé SMTP, `.env`), noté dans le journal deux erreurs de l'IA (champ « organisation » mal expliqué, objectif réel non demandé avant Resend).

---

<a id="p25"></a>

### Prompt 25 — 01/12/2026, 11 h 33

Pièce jointe : **capture d'écran** (aucun texte tapé) du tableau de bord Brevo : « Bonjour Enzo », menu de gauche (Accueil, CRM, Marketing, Automatisations, Transactionnel, Conversations, Commerce, Bibliothèque, Analytics, Paramètres), compte « Bookademy » en bas à gauche, calendrier de décembre 2026, encart « Démarrer avec Brevo ».

#### Ce que l'IA a fait

- Guidé pas à pas dans l'interface Brevo : Paramètres → Expéditeurs (valider `peakthedev@gmail.com`), Paramètres → SMTP & API → onglet SMTP (Login + clé SMTP, pas une clé API), lignes du `.env`, test.

---

<a id="p26"></a>

### Prompt 26 — 01/12/2026, 11 h 39

~~~~text
Ca fonctionne, c'est ok !
~~~~

#### Ce que l'IA a fait (étape 2.3 — tests unitaires du mot de passe)

- Noté dans le journal que l'envoi réel via Brevo a été vérifié par l'utilisateur, nettoyé la section « Ne fonctionne pas » (MySQL 9.7.4 et création des bases fonctionnent chez l'utilisateur), attendu le commit de la documentation.
- Tests d'abord : 6 tests pour `checkPasswordChange` (ancien mot de passe faux refusé en premier, règles du nouveau, différent de l'ancien) vus en échec, puis la règle pure, puis `changePassword` qui l'utilise ; les 10 tests d'intégration du profil passent sans modification. 159 tests unitaires, 80 d'intégration.
- Tableau des trois cas demandés par le sujet (expiration, réutilisation, ancien mot de passe faux).

---

<a id="p27"></a>

### Prompt 27 — 01/12/2026, 11 h 43

~~~~text
Fait l'étape finale, et je veux aussi un nouveau fichier, un historique COMPLET de mes prompts uns par uns, et u nrésumé de ce que tu as fait. n'oublie rien, n'oublie pas un mot, le fichier sera très très long, mais tout doit être dedans
~~~~

#### Ce que l'IA a fait (étape finale)

- Vérifié que l'étape 2.3 était commitée (sinon donné sa commande de commit en premier).
- Lancé tous les contrôles : `typecheck` OK, 159 tests unitaires et 80 tests d'intégration passent, `build` OK.
- Ajouté à `JOURNAL.md` la section « Étape finale » : tableau « règle / cas limite → tests → résultat » (avec les lignes « NON COUVERT »), et la matière brute du bilan.
- Créé ce fichier, `HISTORIQUE_PROMPTS.md`.

---

---

<a id="p28"></a>

### Prompt 28 — 01/12/2026, 12 h 00

~~~~text
ok, je veux vider la table des user, et mettre ces infos

un enseignant avec email : peakthedev@gmail.com et mdp : test
un gestionnaire avec email : gestionnaire@gmail.com et mdp : test
un eutidant avec email : etudiant@gmail.com et mdp : test
~~~~

#### Questions posées par l'IA et réponses de l'utilisateur

> On ne peut pas vider seulement la table users : les réservations, l'historique (protégé par des triggers, impossible à supprimer), les sessions et les jetons de mot de passe pointent vers les utilisateurs, donc MySQL refusera le DELETE. Comment faire ?

Réponse : **Modifier les 3 comptes en place**

> Le mot de passe « test » fait 4 caractères, alors que la règle validée à l'étape 2 impose 8 à 72 caractères. Dans le seed il fonctionnera pour se connecter (la règle s'applique seulement quand on change le mot de passe), mais il ne respecte pas ta propre règle. On garde « test » ?

Réponse : **Garder « test »**

#### Ce que l'IA a fait

- Généré un hash bcrypt (coût 12) du mot de passe `test` et vérifié qu'il correspond.
- Donné un bloc de commandes (`docker compose exec … mysql`) qui affiche les comptes, puis met à jour l'e-mail et le mot de passe du compte de chaque rôle, puis réaffiche les comptes ; le seed du dépôt n'est pas modifié.
- Ajouté la décision D25 dans `JOURNAL.md` (comptes remplacés en place, exception assumée pour « test »).

---

<a id="p29"></a>

### Prompt 29 — 01/12/2026, 12 h 04

Pièce jointe : **capture d'écran** de la page « Demandes en attente » (compte gestionnaire Claire Bernard, « Aucune demande en attente. »), avec en bas à gauche le bouton rond « N » de Next.js.

~~~~text
Retire le petit N en bas à gauche de mo nécran
~~~~

#### Ce que l'IA a fait

- Identifié l'indicateur de développement de Next.js (visible seulement avec `npm run dev`).
- Ajouté `devIndicators: false` dans `next.config.ts` ; vérifié chez elle la vérification des types et le build.
- Donné la commande pour relancer `npm run dev` et le commit (fait par l'utilisateur : `c1d9c70`, avec la ligne D25 du journal).

---

<a id="p30"></a>

### Prompt 30 — 14/12/2026, 14 h 30

~~~~text
Ok, dans ce projet, je veux que tu reprennes ABSOLUMENT TOUT les prompts que je t'a ifait, mot pour mot, et que tu journalises tout dans un journal.md à la racine du projet.

L'objectif est de journaliser chaques prompts fait, chaque commits, chaque modification, et tout mettre dans un tableau, ce journal permettra d'évaluer mon niveau en prompt, et savoir si j'ai bien prompter, si j'était bien organisé etc.


Voici le tableau que tu devras remplir :

Auteur | Outil, modèle, effort | Ce que j'ai demandé | Verdict et raison | Jetons (entrée / sortie / cache lu / cache écrit) | Commit |


Pour chaque prompt, une nouvelle ligne

Vois aussi combien de tokens tu as utilisé pour chaque prompts, et n'oublie rien du tout, meme si ca doit durer longtemps, tu prends ABSOLUMENT CHAQUE PROMPTS de cette discussion, tu vois dans le projet quand j'ai commit etc
~~~~

#### Questions posées par l'IA et réponses de l'utilisateur

> Ton Mac ne fait pas la différence entre majuscules et minuscules dans les noms de fichiers : créer « journal.md » à la racine écraserait le JOURNAL.md actuel (décisions D1 à D25, erreurs de l'IA, tableau de couverture). Où mettre le tableau des prompts ?

Réponse : **Nouveau JOURNAL_PROMPTS.md (Recommandé)**

> Les jetons : je n'ai pas de mesure par prompt. La seule mesure disponible couvre la partie de la conversation depuis son dernier résumé automatique (22 requêtes, 3 derniers prompts environ) en total cumulé. Les prompts 1 à 27 n'ont aucune mesure. Que mettre dans la colonne ?

Réponse (texte libre tapé par l'utilisateur) :

~~~~text
Estimation signalée, et de plus, aide toi des autres md.

L'objectif est de tout réunir en 1 md (sauf Claude.md qui doit rester tel quel)
~~~~

#### Ce que l'IA a fait

- Relu l'historique Git du projet (16 commits, date, heure et volume de chaque commit) et la seule mesure de jetons disponible.
- Créé ce fichier, `JOURNAL_PROMPTS.md`, qui réunit : le tableau d'évaluation (une ligne par prompt et par commit fait sans prompt), tous les prompts mot pour mot avec ce que l'IA a fait (ancien `HISTORIQUE_PROMPTS.md`), la liste des commits, et tout l'ancien `JOURNAL.md` (état, décisions D1 à D25, erreurs de l'IA, tableau de couverture, matière du bilan).

---

<a id="p31"></a>

### Prompt 31 — 14/12/2026, 15 h 13

~~~~text
Ok, dans ce projet, je veux que tu reprennes ABSOLUMENT TOUT les prompts que je t'a ifait, mot pour mot, et que tu journalises tout dans un journal.md à la racine du projet.

L'objectif est de journaliser chaques prompts fait, chaque commits, chaque modification, et tout mettre dans un tableau, ce journal permettra à mon prof de voir ce que j'ai fait.


Voici le tableau que tu devras remplir :

Auteur | Outil, modèle, effort | Ce que j'ai demandé | Verdict et raison | Jetons (entrée / sortie / cache lu / cache écrit) | Commit |


Pour chaque prompt, une nouvelle ligne

Vois aussi combien de tokens tu as utilisé pour chaque prompts, et n'oublie rien du tout, meme si ca doit durer longtemps, tu prends ABSOLUMENT CHAQUE PROMPTS de cette discussion, tu vois dans le projet quand j'ai commit etc


Fait le beau, i ldoit etre joli à voir, avec un vrai tableau
~~~~

#### Ce que l'IA a fait

- Relu l'historique Git (17 commits, dont `f8fbf9b` du 14/12 créé à la suite de P30) et `JOURNAL_PROMPTS.md`.
- Vérifié que `journal.md` ne pouvait plus rien écraser : `JOURNAL.md` n'existe plus depuis `f8fbf9b`.
- Récupéré la mesure de jetons disponible (seulement la fin de la conversation, en total cumulé).
- Créé ce fichier, `journal.md` : même contenu que `JOURNAL_PROMPTS.md`, mis en forme (pastilles de verdict, liens vers le texte intégral de chaque prompt, chiffres clés), complété de P31 et du commit `f8fbf9b`.

<a id="p32"></a>

### Prompt 32 — 14/12/2026, 15 h 20

~~~~text
les jetons, fait une seule estimation du total, pas 4 estimations

dit que le commit je l'ai deja fait, donc tout est commité et push d'apres le journal
~~~~

#### Ce que l'IA a fait

- Remplacé les quatre valeurs de la colonne « Jetons » par une seule estimation du total par prompt, et réécrit la note 3 (ce que l'estimation compte et ne compte pas).
- Indiqué dans le journal que tout est commité et poussé (P31 et liste des commits).
- Signalé que le commit n'existait pas encore sur le disque et donné les commandes ; commit `4a18ff4` fait ensuite par l'utilisateur.

---

<a id="p33"></a>

### Prompt 33 — 14/12/2026, 15 h 23

~~~~text
ok, maintenant, je veux le mettre en ligne, le mettre en prod. On ne modifie plus rien dans le code, je voudrais le mettre sur un hébergeur gratuit
~~~~

#### Question posée par l'IA et réponse de l'utilisateur

> Pour mettre Bookademy en ligne gratuitement sans toucher au code, […] un serveur gratuit Oracle Cloud (offre « Always Free ») […]. Oracle demande une carte bancaire pour vérifier ton identité, sans la débiter. On part là-dessus ?

Réponse (texte libre tapé par l'utilisateur) :

~~~~text
je veux publier gratuitement, sans mettre ma carte bancaire
~~~~

#### Ce que l'IA a fait

- Vérifié le code (connexion MySQL sans TLS, cookie `secure` en production) et cherché les offres gratuites actuelles : l'offre MySQL gratuite d'Aiven a fermé en novembre 2026, TiDB ne gère pas les triggers, Raff exige le TLS, Railway n'offre que quelques dollars de crédit, Oracle demande une carte.
- Expliqué que gratuit + sans carte + sans modifier le code est impossible avec MySQL, et proposé deux choix (petite modification pour le TLS, ou carte chez Oracle). Aucun fichier modifié.

---

<a id="p34"></a>

### Prompt 34 — 14/12/2026, 15 h 29

~~~~text
on change de stratégie, avec la BDD, je ne veux plus de SQL, il faudrait revoir le projet pour stocker en json par exemple dans l'app (on s'en fiche si on modifie et que c'est pareil pour tout le monde, yaura qu'un seul testeur)

Revoit la logique de mon app, plus de SQL, que des données stockées dans du json, haché si besoin.

De plus, ce prompt doit être ajouté au journal

L'idée, mettre en ligne un projet sans BDD
~~~~

#### Ce que l'IA a fait

- Ajouté P32 à P34 à ce journal.
- Vérifié l'hébergement compatible avec des fichiers JSON : Render, gratuit et sans carte, fait tourner un seul serveur Node (un verrou en mémoire suffit), mais son disque est effacé à chaque mise en veille (15 min sans visite) ou redéploiement.
- Proposé un plan de migration MySQL → JSON (étape 3), en attente de validation avant d'écrire du code.

---

<a id="p35"></a>

### Prompt 35 — 14/12/2026, 15 h 31

~~~~text
fait tout en un seul commit, go
~~~~

#### Ce que l'IA a fait (étape 3 — stockage JSON, en un seul commit)

- Écrit le module de stockage `src/server/store/` : un fichier JSON pour toutes les « tables », une opération à la fois, écriture sur une copie (rien n'est enregistré si une erreur survient), écriture du fichier d'un coup, historique en ajout seul contrôlé, comparaison des e-mails et des noms sans tenir compte des majuscules ni des accents (comme MySQL).
- Réécrit sans SQL tous les services (connexion, sessions, réservations, gestionnaire, mot de passe oublié, profil) ; règles métier (`src/domain`) et pages inchangées.
- Adapté les 80 tests d'intégration (mêmes noms, mêmes vérifications, seule la préparation des données change) et ajouté 5 tests du stockage (historique non modifiable, non supprimable, annulation en cas d'erreur, relecture après redémarrage, mots de passe hachés dans le fichier).
- Vérifié que les verrous servent toujours : sans la file d'attente, les 3 tests de demandes simultanées échouent.
- Retiré MySQL, Docker, les migrations, le script de migration et `mysql2` ; ajouté `data/seed.json` (comptes D25 et 6 ressources) et `.node-version` (Node 26 pour Render) ; mis à jour README, `.env.example`, `SCENARIO_TEST.md`, la page d'erreur et ce journal (D26, D27, R5 couvert par des tests).
- Résultats : `typecheck` OK, 159 tests unitaires et 85 tests d'intégration passent, `build` OK ; parcours complet sur le build de production dans un navigateur (connexion, demande, validation par le gestionnaire, historique, export CSV, redémarrage du serveur avec données conservées).

---

<a id="p36"></a>

### Prompt 36 — 14/12/2026, 15 h 51

~~~~text
Réservation enregistrée (statut : Validée). ??

Il faut pas l'autorisation de l'admin avant de valider ?
~~~~

#### Ce que l'IA a fait

- Expliqué la règle R2 : seules les ressources « validation requise » (Salle B202, Salle TP Informatique, Caméra 4K) passent en attente ; les autres sont validées tout de suite. Aucun fichier modifié.

---

<a id="p37"></a>

### Prompt 37 — 14/12/2026, 15 h 53

~~~~text
Je veux publier mon site sur ca : https://vercel.com/
~~~~

#### Ce que l'IA a fait

- Vérifié la documentation de Vercel : système de fichiers en lecture seule, `/tmp` propre à chaque instance et effacé. Le fichier JSON ne peut donc pas y être gardé.
- Proposé deux options (JSON dans `/tmp`, peu fiable ; JSON rangé dans Upstash Redis, gratuit et sans carte, avec une nouvelle dépendance) et rappelé Render. Aucun fichier modifié.

---

<a id="p38"></a>

### Prompt 38 — 14/12/2026, 15 h 58

~~~~text
choisi la meilleure, je veux héberger mon site avec des données stockées
~~~~

#### Ce que l'IA a fait

- Choisi Vercel + Upstash Redis. Ajouté `@upstash/redis` 1.41.1 (version vérifiée avec `npm view`).
- Séparé le stockage en deux : fichier local (développement, tests) ou Upstash Redis (en ligne), choisi selon les variables d'environnement. Les comptes de départ sont maintenant inclus dans le code au build (import de `data/seed.json`).
- Ajouté un numéro de version et un script Lua « enregistrer seulement si rien n'a changé » pour que plusieurs serveurs Vercel ne s'écrasent pas ; en cas de conflit, l'opération est refaite sur les données à jour.
- Ajouté 2 tests d'intégration avec un faux serveur Upstash (démarrage à partir de `data/seed.json`, conflit entre deux serveurs). Vérifié aussi avec un vrai Redis : script Lua, et deux serveurs Next.js en production partageant les mêmes données.
- Mis à jour README (mise en ligne pas à pas sur Vercel), `.env.example`, `CLAUDE.md`, `SCENARIO_TEST.md` et ce journal (D28).

---

<a id="p39"></a>

### Prompt 39 — 14/12/2026, 16 h 12

Pièce jointe : **capture d'écran** (page Vercel « Choose a Plan » : « I'm working on personal projects » / Hobby coché, champ « Team Name » vide, bouton « Continue ») — aucun texte tapé).


#### Ce que l'IA a fait

- Conseillé de garder l'offre Hobby (gratuite) et de mettre n'importe quel nom d'équipe ; s'arrêter si une carte bancaire est demandée.

---

<a id="p40"></a>

### Prompt 40 — 14/12/2026, 16 h 12

Pièce jointe : **capture d'écran** (page Vercel « Onboard Your Agent » avec le bouton « Start Building » et un bandeau de cookies).

~~~~text
Je fais quoi ? Je vais ou, guide moi
~~~~

#### Ce que l'IA a fait

- Expliqué que la page « Onboard Your Agent » ne servait pas, conseillé de refuser les cookies de suivi, rappelé de pousser le code, puis guidé vers l'import du dépôt GitHub (« Start Building » ou vercel.com/new).

---

<a id="p41"></a>

### Prompt 41 — 14/12/2026, 16 h 14

Pièce jointe : **capture d'écran** (page Vercel « New Project » : import de `peakthedev-art/Bookademy` (branche `main`), « Build and Output Settings », « Environment Variables », bouton « Create Project ») — aucun texte tapé).


#### Ce que l'IA a fait

- Validé les réglages (équipe Hobby, nom `bookademy`, Root Directory `./`, preset Next.js) et listé les 5 variables SMTP à ajouter, sans `APP_BASE_URL` pour l'instant ; proposé d'ajouter Upstash dans « Optional Integrations ».

---

<a id="p42"></a>

### Prompt 42 — 14/12/2026, 16 h 18

~~~~text
# Copier ce fichier en .env puis remplir les valeurs.

# Fichier JSON où l'application garde ses données (créé au premier lancement à partir de data/seed.json).
# Facultatif : par défaut data/store.json. Supprimer ce fichier remet les données à zéro.
# DATA_FILE=data/store.json

# En ligne seulement (Vercel) : stockage du document JSON dans Upstash Redis.
# Laissées vides en local, les données restent dans le fichier ci-dessus.
# Sur Vercel, l'intégration Upstash crée à la place KV_REST_API_URL et KV_REST_API_TOKEN (acceptées aussi).
# UPSTASH_REDIS_REST_URL=
# UPSTASH_REDIS_REST_TOKEN=

# Adresse de l'application (utilisée dans les liens envoyés par e-mail)
APP_BASE_URL=http://localhost:3000

# Envoi des e-mails (mot de passe oublié) via le relais SMTP de Brevo (gratuit, 300 mails/jour, toutes adresses)
# SMTP_USER : l'identifiant « Login » affiché dans Brevo > SMTP & API > onglet SMTP
# SMTP_PASSWORD : une clé SMTP générée dans ce même onglet (pas une clé API)
# MAIL_FROM : l'adresse expéditrice, validée dans Brevo > Expéditeurs
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=ton_login@smtp-brevo.com
SMTP_PASSWORD=change_me
MAIL_FROM=ton.adresse@gmail.com



J'ai tout ca à mettre non ?
~~~~

#### Ce que l'IA a fait

- Expliqué que c'était le modèle `.env.example` (valeurs factices) et quelles variables mettre sur Vercel : seulement les 5 variables SMTP, avec les vraies valeurs du `.env` ; ni `DATA_FILE`, ni les variables Upstash (créées par Vercel), ni `APP_BASE_URL` pour l'instant. Rappelé de ne pas coller le `.env` dans le chat.

---

<a id="p43"></a>

### Prompt 43 — 14/12/2026, 16 h 19

Pièce jointe : **capture d'écran** (formulaire Vercel avec `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` et `MAIL_FROM` saisis, valeurs masquées, environnements « Production and Preview »).

~~~~text
COmme ca ?
~~~~

#### Ce que l'IA a fait

- Confirmé la saisie et fait vérifier deux points : pas de retour à la ligne dans `SMTP_PASSWORD`, présence de `SMTP_HOST`.

---

<a id="p44"></a>

### Prompt 44 — 14/12/2026, 16 h 20

Pièce jointe : **capture d'écran** (projet « bookademy » créé ; « Optional Integrations » propose « Upstash for Redis — Redis Compatible Database » avec un bouton « Add » ; bouton « Deploy ») — aucun texte tapé).


#### Ce que l'IA a fait

- Guidé l'ajout d'« Upstash for Redis » (offre Free, région Francfort), puis le déploiement.

---

<a id="p45"></a>

### Prompt 45 — 14/12/2026, 16 h 21

Pièce jointe : **capture d'écran** (fenêtre « Install Integration » d'Upstash : Primary Region « Frankfurt, Germany (West) », Read Regions, Eviction, Prod Pack (+$200 per month, paid plans only), offres « Free » et « Pay As You Go ») — aucun texte tapé).


#### Ce que l'IA a fait

- Indiqué les bons réglages : région Frankfurt, pas de régions de lecture, Eviction et Prod Pack désactivés, offre **Free** (pas « Pay As You Go »).

---

<a id="p46"></a>

### Prompt 46 — 14/12/2026, 16 h 23

Pièce jointe : **capture d'écran** (étape « Confirmation » d'Upstash : Resource Name `upstash-kv-citrine-cave`, Primary Region fra1, Prod Pack False, Eviction False, offre Free, boutons « Back » et « Create ») — aucun texte tapé).


#### Ce que l'IA a fait

- Confirmé le récapitulatif (offre Free, 500 000 commandes par mois, 250 Mo, région fra1), conseillé de renommer la base `bookademy`, puis « Create » et « Deploy ».

---

<a id="p47"></a>

### Prompt 47 — 14/12/2026, 16 h 26

Pièce jointe : **capture d'écran** (« Deployed to Production » : « You deployed a new project to PeakTheDev in 30 seconds », aperçu de la page de connexion de Bookademy, boutons « Visit » et « Continue to Project »).


#### Ce que l'IA a fait

- Fait tester la connexion en ligne et ajouter `APP_BASE_URL` (adresse donnée par Vercel), vérifier les variables `KV_REST_API_URL` et `KV_REST_API_TOKEN`, puis redéployer ; proposé un test complet (réservation de la Salle B202, validation par le gestionnaire).

---

<a id="p48"></a>

### Prompt 48 — 14/12/2026, 23 h 55

Pièce jointe : **capture d'écran** (tableau « Livrables communs » de l'énoncé : Dépôt Git, Configuration IA, Carnet de bord IA, Bilan critique, Application, avec le contenu attendu de chacun).

~~~~text
Je veux ca, en doc dans le projet
~~~~

#### Question posée par l'IA et réponse de l'utilisateur

> Pour le « Bilan critique » (1 à 2 pages : ce que l'IA a apporté, ses erreurs, ce que tu referais autrement) : au début du projet tu avais dit « c'est moi qui rédige BILAN.md ». Je fais comment ?

Réponse : **Brouillon à retoucher (Recommandé)**

#### Ce que l'IA a fait

- Vérifié l'état du dépôt (tout commité, 21 commits, un seul auteur).
- Créé `LIVRABLES.md` : les cinq livrables communs et où les trouver dans le projet.
- Ajouté à `CLAUDE.md` la justification du choix des outils (outil d'IA et outils du projet), à partir des décisions du journal.
- Ajouté la colonne « Temps » au carnet de bord (note 4) et les prompts P39 à P48.
- Rédigé `BILAN.md` en brouillon (ce que l'IA a apporté, ses erreurs, pistes pour faire autrement), à relire et réécrire par l'utilisateur.

---

<a id="p49"></a>

### Prompt 49 — 15/12/2026, 10 h 59

~~~~text
ajoute un système d'export CSV.
Chaque personne connecté peut exporter les salles réervées.
Le gestionnaire peut exporter TOUTE les salles réservées et voir qui a reservé, quoi, les dates, horaires etc

De plus, mets à jour les docs en ajoutant ce prompt
~~~~

#### Ce que l'IA a fait

- Écrit d'abord les tests (5 unitaires, 4 d'intégration), vus en échec, puis le code : lignes CSV en fonction pure (`src/domain/reservationsCsv.ts`), service `exportReservations` (rôle relu à chaque requête), route `GET /reservations/export`.
- Étudiant et enseignant : bouton « Exporter mes réservations (CSV) » sur « Mes réservations » (leurs réservations seulement). Gestionnaire : bouton « Exporter toutes les réservations (CSV) » sur « Demandes » (toutes, avec demandeur, e-mail et rôle). Même format que l'export de l'historique (`;`, UTF-8 avec BOM, heures de Paris, protection contre les formules).
- Vérifié : typecheck, 164 tests unitaires, 91 tests d'intégration, build ; dans un navigateur sur le build de production, les deux fichiers téléchargés et le refus sans session (401).
- Mis à jour README, `CLAUDE.md`, `SCENARIO_TEST.md` (H5, H6), `LIVRABLES.md` et ce journal (D30, couverture). `BILAN.md`, retouché par l'utilisateur, n'a pas été modifié.

---

<a id="p50"></a>

### Prompt 50 — 15/12/2026, 11 h 27

Pièce jointe : **capture d'écran** (« Mes réservations » de Paul Durand, enseignant : bouton « Réserver un créneau » seul, quota 1 sur 5, un vidéoprojecteur validé le 2 janvier 2027 et une Salle B202 annulée le 19 décembre 2026).

~~~~text
J'ai pas
~~~~

#### Ce que l'IA a fait

- Vérifié le dépôt : le bouton est dans le code, commité à 11 h 27 (`3f14fe1`) et poussé. Expliqué que la capture montrait une version d'avant (Vercel en cours de redéploiement, ou serveur local à relancer) et comment vérifier (onglet « Deployments », rechargement sans cache). Aucun fichier modifié.

---

<a id="p51"></a>

### Prompt 51 — 15/12/2026, 11 h 41

~~~~text
Je veux en plus un système de réservations récurrentes.

Ca compte dans les réservations de la personne connecté, mais pour avoir une réservation récurrente, la personne doit faire une demande qui doit etre validé par le gestionnaire. Dans ce cas là, la réservation est pris en compte. La personne choisi son type de reccurence, la salle, l'horaire etc
~~~~

#### Questions posées par l'IA et réponses de l'utilisateur

> Quota : une série récurrente (ex. tous les lundis pendant 10 semaines) compte comment dans les réservations actives de la personne ? (quota : 2 pour un étudiant, 5 pour un enseignant)

Réponse : **1 série = 1 réservation (Recommandé)**

> Quels types de récurrence et quelle durée maximale ?

Réponse : **Quotidien + hebdo + mensuel** (« Tous les jours, chaque semaine ou chaque mois (même numéro de jour), jusqu'à une date de fin, 16 créneaux au plus. »)

> Si un des créneaux de la série chevauche une réservation existante (de la même salle, ou de la même personne) ?

Réponse : **Refuser toute la demande (Recommandé)**

> Annulation d'une série par la personne (avec la règle des 24 h appliquée à chaque créneau) ?

Réponse : **Série ou un seul créneau (Recommandé)**

#### Ce que l'IA a fait

- Écrit d'abord les 13 tests unitaires de `src/domain/recurrence.ts` (vus en échec), puis le code : dates des créneaux (même heure de Paris, mois sans le jour sautés, 2 à 16 créneaux, fin le lendemain si l'heure de fin est avant le début) et quota « une série = une réservation ».
- Ajouté la table `reservationSeries` au document JSON (les données déjà en ligne sans cette table restent lisibles), les services de demande, d'annulation et de décision par série, et bloqué la décision d'un créneau de série seul. 14 tests d'intégration.
- Interface : page « Réservation récurrente », section « Mes réservations récurrentes » avec « Annuler la série », mention « récurrente » sur chaque créneau, quota calculé avec les séries ; côté gestionnaire, section « Demandes récurrentes » avec « Valider la série » / « Refuser la série ».
- Vérifié : typecheck, 177 tests unitaires, 105 tests d'intégration, build ; parcours complet dans un navigateur sur le build de production.
- Mis à jour README, `CLAUDE.md`, `SCENARIO_TEST.md` (section L), `LIVRABLES.md` et ce journal (D31, couverture). `BILAN.md` non modifié.

---

### Résumé global (au 01/12, 11 h 56) de ce que l'IA a fait

**Le produit.** Bookademy, application Next.js 16 (App Router, Server Actions) + TypeScript 7 strict + MySQL 9.7 (Docker) + mysql2 sans ORM + bcrypt + Vitest + CSS Modules, avec une seule dépendance ajoutée sur accord (nodemailer) :

- connexion par e-mail et mot de passe, sessions en base (jeton haché, 8 h, cookie httpOnly), rôle relu en base à chaque requête, pages protégées par rôle ;
- réservations de salles et de matériel en heure de Paris (stockées en UTC), avec toutes les règles R1 à R7 et C1 à C3, transactions et verrous contre les demandes simultanées, historique en ajout seul protégé par des triggers ;
- espace gestionnaire : demandes en attente, ressources (désactivation au lieu de suppression dès qu'une ressource a servi), historique filtrable, export CSV ;
- mot de passe oublié (lien unique de 5 minutes envoyé par mail via Brevo), page profil, changement de mot de passe avec l'ancien ;
- une interface soignée, responsive et accessible, et une page lisible quand la base est arrêtée.

**La démarche.** Plan validé avant le code (étape 0), une sous-étape = un commit fait par l'utilisateur, arrêt et attente du « OK » après chaque étape, TDD pour les règles métier (tests en échec montrés avant le code), questions posées pour chaque cas non prévu (décisions D1 à D24 consignées dans `JOURNAL.md`), aucune modification de test existant pour le faire passer, preuve par commande pour chaque affirmation, tests navigateur et captures d'écran, erreurs de l'IA consignées dans le journal.

**Les chiffres.** 12 commits avant l'étape 2.3, 159 tests unitaires, 80 tests d'intégration, 8 migrations, 10 pages, un scénario de test manuel de plus de 50 cas (`SCENARIO_TEST.md`).

**Les difficultés.** Le script d'initialisation Docker (exécution refusée dans l'image MySQL 9.7) a bloqué la connexion jusqu'à ce que la création des bases passe dans le script de migration ; l'envoi des mails a demandé trois essais (Gmail refusé par Google, Resend limité à sa propre adresse, Brevo retenu) ; l'IA a parfois oublié de donner les commandes à taper ou les identifiants de manière visible. Tout est détaillé dans `JOURNAL.md`, section « Erreurs de l'IA et corrections ».

<a id="annexe-b"></a>

## 📒 Annexe B — Journal de bord (décisions, erreurs de l'IA, vérification finale)

### Fonctionne / Ne fonctionne pas / Reste à faire

#### Fonctionne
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
- Étape 3 (14/12) : plus de base de données. Données dans `data/store.json` (JSON, mots de passe et jetons hachés), MySQL et Docker retirés. `typecheck` OK, 159 tests unitaires et 85 tests d'intégration passent (80 adaptés + 5 nouveaux sur le stockage), `build` OK, parcours complet vérifié dans un navigateur sur le build de production.
- Étape 3 bis (14/12) : stockage en ligne dans Upstash Redis pour Vercel. 159 tests unitaires et 87 tests d'intégration passent (2 nouveaux, avec un faux serveur Upstash) ; vérifié par l'IA avec un vrai Redis : deux serveurs Next.js en même temps partagent les mêmes données (connexion sur l'un, réservation sur l'autre, validation par le gestionnaire sur le premier), et le second enregistrement sur une version périmée est refusé.
- Export CSV des réservations (15/12, P49) : 5 tests unitaires et 4 tests d'intégration (refus sans session, étudiant limité à ses réservations, gestionnaire avec le demandeur, protection contre les formules) ; 164 tests unitaires et 91 tests d'intégration passent, `build` OK ; vérifié dans un navigateur sur le build de production (deux fichiers téléchargés, réponse 401 sans session).
- Réservations récurrentes (15/12, P51) : 13 tests unitaires et 14 tests d'intégration (dates des créneaux, changement d'heure, mois sans le jour, quota, conflits, demandes simultanées, décision et annulation de série) ; 177 tests unitaires et 105 tests d'intégration passent, `build` OK ; parcours vérifié dans un navigateur sur le build de production (demande, quota « 1 sur 5 », validation par le gestionnaire, annulation de la série).

#### Ne fonctionne pas
- (Jusqu'au 13/12) En mode `npm run dev`, quand MySQL était arrêté, Next.js affichait son panneau d'erreur de développement par-dessus la page « Le service ne répond pas ». Sans base de données depuis l'étape 3, ce cas n'existe plus.
- (Jusqu'au 13/12) Les tests de l'IA tournaient sur MySQL 8.0.46, l'application de l'utilisateur sur MySQL 9.7.4. Depuis l'étape 3, il n'y a plus de MySQL.
- Étape 3 : site déployé sur Vercel avec Upstash (P47 : la page de connexion s'affiche). La connexion et une réservation en ligne n'ont pas encore été rapportées par l'utilisateur ; l'IA a testé le stockage avec un Redis local qui imite Upstash, pas avec le vrai compte.

- Étape finale : `typecheck` OK, 159 tests unitaires (13 fichiers) et 80 tests d'intégration (6 fichiers) passent, `build` OK. Tableau de couverture et matière brute du bilan : voir « Étape finale — vérification » en fin de journal.

#### Reste à faire
- Rien d'obligatoire dans le périmètre du sujet. Les améliorations possibles et les points non couverts par un test automatique sont listés dans « Étape finale — vérification ».

### Décisions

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
| D25 | Les 3 comptes de la base de développement sont remplacés **en place** (UPDATE) : enseignant `peakthedev@gmail.com`, gestionnaire `gestionnaire@gmail.com`, étudiant `etudiant@gmail.com`, mot de passe `test` pour les trois. Le seed du dépôt n'est pas modifié | Vider `users` est impossible : réservations, sessions, jetons et historique (en ajout seul) pointent vers les utilisateurs. `test` (4 caractères) ne respecte pas la règle 8 à 72 caractères : exception assumée pour la base de dev, la règle reste appliquée à chaque changement de mot de passe dans l'application. Choix de l'utilisateur |
| D26 | **Plus de base de données** : MySQL, Docker, migrations et `mysql2` retirés ; toutes les données dans un fichier JSON (`data/store.json`, créé à partir de `data/seed.json`), via `src/server/store/store.ts` : une opération à la fois (remplace transactions et `FOR UPDATE`), écriture sur une copie annulée en cas d'erreur, historique en ajout seul vérifié par le code (remplace les triggers). Mots de passe en bcrypt, jetons en SHA-256 | Mettre l'application en ligne gratuitement, sans carte bancaire : aucune base MySQL gratuite sans carte ne convenait (P33). Données partagées par tous acceptées : un seul testeur. Choix de l'utilisateur (P34, P35) |
| D27 | (Remplacée par D28 pour l'hébergement) Hébergement sur **Render** (offre gratuite, sans carte) ; comptes de départ D25 dans `data/seed.json` ; tests d'intégration adaptés (mêmes scénarios et mêmes noms, seule la préparation des données change) | Un seul serveur Node (le verrou en mémoire suffit). Le disque est effacé après 15 minutes sans visite ou à chaque redéploiement : les données repartent de `data/seed.json`, accepté par l'utilisateur (P35) |
| D28 | Hébergement sur **Vercel** (offre Hobby) ; le document JSON est rangé dans **Upstash Redis** (offre gratuite, sans carte) dès que ses variables existent, sinon dans le fichier local. Nouvelle dépendance `@upstash/redis` 1.41.1. Entre plusieurs serveurs, un enregistrement ne passe que si le numéro de version n'a pas changé depuis la lecture (script Lua), sinon l'opération est refaite | Vercel ne conserve pas les fichiers (`/tmp` propre à chaque instance, effacé). Upstash garde les données entre les déploiements, contrairement à Render. Choix de l'IA à la demande de l'utilisateur (P38 : « choisi la meilleure ») |
| D29 | Livrables du cours réunis dans `LIVRABLES.md` ; colonne « Temps » ajoutée au carnet de bord ; justification du choix des outils ajoutée à `CLAUDE.md` ; `BILAN.md` rédigé en brouillon par l'IA, à relire et réécrire par l'utilisateur | Énoncé des livrables communs fourni en P48. Au départ (P1), le bilan devait être écrit par l'utilisateur seul ; il a choisi « brouillon à retoucher » (P48) |
| D30 | Export CSV des réservations (`GET /reservations/export`) : étudiant et enseignant n'exportent **que leurs propres** réservations ; le gestionnaire exporte **toutes** les réservations, avec le demandeur, son e-mail et son rôle. Toutes les ressources (salles et matériel), tous les statuts, heures de Paris | Demande de P49. Interprétation de l'IA pour « exporter les salles réservées » côté étudiant : ses propres réservations, pour ne pas montrer celles des autres, qu'aucune page ne lui affiche. À changer si l'utilisateur voulait l'occupation de toutes les salles |
| D31 | **Réservations récurrentes** : tous les jours, chaque semaine ou chaque mois (même numéro de jour, mois sans ce jour sautés), de 2 à 16 créneaux, même heure de Paris pour chaque créneau (fin avant le début = le lendemain). Chaque créneau est une réservation liée à la série. La demande part toujours en attente, quelle que soit la ressource ; le gestionnaire valide ou refuse toute la série (pas un créneau seul) ; validation impossible une fois le premier créneau commencé (comme R7). La série compte pour une réservation dans le quota tant qu'un créneau est actif. Un conflit sur un seul créneau refuse toute la demande, avec la date. Annulation de la série (créneaux à plus de 24 h) ou d'un seul créneau. Une ligne d'historique par créneau | Demande de P51 ; quota, récurrences, conflits et annulation choisis par l'utilisateur (questions de l'IA) ; nombre de créneaux, mois sans le jour, heure de fin, décision par série et règle R7 : choix de l'IA, indiqués dans les questions ou la réponse |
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

### Erreurs de l'IA et corrections

| Étape | Ce qui s'est passé | Correction |
|---|---|---|
| 3 | En testant si le Mac distingue majuscules et minuscules dans les noms de fichiers (avant de créer `journal.md`), l'IA a laissé un fichier vide `.case_test_ABC` dans le dossier du projet : elle n'avait pas le droit de supprimer et ne l'avait pas prévu | Fichier signalé, supprimé par l'utilisateur (`rm .case_test_ABC`) avant le commit |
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

### Étape finale — vérification

#### Commandes lancées et résultats (environnement de l'IA, MySQL 8.0.46)

| Commande | Résultat |
|---|---|
| `npm run typecheck` | aucune erreur (code de sortie 0) |
| `npm test` | 13 fichiers, **159 tests passés**, 0 échec |
| `npm run test:integration` | 6 fichiers, **80 tests passés**, 0 échec |
| `npm run build` | « Compiled successfully », toutes les pages générées |

Aucun test n'a été modifié, sauté ou supprimé pour passer.

#### Tableau « règle / cas limite → test(s) → résultat »

U = test unitaire (`tests/unit/`), I = test d'intégration (`tests/integration/`). Les noms de tests sont abrégés ; le nom complet commence par le code de la règle (R1, C3…).

| Règle / cas limite | Test(s) qui le couvrent | Résultat |
|---|---|---|
| R1 — fin 10h00 / début 10h00 ne se chevauchent pas | U `overlap` « a slot ending at 10:00 and a slot starting at 10:00 do not overlap », « accepts a slot starting exactly when another reservation ends » ; I `reservations` « R1: a reservation starting at 10:00 right after one ending at 10:00… is accepted » | OK |
| R1 — chevauchement d'une minute, inclusion, créneaux identiques | U `overlap` (3 tests) | OK |
| R1 — seules en_attente et validée bloquent | U `overlap` « pending and approved… block », « rejected and cancelled… do not block », 2 tests `checkResourceAvailable` ; I `manager` « a rejected request frees the slot », I `reservations` « a cancelled reservation frees the slot » | OK |
| R2 — validation requise → pending, sinon approved | U `reservationStatus` (2 tests) ; I `reservations` « R2: … pending reservation, otherwise approved » | OK |
| R3 — quota étudiant 2 / enseignant 5 / gestionnaire 0 | U `quota` `getQuota` (3 tests) | OK |
| R3 — définition d'« active » (statut + fin dans le futur, fin = maintenant) | U `quota` `isActive` (6 tests) | OK |
| R3 — quota atteint / juste en dessous | U `quota` (4 tests : 1/2 et 2/2 étudiant, 4/5 et 5/5 enseignant) | OK |
| R3 — terminées, refusées, annulées ne comptent pas ; en attente compte | U `quota` (2 tests) ; I `reservations` « a cancelled reservation frees… the quota place » | OK |
| R4 — pile 24 h acceptée, 24 h moins une minute refusée, 24 h + 1 min, après le début | U `cancellation` (4 tests) | OK |
| R4 — 24 h réelles la nuit du changement d'heure (été et hiver) | U `cancellation` (4 tests « spring forward » / « fall back ») | OK |
| R4 — en attente / validée annulables, refusée / déjà annulée non | U `cancellation` (4 tests) ; I `reservations` « already cancelled… cannot be cancelled again » | OK |
| R4 — on n'annule que SES réservations (gestionnaire compris) | U `cancellation` « cannot cancel someone else's reservation (including a manager) » ; I `reservations` « a user cannot cancel someone else's reservation » | OK |
| R4 — refus à moins de 24 h contre la base, réservation inchangée | I `reservations` « cancelling less than 24h before… is refused » | OK |
| R5 — une ligne d'historique par demande | I `reservations` « each request creates one 'requested' line » | OK |
| R5 — une ligne par annulation | I `reservations` « each cancellation creates one 'cancelled' line » | OK |
| R5 — une ligne par validation et par refus | I `manager` « approves… with a history line », « rejects… with a history line » | OK |
| R5 — demande refusée : aucune ligne | I `reservations` « a refused request writes nothing » | OK |
| R5 — UPDATE et DELETE de l'historique refusés (triggers MySQL jusqu'au 14/12, contrôle du stockage JSON depuis) | I `store` « changing an existing history line is refused and nothing is saved », « deleting a history line is refused and nothing is saved » | OK |
| R6 — étudiant refusé en salle de TP, enseignant accepté | U `access` (2 tests) ; I `reservations` « a student who asks for a lab is refused », « a teacher… is accepted » | OK |
| R6 — la restriction ne vise pas le matériel ni les salles normales | U `access` (2 tests) | OK |
| R6 — une salle de TP est forcément une salle | U `resources` « a lab must be a room, not equipment » (+ contrainte CHECK en base) | OK |
| R6 — ressource désactivée non réservable | U `access` (2 tests) ; I `reservations` « a deactivated resource cannot be reserved », I `manager` « a deactivated resource can no longer be reserved » | OK |
| R6 — ressource avec réservations ou historique désactivée, pas supprimée ; réservations et historique consultables | U `resources` `getRemovalMode` (2 tests) ; I `manager` « removing a resource that has reservations deactivates it… », « only reservation was cancelled… deactivated », « never reserved is deleted for real » | OK |
| R7 — seules les demandes en attente se décident | U `decision` (6 tests sur approved / rejected / cancelled) ; I `manager` « already approved… », « a cancelled request cannot be approved » | OK |
| R7 — début passé : validation refusée, refus possible (bornes « maintenant » et « +1 min ») | U `decision` (4 tests) ; I `manager` « approving a request whose start has passed is refused », « can still be rejected » | OK |
| Durée nulle | U `timeRange` « a zero duration is refused » | OK |
| Durée négative | U `timeRange` « a negative duration is refused » | OK |
| C1 — 5 min min., 10 h max., bornes incluses, minutes entières | U `timeRange` (7 tests) ; I `reservations` « C1 / C2: an invalid duration… is refused » | OK |
| C2 — début ≤ maintenant refusé | U `timeRange` (3 tests) ; I `reservations` « … or a start in the past is refused » | OK |
| C3 — un utilisateur ne peut pas avoir deux réservations qui se chevauchent | U `overlap` `checkUserAvailable` (4 tests) ; I `reservations` concurrence C3 | OK |
| Passage de minuit | U `timeRange` « crossing midnight (23:00-01:00 Paris)… lasts 2 hours », U `parisTime` (2 tests d'affichage) | OK |
| Heure inexistante (02h30 fin mars) refusée | U `parisTime` (4 tests : 02:00, 02:30 refusées ; 01:59, 03:00 acceptées) | OK |
| Heure en double (02h30 fin octobre) : première occurrence | U `parisTime` (5 tests : 02:00, 02:30, 02:59 en double ; 01:59, 03:00 uniques) | OK |
| Heure en double : on l'indique à l'utilisateur | la fonction renvoie l'indicateur `ambiguous` (testé en U `parisTime`) ; l'affichage du message n'est testé qu'à la main (`SCENARIO_TEST.md` C9, test navigateur de l'IA) | **NON COUVERT** (affichage) |
| 01h00–04h00 la nuit du passage à l'heure d'hiver = 4 h réelles | U `timeRange` « 01:00-04:00 Paris on the fall-back night lasts 4 real hours » (+ nuit d'été : 2 h) | OK |
| Stockage UTC / affichage Paris | U `parisTime` (`parisLocalToUtc`, `formatParis`, 6 tests) | OK |
| Deux demandes simultanées, même créneau : une seule passe | I `reservations` « R1 / concurrency… only one succeeds » (échoue sans `FOR UPDATE`) | OK |
| Deux demandes simultanées du même utilisateur, quota à 1 place : une seule passe | I `reservations` « R3 / concurrency… only one succeeds » (échoue sans `FOR UPDATE`) | OK |
| Ordre des verrous utilisateur puis ressource (pas d'interblocage) | couvert indirectement : les tests de concurrence ne bloquent pas ; aucun test qui provoquerait un interblocage avec l'ordre inverse | **NON COUVERT** (directement) |
| Changement de rôle enseignant → étudiant avec 4 réservations (dont TP) : conservées, nouvelle demande refusée | I `reservations` « Role change: a teacher with 4 active reservations… » ; U `quota` et U `access` « role change » | OK |
| Changement de rôle effectif sans se reconnecter | I `auth` « promoted to manager gets access immediately », « demoted… loses access immediately » | OK |
| Rôles — le gestionnaire ne réserve pas | U `access` ; I `reservations` « a manager cannot make a reservation » ; I `auth` « a manager who opens the reservation pages is refused » | OK |
| Droits vérifiés côté serveur (pas seulement sur la page) | I `manager` « a teacher cannot approve… », « a student cannot remove a resource » ; I `historyExport` 401 / 403 | OK |
| Auth — même message pour e-mail inconnu et mot de passe faux | I `auth` « give exactly the same error message » | OK |
| Auth — jeton haché SHA-256, expiration 8 h, rôle absent de la session | I `auth` (2 tests) | OK |
| Auth — session expirée / supprimée / inconnue : plus d'accès | I `auth` (4 tests, dont « one minute before expiry… still works ») | OK |
| Auth — étudiant sur une page gestionnaire refusé, sans session → /login | I `auth` (5 tests « Access ») | OK |
| Auth — cookie httpOnly | aucun test automatique (vérifié avec curl à l'étape 1.4 : en-tête `Set-Cookie` avec `HttpOnly`) | **NON COUVERT** (par un test automatique) |
| D16 — modification d'une ressource qui a des réservations actives | U `resources` (5 tests) ; I `manager` (2 tests) | OK |
| D4 — demande en attente sur une ressource désactivée encore décidable | I `manager` « D4: … can still be approved » | OK |
| Historique — filtres | I `manager` (2 tests) | OK |
| Bonus CSV — format, filtres, injection de formules, droits | U `csv` (6 tests) ; I `historyExport` (5 tests) | OK |
| Export CSV des réservations (D30) — droits par rôle, colonnes, minuit, statuts, injection de formules | U `reservationsCsv` (5 tests) ; I `reservationsExport` (4 tests) | OK |
| Réservations récurrentes (D31) — dates, changement d'heure, 2 à 16 créneaux, quota (une série = une), R1/C3/R6 sur chaque créneau, demandes simultanées, décision et annulation de série | U `recurrence` (13 tests) ; I `series` (14 tests) | OK |
| 2.1 — jeton valable 5 min (4 min 59 accepté, 5 min pile refusé) | U `passwordReset` (4 tests) ; I `passwordReset` « used exactly 5 minutes after… is refused » | OK |
| 2.1 — jeton utilisable une seule fois | U `passwordReset` « already used is refused » ; I `passwordReset` « a link can only be used once » | OK |
| 2.1 — jeton aléatoire stocké haché | I `passwordReset` « a token stored hashed, valid 5 minutes » | OK |
| 2.1 — même message que l'e-mail existe ou non | I `passwordReset` « for an unknown e-mail, nothing is prepared… » (le service ne renvoie rien de différent ; le texte de la page n'est vérifié qu'à la main) | OK (service) |
| 2.1 — envoi réel du mail | test de l'IA avec un faux serveur SMTP local ; envoi réel via Brevo vérifié par l'utilisateur ; aucun test automatique | **NON COUVERT** (par un test automatique) |
| 2.1 — règle du mot de passe (8 à 72 octets, confirmation) | U `passwordReset` (5 tests) | OK |
| 2.2 — modification du prénom, du nom, de l'e-mail (mot de passe exigé, e-mail unique) | U `profile` (8 tests) ; I `profile` (5 tests) | OK |
| 2.2 / 2.3 — ancien mot de passe faux refusé | U `passwordReset` `checkPasswordChange` (2 tests) ; I `profile` « a wrong current password is refused » | OK |
| D23 — sessions ouvertes conservées après réinitialisation ou changement | I `passwordReset` et I `profile` (1 test chacun) | OK |

**Bilan du tableau (mis à jour le 15/12) : 63 lignes, 59 couvertes par au moins un test automatique, 4 « NON COUVERT » par un test automatique** (message « heure en double » à l'écran, ordre des verrous, cookie httpOnly, envoi réel du mail ; l'historique en ajout seul est couvert depuis l'étape 3). Les quatre ont été vérifiés à la main ou dans un navigateur, ce qui est indiqué dans la colonne « Test(s) ».

#### Matière brute pour BILAN.md (à rédiger par l'utilisateur)

**Ce qui fonctionne**
- Toutes les règles R1 à R7, les règles ajoutées C1 à C3 et les cas limites du sujet, couverts par 239 tests (159 unitaires, 80 d'intégration) qui passent.
- Connexion, sessions en base (jeton haché, 8 h), protection des pages par rôle, rôle relu à chaque requête (changement de rôle immédiat).
- Réservations avec transaction et verrous : les tests de concurrence échouent si on retire `FOR UPDATE`, ce qui prouve que les verrous servent.
- Historique en ajout seul protégé par des triggers MySQL.
- Espace gestionnaire : demandes en attente, ressources (désactivation au lieu de suppression), historique filtrable, export CSV compatible Excel.
- Mot de passe oublié (lien de 5 minutes, usage unique, envoi réel via Brevo vérifié), profil, changement de mot de passe avec l'ancien.
- Lancement depuis un clone : `docker compose up`, `npm run db:seed`, `npm run dev` ; vérifié sur la machine de l'utilisateur avec MySQL 9.7.4.

**Ce qui ne fonctionne pas ou reste fragile**
- Aucune fonctionnalité demandée ne manque.
- Les tests de l'IA ont tourné sur MySQL 8.0.46, l'application de l'utilisateur sur 9.7.4 (l'application et la connexion fonctionnent chez lui ; les tests d'intégration n'y ont pas été comparés ligne à ligne par l'IA).
- En développement, le panneau d'erreur de Next.js s'affiche par-dessus la page « Le service ne répond pas » quand MySQL est arrêté.
- Les mails envoyés via Brevo depuis une adresse Gmail peuvent arriver dans les spams (pas de domaine à soi).
- Cinq points vérifiés seulement à la main (voir les lignes « NON COUVERT »).

**Ce qui reste à faire (améliorations possibles, hors sujet ou non demandées)**
- Tests automatiques pour les triggers d'historique, le cookie httpOnly et le message « heure en double ».
- Tests de bout en bout de l'interface (par exemple avec Playwright, nouvelle dépendance à valider).
- Limitation du nombre de tentatives de connexion et de demandes « mot de passe oublié ».
- Pagination de l'historique (limité à 500 lignes à l'écran, 10 000 en export).
- Page gestionnaire pour changer le rôle d'un utilisateur et créer des comptes (aujourd'hui en SQL, décisions D2 et D3).
- Domaine d'envoi vérifié pour les mails, mise en ligne (hors périmètre).

**Erreurs de l'IA que l'utilisateur a dû corriger ou signaler** (détail dans le tableau « Erreurs de l'IA et corrections » ci-dessus)
- Oubli des commandes pour faire tourner l'application (docker compose), puis des identifiants du seed dans un compte rendu.
- Script d'initialisation Docker rendu exécutable : « bad interpreter » sur MySQL 9.7, d'où « Access denied » puis « ECONNREFUSED » ; un premier correctif affirmé sans pouvoir être vérifié sur la vraie image n'a pas marché ; solution finale : création des bases dans le script de migration.
- Interface jugée trop pauvre (« là ya rien ») : refonte complète à l'étape 1.7.
- Envoi des mails : trois propositions avant la bonne (Gmail refusé par Google, Brevo mal expliqué, Resend limité à sa propre adresse faute d'avoir demandé l'objectif réel).
- Erreurs repérées par l'IA elle-même : avertissement Vitest, connexion mysql2 refusée, garde-fou des tests d'intégration, message de désactivation qui disparaissait, bordure de tableau décalée, bouton d'export mal placé.
