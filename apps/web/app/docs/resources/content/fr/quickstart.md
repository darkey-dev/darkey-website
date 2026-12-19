---
title: Démarrage rapide
description: De l'installation à un agent qui utilise une clé d'API sans la voir, avec l'application de bureau, en six étapes.
---

Ce guide part de zéro et aboutit à un agent IA qui appelle une API avec votre clé, **sans jamais la voir**. Tout se gère depuis l'**application de bureau** ; la CLI ne sert qu'à l'agent. Comptez cinq minutes.

Avant de commencer, installez l'[app de bureau](https://github.com/darkey-dev/darkey-desktop/releases/latest) et la CLI `darkey` (voir [Installation](/docs/installation)).

## 1. Choisir où vit le coffre

Au premier lancement, l'app demande **où vit votre coffre** :

- **Sur cet ordinateur** (recommandé pour commencer) : l'app fait tourner l'API Darkey elle-même, en HTTPS sur `127.0.0.1:7700`. Vos secrets ne quittent pas la machine.
- **Sur un serveur** : un VPS ou une autre machine qui fait tourner `darkey-api` (voir [Auto-hébergement](/docs/self-hosting)). Entrez son adresse `https://…` puis **Vérifier le serveur**. Si son certificat est auto-signé, l'app affiche son empreinte SHA-256 : comparez-la avec celle que `darkey-api` affiche au démarrage avant de cliquer **Faire confiance et se connecter**. L'app retient cette empreinte et refusera tout autre certificat.

Vous pourrez changer plus tard dans **Réglages → Changer de serveur**, sans rien supprimer.

## 2. Créer le coffre

Indiquez **votre nom** (affiché à l'ouverture du coffre) et un **mot de passe maître** d'au moins 12 caractères. Il chiffre tous vos secrets et n'est jamais stocké.

L'app affiche alors votre **phrase de secours de 13 mots**. C'est le seul moyen de rouvrir le coffre si vous perdez le mot de passe, et elle ne sera **plus jamais affichée** : notez-la sur papier, rangez-la, puis cochez **J'ai noté ma phrase de secours** et **Accéder au coffre**.

> [!NOTE]
> Le coffre se verrouille à chaque redémarrage de l'app, et quand vous cliquez sur **Verrouiller** en bas de la barre latérale. Verrouillé, plus aucun agent ne peut utiliser de secret, jusqu'à ce que vous le rouvriez avec votre mot de passe (ou la phrase de secours).

## 3. Ranger un secret dans un projet

1. **Projets → Nouveau projet**, par exemple `mon-agent`. Chaque projet a sa propre clé de chiffrement.
2. Ouvrez le projet (**Secrets**), puis **Ajouter un secret** :
   - **Texte** : un nom en majuscules (`OPENAI_API_KEY`) et la valeur ;
   - **Fichier** : une clé `.p8`, un certificat `.p12`, un `.pem`, un compte de service `.json`… (1 Mo au plus). Vous pouvez aussi **glisser le fichier** sur la fenêtre.

La valeur est chiffrée avant d'être enregistrée. Dans l'app, elle ne s'affiche que sur demande (**Révéler**, quelques secondes), et une copie vide le presse-papiers au bout de quelques secondes.

L'icône à côté du nom du projet copie son **identifiant**, celui que l'agent passera à `darkey run --project`.

## 4. Connecter la CLI

1. **Agents → Nouvel agent**. Donnez-lui un nom (`claude-code-laptop`), puis choisissez :
   - **Projets accessibles** : les projets qu'il peut utiliser tout de suite. Vous pouvez n'en cocher **aucun** : l'agent demandera alors l'accès à chaque clé dont il a besoin, et vous répondrez dans une fenêtre (étape 6) ;
   - **Permissions** : **Lister les clés** lui permet de voir le **nom** des clés de tous les projets (jamais leur valeur) avec `darkey keys`, pour demander la bonne sans que vous ayez à la lui dicter ;
   - **Expiration** : de 1 heure à 1 an, ou jamais.
2. L'app affiche le **token de l'agent**, **une seule fois**, puis la commande à lancer. Copiez-la dans **votre** terminal, par exemple :

```bash
darkey login --server https://127.0.0.1:7700 --fingerprint 7b20…6567
```

La commande est déjà remplie avec l'adresse de votre serveur et l'empreinte de son certificat (aussi visibles dans **Réglages → Connecter la CLI**). Collez le token quand la CLI le demande : la saisie est masquée et il ne passe pas par l'historique du shell.

> [!WARNING]
> Le token va à la **CLI**, jamais à l'agent : ne le collez pas dans une conversation, un prompt ou un fichier du projet. S'il a fuité, **Révoquer** l'agent le désactive immédiatement.

Vérifiez la connexion :

```bash
darkey status   # serveur joignable, coffre déverrouillé
darkey me       # l'agent, ses projets et ses clés accordées
```

## 5. Laisser l'agent utiliser la clé

L'agent lance sa commande à travers `darkey run`, avec l'identifiant du projet :

```bash
darkey run --project <id-du-projet> -- python agent.py
```

La CLI récupère les secrets du projet et les met **uniquement dans l'environnement de ce processus** : `OPENAI_API_KEY` y est disponible comme d'habitude, un secret fichier y devient le **chemin** d'une copie temporaire, supprimée à la fin. Si une valeur apparaît dans la sortie, elle est remplacée par `[darkey:OPENAI_API_KEY]`.

Pour que la clé n'entre même pas dans le processus, utilisez le [proxy d'injection](/docs/cli#darkey-proxy) ; pour un agent compatible MCP (Claude, Cursor…), le [serveur MCP](/docs/cli#darkey-mcp). Les [skills Darkey](https://github.com/darkey-dev/darkey-skills) apprennent tout cela à votre agent.

## 6. Répondre aux demandes d'accès

Quand un agent a besoin d'une clé qu'il n'a pas, il le demande, avec une raison :

```bash
darkey keys --project GLOBAL   # trouver le nom exact (permission « Lister les clés »)
darkey request --project GLOBAL --secret STRIPE_KEY \
  --reason "Synchroniser les prix Stripe, comme demandé." --ttl 1h --wait
```

L'app affiche aussitôt une **grande fenêtre** : l'agent, la clé, le projet, sa raison, la durée qu'il propose. Vous choisissez la durée (**1 h, 8 h, 24 h, 7 j, 30 j ou 90 j**) puis **Autoriser** ou **Refuser**. Un « oui » n'ouvre **que cette clé**, jamais le reste du projet, et seulement pour la durée choisie. Une demande portant sur un **projet entier** est signalée en rouge : préférez Refuser si une clé suffit.

Sans réponse dans les 10 minutes, la demande expire.

## Et ensuite ?

- **Journal d'audit** : chaque création, lecture, utilisation par un agent et demande d'accès, avec qui et quand, jamais la valeur.
- **Agents** : les badges montrent les accès temporaires et leur fin ; **Révoquer** coupe un agent immédiatement.
- **Réglages** : adresse et empreinte du serveur, dossier des données, changement de mot de passe maître (la phrase de secours reste valable).
- [Concepts](/docs/concepts) pour le vocabulaire, [Sécurité](/docs/security) pour savoir exactement contre quoi Darkey vous protège, et l'[API HTTP](/docs/api) pour tout automatiser.
