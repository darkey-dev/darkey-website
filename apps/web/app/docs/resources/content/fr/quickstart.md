---
title: Démarrage rapide
description: De zéro à un agent qui utilise une clé d'API sans la voir, en cinq étapes.
---

Ce guide utilise directement l'[API HTTP](/docs/api) avec `curl`, pour montrer ce qui se passe réellement. L'application de bureau et la CLI feront la même chose avec moins de frappe.

> [!NOTE]
> L'API n'accepte que HTTPS. Avec le certificat auto-signé généré au premier démarrage, indiquez-le à `curl` avec `--cacert darkey-data/cert.pem` (il est émis pour `localhost`, d'où les URL ci-dessous). Les exemples utilisent `-k` pour rester courts : ne le faites que pour un essai local.

## 1. Démarrer l'API

```bash
cd darkey-api
cargo run --release
```

## 2. Créer le coffre

```bash
curl -k https://localhost:7700/v1/vault/init \
  -H 'content-type: application/json' \
  -d '{"password": "une phrase de passe longue et unique"}'
```

La réponse contient :

- `recovery_phrase` : la **phrase de secours de 13 mots**, affichée **une seule fois**. Écrivez-la sur papier et rangez-la : c'est le seul moyen de récupérer le coffre si vous perdez le mot de passe ;
- `token` : un **token propriétaire** (valable 12 h), à utiliser dans l'en-tête `Authorization: Bearer …` des appels suivants.

```bash
export OWNER_TOKEN="…"
```

## 3. Créer un projet et y ranger un secret

```bash
curl -k https://localhost:7700/v1/projects \
  -H "authorization: Bearer $OWNER_TOKEN" \
  -H 'content-type: application/json' \
  -d '{"name": "mon-projet"}'
# → renvoie l'identifiant du projet, noté <id> ci-dessous

curl -k -X PUT https://localhost:7700/v1/projects/<id>/secrets/OPENAI_API_KEY \
  -H "authorization: Bearer $OWNER_TOKEN" \
  -H 'content-type: application/json' \
  -d '{"value": "sk-…"}'
```

## 4. Créer un agent

Un agent reçoit un token limité aux projets choisis, ici pour 24 heures :

```bash
curl -k https://localhost:7700/v1/agents \
  -H "authorization: Bearer $OWNER_TOKEN" \
  -H 'content-type: application/json' \
  -d '{"name": "agent-de-test", "projects": ["<id>"], "ttl_secs": 86400}'
```

Le token d'agent (`token` dans la réponse) n'est affiché **qu'une fois**. Seul son hash SHA-256 est conservé côté serveur. Confiez-le à la CLI, **pas à l'agent** : c'est la CLI qui s'en sert pour récupérer les secrets.

## 5. Lancer l'agent sans lui donner la clé

Enregistrez d'abord le serveur et le token d'agent dans la CLI (le token est demandé de façon interactive, pour ne pas finir dans l'historique du shell) :

```bash
darkey login --server https://localhost:7700 --fingerprint <empreinte SHA-256>
```

Puis lancez l'agent :

```bash
darkey run --project mon-projet -- python agent.py
```

La CLI récupère les secrets du projet et les injecte **uniquement dans l'environnement du processus enfant**. Si la clé apparaît dans la sortie du programme, elle est remplacée par `[darkey:OPENAI_API_KEY]`.

Pour aller plus loin et que l'agent n'ait **jamais** la clé, même dans son environnement, utilisez le [proxy d'injection](/docs/cli#darkey-proxy).

## Et ensuite ?

- Consultez le journal d'audit : `GET /v1/audit`.
- Verrouillez le coffre quand vous avez fini : `POST /v1/vault/lock`.
- Lisez la page [Sécurité](/docs/security) pour savoir exactement contre quoi Darkey vous protège.
