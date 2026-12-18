---
title: Concepts
description: Coffre, projets, secrets, agents et journal d'audit, les cinq notions de Darkey.
---

## Coffre

Le **coffre** (_vault_) contient toutes vos données. Il est protégé par une **clé maître** de 256 bits tirée au hasard, elle-même chiffrée par une clé dérivée de votre **mot de passe** (Argon2id) et, en secours, par une clé dérivée de votre **phrase de 13 mots**.

Le coffre démarre **verrouillé** : la clé maître n'est en mémoire qu'après un déverrouillage (`POST /v1/vault/unlock`). Un verrouillage (`POST /v1/vault/lock`) ou un redémarrage de l'API l'efface de la mémoire et ferme toutes les sessions.

Changer de mot de passe ne re-chiffre que la clé maître : c'est instantané, quelle que soit la taille du coffre.

## Projets

Un **projet** regroupe des secrets qui vont ensemble : ceux d'une application, d'un client, d'un environnement. Chaque projet a **sa propre clé** (DEK) qui chiffre tous ses secrets.

- Un agent n'a accès qu'aux projets qui lui sont attribués.
- **Tourner** la clé d'un projet (`POST /v1/projects/{id}/rotate`) re-chiffre uniquement les secrets de ce projet.
- Supprimer un projet supprime ses secrets.

## Secrets

Un **secret**, c'est un nom (`OPENAI_API_KEY`), une valeur chiffrée et des métadonnées (date de création, de rotation, expiration).

Chaque valeur chiffrée est **liée à son contexte** (coffre, projet, nom, version) par des données associées : un chiffré copié d'un projet vers un autre ne se déchiffre pas.

La liste des secrets (`GET /v1/projects/{id}/secrets`) ne renvoie que les **noms et les dates**, jamais les valeurs. Seul le propriétaire peut lire une valeur.

## Agents

Un **agent**, c'est un programme (Claude, Cursor, un script, un pipeline CI…) à qui vous accordez l'**usage** de certains secrets. Il est représenté par un **token d'agent** :

- limité à un ou plusieurs **projets** ;
- avec une **date d'expiration** optionnelle ;
- **révocable** à tout moment (`DELETE /v1/agents/{id}`) ;
- affiché **une seule fois** à la création : le serveur n'en garde que le hash SHA-256.

Le token d'agent est utilisé par la CLI (`darkey run`, proxy, MCP) pour récupérer les secrets et les injecter, sans les remettre à l'agent.

## Journal d'audit

Chaque accès est consigné dans le **journal d'audit** : qui (propriétaire ou quel agent), quel secret, quand, depuis où, et si l'accès a été autorisé ou refusé. Le journal **ne contient jamais la valeur** d'un secret.

```bash
curl https://localhost:7700/v1/audit?limit=50 -H "authorization: Bearer $OWNER_TOKEN"
```

## Récapitulatif du chiffrement

```text
Mot de passe ──Argon2id──▶ KEK
                            │ chiffre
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
