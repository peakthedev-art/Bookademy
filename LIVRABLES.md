# Livrables — Bookademy

Projet : **Sujet 2 · Réservations, rôles et règles métier**, réalisé par **Enzo Bourgade** avec Claude.

Ce fichier reprend les cinq livrables communs demandés et indique où trouver chacun dans le dépôt.

| Livrable | Contenu attendu | Où le trouver |
|:--|:--|:--|
| **Dépôt Git** | Historique lisible : commits fréquents, messages clairs, contributions de chaque membre visibles | L'historique Git du dépôt (`git log`). Voir le détail ci-dessous |
| **Configuration IA** | Fichier d'instructions : stack, conventions, règles ; justification du choix des outils | [`CLAUDE.md`](CLAUDE.md), en particulier la section « Outils et justification de leur choix » |
| **Carnet de bord IA** | Une ligne par ticket : outil, modèle, effort, demande, verdict, temps, commit | [`journal.md`](journal.md), section « Tableau des prompts » |
| **Bilan critique** | 1 à 2 pages : ce que l'IA a apporté, ses erreurs, ce que vous referiez autrement | [`BILAN.md`](BILAN.md) |
| **Application** | Le projet, avec un README qui explique comment l'installer, le lancer et le tester | Le code (`src/`, `tests/`, `data/`) et [`README.md`](README.md) |

## Dépôt Git

- **Commits fréquents :** un commit par sous-étape validée (étapes 0 à 3), soit 24 commits du 01/12/2026 au 15/12/2026. L'étape 3 (passage de MySQL au JSON) est le seul gros commit, fait à la demande (P35 du journal).
- **Messages clairs :** format Conventional Commits (`feat:`, `test:`, `docs:`, `chore:`), sauf `716e686` (« delete picture »). Les règles métier ont deux commits : `test:` (tests en échec) puis `feat:` (code).
- **Contributions :** projet réalisé seul, donc un seul auteur dans l'historique. Les commits sont faits par moi ; le code et la documentation ont été écrits avec Claude, prompt par prompt. Pour chaque commit, la colonne « Commit » du carnet de bord indique le ou les prompts d'origine.
- **Liste commentée de tous les commits :** [`journal.md`](journal.md), section « Tous les commits ».

## Carnet de bord IA

Dans ce projet, un **ticket** est un **prompt** envoyé à l'IA : une ligne par prompt, de P1 à P51, et une ligne pour le seul commit fait sans IA. Les colonnes du tableau :

| Colonne demandée | Colonne du carnet |
|:--|:--|
| Outil, modèle, effort | « Outil, modèle, effort » (Claude · Opus 5.5 ; effort non affiché par l'application, voir note 2) |
| Demande | « Ce que j'ai demandé », avec un lien vers le texte intégral du prompt (annexe A) |
| Verdict | « Verdict et raison » (pastille de couleur et explication) |
| Temps | « Temps » (durée jusqu'au prompt suivant ou au commit, voir note 4) |
| Commit | « Commit » (hash et heure, ou « — » si le prompt n'a rien modifié) |

Le carnet ajoute une estimation des jetons (note 3), les décisions D1 à D31, les erreurs de l'IA et le tableau de couverture des tests.

## Application

- **Installer et lancer en local :** README, section « Lancer le projet après un clone » (Node 26, `npm install`, `npm run dev`). Aucune base de données à installer.
- **Tester :** `npm test` (177 tests unitaires) et `npm run test:integration` (105 tests d'intégration) ; scénario de test manuel pas à pas dans [`SCENARIO_TEST.md`](SCENARIO_TEST.md).
- **Comptes de test :** `etudiant@gmail.com`, `peakthedev@gmail.com` (enseignant), `gestionnaire@gmail.com`, mot de passe `test`.
- **Version en ligne :** déployée sur Vercel, données dans Upstash Redis (README, section « Mise en ligne »).
