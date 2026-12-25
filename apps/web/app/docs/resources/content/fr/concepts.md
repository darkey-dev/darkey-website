---
title: Concepts
description: Coffre, projets, clés, agents, accès, permissions et journal d'audit, les notions de Darkey.
---

## Coffre

Le **coffre** contient toutes vos données. Il vit soit sur votre ordinateur (dans l'app de bureau), soit sur un serveur `darkey-api` que vous hébergez.

- Il est protégé par une **clé maître** de 256 bits tirée au hasard, chiffrée par votre **mot de passe maître** (via Argon2id) et, en secours, par votre **phrase de 13 mots**.
- Il démarre **verrouillé** : la clé maître n'est en mémoire qu'après un déverrouillage. **« Verrouiller »** ou un redémarrage de l'API l'efface de la mémoire et ferme toutes les sessions.
- Quand le coffre est verrouillé, aucun agent ne peut utiliser de secret.
- Changer de mot de passe ne re-chiffre que la clé maître : c'est instantané, et la phrase de secours reste valable.

## Projets

Un **projet** regroupe les secrets qui vont ensemble : ceux d'une application, d'un client, d'un environnement. Il a un **nom** (pour vous et pour `darkey keys`) et un **identifiant** (pour `darkey run --project`).

- Chaque projet a **sa propre clé de chiffrement**. **« Tourner la clé »** en génère une nouvelle et re-chiffre les secrets du projet, sans changer leurs valeurs.
- Supprimer un projet supprime ses secrets et tous les accès qui y menaient.

## Secrets (clés)

Un **secret**, qu'on appelle aussi une **clé**, c'est un **nom** et une **valeur chiffrée**. Le nom est celui de la variable d'environnement que recevra la commande : `OPENAI_API_KEY`, `STRIPE_SECRET_KEY`… (majuscules, chiffres et `_`).

Deux types :

- **Texte** : une clé d'API, un token, un mot de passe.
- **Fichier** : une clé `.p8`, un certificat `.p12`, un `.pem`, un JSON de compte de service… 1 Mio au plus. `darkey run` le donne à la commande sous forme de **chemin** vers une copie temporaire. Voir [Secrets fichiers](/docs/file-secrets).

Chaque valeur chiffrée est **liée à son contexte** (coffre, projet, nom) : un chiffré copié d'un projet vers un autre ne se déchiffre pas. Seul le propriétaire peut afficher une valeur, dans l'app, sur un clic explicite.

## Agents

Un **agent**, c'est un programme à qui vous donnez l'**usage** de certains secrets : Claude Code, Cursor, Codex, un script, un pipeline de CI. Vous le créez dans l'app et il reçoit un **token d'agent** (`dk_agent_…`) :

- affiché **une seule fois** à la création ; le serveur n'en garde que l'empreinte SHA-256 ;
- confié à la **CLI `darkey`** avec `darkey login`, **jamais à l'agent lui-même** ;
- avec une **expiration** (de 1 heure à 1 an) ou sans ;
- **révocable** à tout moment, avec effet immédiat.

## Accès

Ce qu'un agent peut utiliser se compose de trois sortes d'accès :

| Accès                     | Comment il est donné                                   | Durée                    |
| ------------------------- | ------------------------------------------------------ | ------------------------ |
| Projet entier, permanent  | « Projets accessibles » coché à la création de l'agent | Celle du token           |
| Projet entier, temporaire | Demande d'accès au projet entier, autorisée            | 1 h à 90 jours, au choix |
| Une clé seule, temporaire | Demande d'accès à une clé, autorisée                   | 1 h à 90 jours, au choix |

Un accès à une clé n'ouvre **que cette clé** : les autres clés du projet restent fermées. Un accès temporaire expiré ne compte plus. Dans « Agents », chaque accès temporaire s'affiche sous l'agent avec sa date de fin.

## Demandes d'accès

Un agent qui a besoin d'une clé qu'il n'a pas la **demande**, avec une raison. Une grande fenêtre s'ouvre dans l'app : vous lisez la demande, choisissez la durée et cliquez sur **« Refuser »** ou **« Autoriser »**. Voir [Demandes d'accès](/docs/access-requests).

## Permissions

Les **permissions** donnent à un agent des capacités en plus de ses accès. Elles se cochent à la création de l'agent, dans la section « Permissions », et s'affichent en badge sur l'agent.

| Permission          | Identifiant | Ce qu'elle permet                                                                                                                                                       |
| ------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| « Lister les clés » | `keys.list` | `darkey keys` et l'outil MCP `list_keys` : les **noms** des clés de tous les projets, jamais leurs valeurs.                                                             |
| « Commandes SSH »   | `ssh.exec`  | `darkey ssh` et les outils MCP `ssh_*` : demander une commande sur vos [serveurs](/docs/ssh). Vous validez chacune, sauf celles que vous avez choisi de laisser passer. |

Sans permission, `darkey keys` est refusé : l'agent doit alors connaître le nom exact de la clé à demander.

## Journal d'audit

Chaque action sur le coffre est consignée : qui (le propriétaire, ou quel agent), quoi (création, lecture, utilisation par un agent, demande d'accès…), sur quel projet et quel secret, quand, et si l'action a été **autorisée** ou **refusée**. Le journal **ne contient jamais la valeur** d'un secret.

## Récapitulatif du chiffrement

```text
Mot de passe maître ──Argon2id──▶ clé de chiffrement
Phrase de 13 mots   ──Argon2id──▶ clé de secours
                                     │ chiffrent chacune une copie de
                                     ▼
                         Clé maître du coffre (256 bits)
                                     │ chiffre
                                     ▼
                         Clé de projet (une par projet)
                                     │ chiffre
                                     ▼
                         Valeurs des secrets
```

Les détails sont sur la page [Sécurité](/docs/security).
