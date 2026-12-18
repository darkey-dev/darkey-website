---
title: API
description: Les routes HTTP de darkey-api - coffre, projets, secrets, agents et audit.
---

Toutes les routes sont sous `/v1`, échangent du JSON et ne sont servies qu'en **HTTPS** (TLS 1.3). Une spécification OpenAPI est en cours de rédaction dans le dépôt [darkey-api](https://github.com/darkey-dev/darkey-api).

## Authentification

Deux types de jetons, passés dans l'en-tête `Authorization: Bearer <token>` :

- **Token propriétaire** : obtenu par `init` ou `unlock`, valable 12 heures, invalidé par `lock`. Donne accès à tout le coffre.
- **Token d'agent** : créé par le propriétaire, limité à des projets, avec expiration optionnelle et révocation. Ne donne accès qu'à `/v1/agent/resolve`.

Le serveur ne stocke que le hash SHA-256 des tokens.

## Coffre

| Méthode | Route                | Auth         | Rôle                                                                            |
| ------- | -------------------- | ------------ | ------------------------------------------------------------------------------- |
| GET     | `/v1/vault`          | aucune       | Le coffre est-il initialisé ? déverrouillé ?                                    |
| POST    | `/v1/vault/init`     | aucune       | `{password}` → phrase de secours (affichée une seule fois) + token propriétaire |
| POST    | `/v1/vault/unlock`   | aucune       | `{password}` ou `{recovery_phrase}` → token propriétaire (12 h)                 |
| POST    | `/v1/vault/lock`     | propriétaire | Efface la clé maître de la mémoire et ferme les sessions                        |
| PUT     | `/v1/vault/password` | propriétaire | `{new_password}`                                                                |

## Projets

| Méthode | Route                      | Auth         | Rôle                                        |
| ------- | -------------------------- | ------------ | ------------------------------------------- |
| GET     | `/v1/projects`             | propriétaire | Liste les projets                           |
| POST    | `/v1/projects`             | propriétaire | Crée un projet `{name}`                     |
| DELETE  | `/v1/projects/{id}`        | propriétaire | Supprime le projet et ses secrets           |
| POST    | `/v1/projects/{id}/rotate` | propriétaire | Nouvelle clé de projet, secrets re-chiffrés |

## Secrets

| Méthode | Route                              | Auth         | Rôle                                |
| ------- | ---------------------------------- | ------------ | ----------------------------------- |
| GET     | `/v1/projects/{id}/secrets`        | propriétaire | Noms et dates, **sans les valeurs** |
| GET     | `/v1/projects/{id}/secrets/{NAME}` | propriétaire | Lit la valeur                       |
| PUT     | `/v1/projects/{id}/secrets/{NAME}` | propriétaire | Écrit `{value}`                     |
| DELETE  | `/v1/projects/{id}/secrets/{NAME}` | propriétaire | Supprime le secret                  |

## Agents

| Méthode | Route               | Auth         | Rôle                                                                        |
| ------- | ------------------- | ------------ | --------------------------------------------------------------------------- |
| GET     | `/v1/agents`        | propriétaire | Liste les agents                                                            |
| POST    | `/v1/agents`        | propriétaire | Crée `{name, projects, ttl_secs?}` → token d'agent (affiché une seule fois) |
| DELETE  | `/v1/agents/{id}`   | propriétaire | Révoque l'agent                                                             |
| POST    | `/v1/agent/resolve` | agent        | `{project, names?}` → secrets, pour la CLI qui les injecte                  |

## Audit

| Méthode | Route       | Auth         | Rôle                                  |
| ------- | ----------- | ------------ | ------------------------------------- |
| GET     | `/v1/audit` | propriétaire | Journal paginé : `?limit=&before_id=` |

## Exemple

```bash
curl https://localhost:7700/v1/vault/unlock \
  --cacert darkey-data/cert.pem \
  -H 'content-type: application/json' \
  -d '{"password": "…"}'
```

```json
{ "token": "…" }
```

## À venir

- Postgres pour le mode VPS (SQLite seulement pour l'instant).
- Limitation du nombre de tentatives de déverrouillage.
- Spécification OpenAPI complète.
