# Bilan critique — Bookademy

**En chiffres.** 48 prompts envoyés à Claude (Opus 5.5) en deux séances : environ 3 h 15 le 30/11 au soir et le 01/12 au matin (application complète, grandes étapes 1 et 2), puis environ 2 h le 14/12 après-midi (journal, passage au JSON, mise en ligne sur Vercel). 22 commits, tous faits par moi. 159 tests unitaires et 87 tests d'intégration qui passent à la fin.

## 1. Ce que l'IA a apporté

- **Un cadrage solide avant le code.** À l'étape 0, l'IA a proposé le schéma, les pages et les Server Actions, et a rattaché chaque règle (R1 à R7) et chaque cas limite à une table, une fonction ou un test. Elle a posé 10 questions sur les cas que mon sujet ne prévoyait pas (statuts, créneau dans le passé, durée minimale et maximale…). Mes réponses sont devenues les décisions D1 à D10.
- **Des tests qui prouvent vraiment quelque chose.** Les règles métier ont été écrites en TDD : 114 tests vus en échec avant d'écrire le code. Pour la concurrence, l'IA a montré que les tests « deux demandes en même temps, une seule passe » échouent si on retire le verrou, avec MySQL puis avec le stockage JSON. Le changement d'heure (heure qui n'existe pas, heure en double, 24 h réelles) est couvert par des tests aux bornes exactes.
- **Du temps gagné sur ce qui n'est pas le cœur du sujet :** interface complète et responsive, export CSV, mot de passe oublié avec envoi réel de mail, page profil, documentation (README, scénario de test manuel de plus de 50 cas, journal).
- **Un bon diagnostic quand je lui donnais les bonnes informations.** Avec le log complet de Docker (P11, P13) ou le message d'erreur exact de Resend (P24), la cause a été trouvée tout de suite.
- **Une réécriture rapide quand j'ai changé d'avis.** Le passage de MySQL au JSON (étape 3) s'est fait sans toucher aux règles métier ni aux pages, et les 80 tests d'intégration ont gardé leurs scénarios. Pour Vercel, l'IA a vérifié les contraintes (fichiers non conservés) avant de proposer une solution.
- **Un garde-fou sur la sécurité :** elle a refusé que je lui donne mon mot de passe Google (P19), m'a rappelé de ne pas coller mon `.env` dans le chat, et a gardé les secrets hors du dépôt.

## 2. Ses erreurs

- **Des affirmations sans vérification possible.** Le script d'initialisation Docker, rendu exécutable par l'IA, a provoqué « Access denied » puis « ECONNREFUSED » chez moi. Son premier correctif, présenté comme la solution, ne marchait pas sur l'image MySQL 9.7 : elle ne pouvait pas tester avec cette image. Il a fallu trois échanges et deux logs complets pour arriver à la vraie solution (créer les bases dans le script de migration).
- **Des tests faits dans son environnement, pas dans le mien.** Elle testait avec MySQL 8, moi avec MySQL 9.7 ; elle a testé Upstash avec un Redis local qui l'imite, pas avec le vrai service. Plusieurs problèmes ne sont apparus que chez moi.
- **Des oublis dans les comptes rendus :** les commandes pour lancer l'application (docker compose), puis les identifiants des comptes de test. J'ai dû les réclamer (P5, P9).
- **Trois essais pour l'envoi des mails.** Gmail (refusé par Google), puis Resend (limité à l'adresse du compte, car l'IA n'avait pas demandé l'objectif réel), avant Brevo. Elle avait aussi mal expliqué le champ « organisation » de Brevo.
- **De petites erreurs repérées par elle-même :** configuration Vitest, connexion mysql2, garde-fou des tests, message qui disparaissait après une désactivation, bordure de tableau décalée, fichier de test laissé dans mon dossier.
- **Une limite assumée mais réelle :** l'IA ne connaît ni le nombre de jetons par prompt ni l'effort utilisé ; ces colonnes du carnet sont des estimations ou restent vides.

## 3. Ce que je referais autrement (pistes à reprendre)

Pistes relevées dans le journal ; à garder, modifier ou remplacer par mes propres conclusions.

- **Fixer l'hébergement dès le début.** La contrainte « gratuit, sans carte bancaire » n'est arrivée qu'à la fin (P33). Connue dès P1, elle aurait évité de construire sur MySQL puis de le remplacer.
- **Donner l'objectif et les contraintes dès le premier message d'un problème.** Pour les mails, « écrire à toutes les adresses » n'est arrivé qu'au 4ᵉ message (P24).
- **Ne pas valider une étape qui ne marche pas.** En P8, j'ai dit « OK » alors que la connexion échouait chez moi, contre ma propre règle.
- **Toujours accompagner une capture d'une question,** et coller les logs complets plutôt qu'un résumé (P12, P25, P39 à P46).
- **Donner des critères pour les demandes de goût** (P16 « encore plus beau »).
- **Lire l'énoncé des livrables avant de commencer.** Le carnet de bord demandait une colonne « temps » qui n'a été ajoutée qu'à la fin (P48).
- **Garder un commit par sous-étape jusqu'au bout.** L'étape 3 a été faite en un seul commit (P35), moins lisible.
