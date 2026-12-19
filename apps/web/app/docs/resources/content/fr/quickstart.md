---
title: Démarrage rapide
description: Avec l'app de bureau, de l'installation à un agent qui utilise une clé d'API sans la voir, en dix minutes.
---

Ce guide crée un coffre sur votre ordinateur, y range une clé d'API, crée un agent et lance une commande qui utilise la clé sans qu'elle s'affiche. Tout se fait dans l'app, sauf les deux commandes du terminal.

Avant de commencer, installez l'**app de bureau** et la **CLI `darkey`** : voir [Installation](/docs/installation).

## 1. Choisir où vit le coffre

Au premier lancement, l'app affiche « Où vit votre coffre ? ».

1. Cliquez sur **« Sur cet ordinateur »**.

L'app démarre alors son API intégrée : elle sert le coffre en HTTPS sur `127.0.0.1:7700`, pour la CLI, et n'écoute que sur cette machine. Pour un coffre sur un VPS, choisissez « Sur un serveur » (voir [Serveur distant](/docs/remote-server)).

## 2. Créer le coffre

Sur l'écran « Créer votre coffre » :

1. **« Votre nom »** : affiché à l'ouverture du coffre (64 caractères au plus).
2. **« Mot de passe maître »** et **« Confirmer le mot de passe »** : au moins 12 caractères. Il chiffre tous vos secrets et n'est stocké nulle part. Une phrase de plusieurs mots est plus facile à retenir.
3. Cliquez sur **« Créer le coffre »**.

L'app affiche ensuite **« Votre phrase de secours »** : 13 mots.

4. Notez-les **sur papier**, dans l'ordre, et rangez-les en lieu sûr. Ils sont le seul moyen de rouvrir le coffre si vous oubliez le mot de passe, et **ne seront plus jamais affichés**.
5. Cochez **« J'ai noté ma phrase de secours en lieu sûr »**, puis **« Accéder au coffre »**.

## 3. Créer un projet

Un projet regroupe les secrets d'une application ou d'un agent.

1. Dans **« Projets »**, cliquez sur **« Nouveau projet »**.
2. **« Nom du projet »** : par exemple `mon-agent`. Cliquez sur **« Créer »**.
3. Cliquez sur **« Secrets »** sur la ligne du projet pour l'ouvrir.

## 4. Ajouter un secret

1. Cliquez sur **« Ajouter un secret »**.
2. **« Type »** : **« Texte »** pour une clé d'API, **« Fichier »** pour une clé `.p8`, un certificat `.p12`, un `.pem`… (voir [Secrets fichiers](/docs/file-secrets)).
3. **« Nom »** : le nom de la variable d'environnement que recevra la commande, par exemple `OPENAI_API_KEY`. Lettres majuscules, chiffres et `_`, sans chiffre au début.
4. **« Valeur »** : collez la clé.
5. Cliquez sur **« Enregistrer »**.

La valeur est chiffrée avant d'être enregistrée. La liste n'affiche que les noms et les dates.

## 5. Créer un agent

Un agent, c'est un programme (Claude Code, Cursor, un script, une CI…) à qui vous donnez l'usage de certains secrets.

1. Dans **« Agents »**, cliquez sur **« Nouvel agent »**.
2. **« Nom de l'agent »** : par exemple `claude-code-laptop`.
3. **« Projets accessibles »** : cochez `mon-agent`. C'est facultatif : sans projet, l'agent demandera l'accès aux clés dont il a besoin, et vous répondrez dans une fenêtre (voir [Demandes d'accès](/docs/access-requests)).
4. **« Permissions »** : cochez **« Lister les clés »** si l'agent doit pouvoir voir le **nom** des clés de tous vos projets (jamais leur valeur) avec `darkey keys`, pour demander la bonne sans que vous ayez à la lui dicter.
5. **« Expiration »** : de « 1 heure » à « 1 an », ou « Jamais ». Par défaut : 30 jours.
6. Cliquez sur **« Créer »**.

## 6. Connecter la CLI

La fenêtre **« Token de l'agent »** s'ouvre. Le token n'est affiché **qu'une seule fois**.

1. Cliquez sur **« Copier le token »**.
2. Copiez la commande de l'étape 1 de la fenêtre et lancez-la dans un terminal. Elle contient déjà l'adresse de votre serveur et l'empreinte de son certificat :

```bash
darkey login --server https://127.0.0.1:7700 --fingerprint 3f1c…e9
```

3. Quand la CLI affiche `Agent token:`, collez le token (la saisie est masquée) et validez. La CLI répond `Logged in to https://127.0.0.1:7700 (certificate pinned).`
4. Revenez dans l'app et cliquez sur **« J'ai copié le token »**.

> [!WARNING]
> Le token va à la CLI, **jamais à l'agent** : ne le collez pas dans une conversation, un fichier du projet ou une configuration MCP. La CLI l'enregistre dans `~/.config/darkey/config.toml`, lisible par vous seul.

La même commande `darkey login` est disponible à tout moment dans **« Réglages » → « Connecter la CLI »** (sans le token, qui n'est plus jamais affiché).

## 7. Utiliser le secret sans le voir

`darkey run` attend l'**identifiant** du projet. Dans « Projets », cliquez sur l'identifiant affiché en petit sous le nom du projet pour le copier, ou reprenez-le dans l'encadré « Utiliser ce projet avec un agent » de la page du projet.

```bash
darkey run --project 6d0c2a4e-… -- sh -c 'echo "Ma clé : $OPENAI_API_KEY"'
```

```text
Ma clé : [darkey:OPENAI_API_KEY]
```

La commande a bien reçu la vraie valeur dans son environnement, mais toute occurrence dans sa sortie est remplacée par `[darkey:OPENAI_API_KEY]`. Un vrai programme l'utilise normalement :

```bash
darkey run --project 6d0c2a4e-… -- python agent.py
```

> [!NOTE]
> En mode « Sur cet ordinateur », l'API vit dans l'app : la CLI ne fonctionne que si l'app est **ouverte** et le coffre **déverrouillé**.

## 8. Vérifier le journal d'audit

Ouvrez **« Journal d'audit »**. Chaque lecture par l'agent y figure en **« Utilisation par un agent »**, avec le nom de l'agent, le secret et le résultat (« Autorisé » ou « Refusé »). La valeur n'y figure jamais.

## Et ensuite

- Donnez à votre agent IA les [skills et le serveur MCP](/docs/ai-agents).
- Préférez le [proxy](/docs/cli#darkey-proxy) pour les appels HTTP : le programme n'a jamais la clé.
- Laissez l'agent [demander lui-même](/docs/access-requests) les clés qui lui manquent.
- Quand vous avez fini, cliquez sur **« Verrouiller »** en bas de la barre latérale : la clé maître est effacée de la mémoire.
