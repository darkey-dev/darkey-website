---
title: API
description: Référence HTTP de darkey-api - authentification, coffre, projets, secrets, agents, demandes d'accès et audit, avec des exemples curl.
---

Cette page s'adresse à ceux qui veulent **automatiser** Darkey ou écrire leur propre client. Pour un usage normal, l'[app de bureau](/docs/desktop-app) et la [CLI](/docs/cli) font tous ces appels pour vous.

La spécification complète (corps, réponses, codes d'erreur) est le fichier OpenAPI 3.1 [`openapi.yaml`](https://github.com/darkey-dev/darkey-api/blob/main/openapi.yaml), aussi servi par chaque serveur sur `GET /v1/openapi.yaml`.

## Généralités

- Toutes les routes sont sous `/v1`, en **HTTPS uniquement** (TLS 1.3).
- Les corps sont en JSON (`Content-Type: application/json`).
- Les erreurs sont en JSON : `{"error": "…"}`.
- Le coffre démarre **verrouillé** : tant qu'il n'est pas déverrouillé, les routes qui ont besoin d'une clé de projet répondent `423`.

| Code  | Signification                                                                  |
| ----- | ------------------------------------------------------------------------------ |
| `400` | Corps invalide (JSON mal formé, valeur hors limites).                          |
| `401` | Token absent, invalide, expiré ou révoqué ; mauvais mot de passe.              |
| `403` | Token valide, mais sans accès à cette ressource ou sans la permission requise. |
| `404` | Projet, secret, agent ou demande introuvable.                                  |
| `409` | Conflit : déjà existant, déjà accordé, demande plus en attente.                |
| `423` | Coffre verrouillé.                                                             |
| `429` | Trop de tentatives ou de demandes ; voir l'en-tête `Retry-After`.              |

## Authentification

Deux sortes de jetons, dans l'en-tête `Authorization: Bearer <token>`. Le serveur ne stocke que leur empreinte SHA-256.

| Jeton        | Préfixe     | Obtenu par                         | Durée                                | Donne accès à            |
| ------------ | ----------- | ---------------------------------- | ------------------------------------ | ------------------------ |
| Propriétaire | `dk_owner_` | `POST /v1/vault/init` ou `/unlock` | 12 h, fin à `lock` ou au redémarrage | Tout le coffre           |
| Agent        | `dk_agent_` | `POST /v1/agents` (propriétaire)   | Expiration choisie, ou aucune        | Les routes `/v1/agent/…` |

## Coffre

| Méthode | Route                | Auth         | Rôle                                                                                                         |
| ------- | -------------------- | ------------ | ------------------------------------------------------------------------------------------------------------ |
| GET     | `/v1/health`         | aucune       | Répond `ok`.                                                                                                 |
| GET     | `/v1/openapi.yaml`   | aucune       | La spécification OpenAPI.                                                                                    |
| GET     | `/v1/vault`          | aucune       | Coffre initialisé ? déverrouillé ? Nom d'utilisateur (`username`).                                           |
| POST    | `/v1/vault/init`     | aucune       | `{password, username?}` → `recovery_phrase` (affichée une seule fois) et jeton propriétaire. Limité (`429`). |
| POST    | `/v1/vault/unlock`   | aucune       | `{password}` ou `{recovery_phrase}` → jeton propriétaire. Limité (`429`).                                    |
| POST    | `/v1/vault/lock`     | propriétaire | Efface la clé maître de la mémoire et ferme toutes les sessions.                                             |
| PUT     | `/v1/vault/password` | propriétaire | `{new_password}`.                                                                                            |

## Projets et secrets

| Méthode | Route                              | Auth         | Rôle                                                                                            |
| ------- | ---------------------------------- | ------------ | ----------------------------------------------------------------------------------------------- |
| GET     | `/v1/projects`                     | propriétaire | Liste les projets.                                                                              |
| POST    | `/v1/projects`                     | propriétaire | Crée un projet `{name}`.                                                                        |
| DELETE  | `/v1/projects/{id}`                | propriétaire | Supprime le projet, ses secrets et les accès qui y mènent.                                      |
| POST    | `/v1/projects/{id}/rotate`         | propriétaire | Nouvelle clé de projet, secrets re-chiffrés.                                                    |
| GET     | `/v1/projects/{id}/secrets`        | propriétaire | Nom, type (`kind`), nom de fichier, taille et dates. **Sans les valeurs.**                      |
| GET     | `/v1/projects/{id}/secrets/{NAME}` | propriétaire | Lit la valeur : `{name, kind: "text", value}` ou `{name, kind: "file", filename, content_b64}`. |
| PUT     | `/v1/projects/{id}/secrets/{NAME}` | propriétaire | Écrit `{value}`, ou `{kind: "file", filename, content_b64}` (1 Mio au plus une fois décodé).    |
| DELETE  | `/v1/projects/{id}/secrets/{NAME}` | propriétaire | Supprime le secret et les accès accordés à cette clé.                                           |

## Agents

| Méthode | Route             | Auth         | Rôle                                                                                                                                                                                  |
| ------- | ----------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET     | `/v1/agents`      | propriétaire | Liste les agents, avec `permissions`, `grants` (accès aux projets et leur échéance) et `secret_grants` (clés accordées une à une).                                                    |
| POST    | `/v1/agents`      | propriétaire | `{name, projects, permissions?, ttl_secs?}` → `{id, token, expires_at}`. `projects` peut être vide ; `permissions` : `["keys.list", "ssh.exec"]`. Le token n'est affiché qu'une fois. |
| DELETE  | `/v1/agents/{id}` | propriétaire | Révoque l'agent.                                                                                                                                                                      |

## Routes de l'agent

| Méthode | Route                            | Auth  | Rôle                                                                                                                                                       |
| ------- | -------------------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST    | `/v1/agent/resolve`              | agent | `{project, names?}` → `{secrets, files}`. Réservé à la CLI, qui injecte les valeurs ; sans le projet entier, seules les clés accordées.                    |
| GET     | `/v1/agent/me`                   | agent | L'agent, ses `permissions`, ses `projects` et ses `secrets` accordés une à une, avec échéances. Jamais de valeur.                                          |
| GET     | `/v1/agent/catalog`              | agent | Tous les projets et les noms de leurs clés, avec `access` (`full`, `partial`, `none`). Jamais de valeur. Permission `keys.list`, sinon `403`.              |
| POST    | `/v1/agent/access-requests`      | agent | `{project, secret?, reason, ttl_secs?}` → `202 {id, status, expires_at}`. Sans `secret` : le projet entier. `ttl_secs` : 60 à 7 776 000, 3 600 par défaut. |
| GET     | `/v1/agent/access-requests/{id}` | agent | `{id, status, project_id, secret, granted_until}`. `status` : `pending`, `approved`, `denied` ou `expired`.                                                |
| GET     | `/v1/agent/ssh/hosts`            | agent | Les serveurs : `{name, username, project_id}`. Permission `ssh.exec`, sinon `403`, comme pour les deux suivantes.                                          |
| POST    | `/v1/agent/ssh/exec`             | agent | `{host, command, reason, timeout_secs?}` → `202 {id, status, expires_at}`. `403` si un filtre bloque la commande.                                          |
| GET     | `/v1/agent/ssh/exec/{id}`        | agent | État (`pending`, `running`, `done`, `failed`, `denied`, `expired`), puis `exit_code`, `stdout` et `stderr` masqués.                                        |

> [!WARNING]
> `/v1/agent/resolve` renvoie les valeurs en clair à qui présente un token d'agent valide. C'est pourquoi le token doit rester dans la configuration de la CLI, jamais dans l'environnement ou le contexte de l'agent.

## Demandes d'accès (propriétaire)

| Méthode | Route                              | Auth         | Rôle                                                                                                                                  |
| ------- | ---------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| GET     | `/v1/access-requests`              | propriétaire | `?status=pending` : demandes en attente, les plus anciennes d'abord (agent, projet, `secret_name` ou `null`, raison, durée proposée). |
| POST    | `/v1/access-requests/{id}/approve` | propriétaire | `{ttl_secs?}` : durée choisie, de 3 600 (1 h) à 7 776 000 (90 jours). → `{id, status, granted_ttl_secs, granted_until}`.              |
| POST    | `/v1/access-requests/{id}/deny`    | propriétaire | Refuse la demande.                                                                                                                    |

Une demande attend **10 minutes** ; ensuite elle passe à `expired`. Un agent ne peut avoir plus de 3 demandes en attente (`429`).

## Commandes SSH (propriétaire)

| Méthode | Route                           | Auth         | Rôle                                                                                                                                                           |
| ------- | ------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET     | `/v1/ssh/hosts`                 | propriétaire | Les serveurs enregistrés, avec leurs filtres.                                                                                                                  |
| POST    | `/v1/ssh/hosts`                 | propriétaire | Ajoute un serveur : `{project_id, name, address, port?, username, secret_name, passphrase_secret?, host_key, base_filters?, deny_patterns?, allow_patterns?}`. |
| PUT     | `/v1/ssh/hosts/{id}`            | propriétaire | Remplace la définition du serveur.                                                                                                                             |
| DELETE  | `/v1/ssh/hosts/{id}`            | propriétaire | Supprime le serveur.                                                                                                                                           |
| POST    | `/v1/ssh/probe`                 | propriétaire | `{address, port?}` → `{host_key, algorithm, fingerprint}` : la clé présentée par le serveur, à vérifier avant de l'enregistrer.                                |
| POST    | `/v1/ssh/hosts/{id}/check`      | propriétaire | Essaie la connexion → `{ok, code, error}`.                                                                                                                     |
| GET     | `/v1/ssh/requests`              | propriétaire | Les commandes en attente.                                                                                                                                      |
| POST    | `/v1/ssh/requests/{id}/approve` | propriétaire | Lance la commande, une fois. `409` si le serveur a changé depuis la demande.                                                                                   |
| POST    | `/v1/ssh/requests/{id}/deny`    | propriétaire | Refuse la commande.                                                                                                                                            |

## Audit

| Méthode | Route       | Auth         | Rôle                                                                                    |
| ------- | ----------- | ------------ | --------------------------------------------------------------------------------------- |
| GET     | `/v1/audit` | propriétaire | Journal paginé, du plus récent au plus ancien : `?limit=&before_id=`. Jamais de valeur. |

Chaque entrée porte l'acteur (`owner` ou `agent:<id>`), l'action (`secret.resolve`, `access.approve`…), le projet, le secret, le résultat (`allowed`) et un détail éventuel (`ttl_secs=86400` pour une autorisation).

## Exemples avec curl

Les exemples visent une API locale avec son certificat auto-signé : `--cacert` indique à curl le certificat à accepter (dans le dossier des données, `cert.pem`). Il est émis pour `localhost`.

### Déverrouiller et lister les projets

```bash
export DARKEY=https://localhost:7700
export CACERT=./darkey-data/cert.pem

OWNER_TOKEN=$(curl -s --cacert "$CACERT" "$DARKEY/v1/vault/unlock" \
  -H 'content-type: application/json' \
  -d '{"password": "votre mot de passe maître"}' | jq -r .token)

curl -s --cacert "$CACERT" "$DARKEY/v1/projects" -H "authorization: Bearer $OWNER_TOKEN"
```

### Ranger un secret texte et un secret fichier

```bash
printf '{"value": "%s"}' "$OPENAI_API_KEY" | curl -s --cacert "$CACERT" -X PUT \
  "$DARKEY/v1/projects/<id>/secrets/OPENAI_API_KEY" \
  -H "authorization: Bearer $OWNER_TOKEN" -H 'content-type: application/json' -d @-

jq -n --arg b64 "$(base64 < AuthKey_ABC123.p8 | tr -d '\n')" \
  '{kind: "file", filename: "AuthKey_ABC123.p8", content_b64: $b64}' |
  curl -s --cacert "$CACERT" -X PUT "$DARKEY/v1/projects/<id>/secrets/ASC_API_KEY" \
    -H "authorization: Bearer $OWNER_TOKEN" -H 'content-type: application/json' -d @-
```

### Créer un agent

```bash
curl -s --cacert "$CACERT" "$DARKEY/v1/agents" \
  -H "authorization: Bearer $OWNER_TOKEN" -H 'content-type: application/json' \
  -d '{"name": "ci", "projects": ["<id>"], "permissions": ["keys.list"], "ttl_secs": 2592000}'
```

### Répondre à une demande d'accès

```bash
curl -s --cacert "$CACERT" "$DARKEY/v1/access-requests?status=pending" \
  -H "authorization: Bearer $OWNER_TOKEN"

curl -s --cacert "$CACERT" -X POST "$DARKEY/v1/access-requests/<id>/approve" \
  -H "authorization: Bearer $OWNER_TOKEN" -H 'content-type: application/json' \
  -d '{"ttl_secs": 28800}'
```

### Lire le journal et verrouiller

```bash
curl -s --cacert "$CACERT" "$DARKEY/v1/audit?limit=50" -H "authorization: Bearer $OWNER_TOKEN"
curl -s --cacert "$CACERT" -X POST "$DARKEY/v1/vault/lock" -H "authorization: Bearer $OWNER_TOKEN"
```
