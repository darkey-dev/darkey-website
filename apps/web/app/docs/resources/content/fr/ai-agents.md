---
title: Agents IA et skills
description: Brancher Claude Code, Cursor, Codex ou un autre agent IA sur Darkey - skills, serveur MCP, proxy, et les règles qu'il doit suivre.
---

Un agent IA se sert de Darkey à travers la CLI `darkey`, comme vous. Trois choses le rendent efficace : un **token** dont il ne voit jamais la valeur, les **skills** qui lui apprennent quoi faire, et, si son client le permet, le **serveur MCP**.

## 1. Préparer l'agent dans l'app

1. Dans **« Agents »** → **« Nouvel agent »**, donnez-lui un nom parlant (`claude-code-laptop`).
2. Cochez les **« Projets accessibles »** dont il a besoin tout le temps, ou aucun : il demandera le reste.
3. Cochez **« Lister les clés »** : il pourra trouver lui-même le nom exact des clés à demander.
4. Cochez **« Commandes SSH »** s'il doit pouvoir demander des commandes sur vos [serveurs](/docs/ssh).
5. Choisissez une **« Expiration »**, puis **« Créer »**.
6. Lancez **vous-même** la commande `darkey login` de la fenêtre du token, dans votre terminal, et collez-y le token.

> [!WARNING]
> Ne donnez jamais le token à l'agent : pas dans la conversation, pas dans un fichier du projet, pas dans une configuration MCP. La CLI le garde dans `~/.config/darkey/config.toml` et s'en sert pour lui.

## 2. Installer les skills

Les [skills Darkey](https://github.com/darkey-dev/darkey-skills) sont au format [Vercel Skills](https://github.com/vercel-labs/skills), compris par Claude Code, Cursor, Codex et d'autres :

```bash
# Toutes les skills, pour les agents détectés dans le projet
npx skills add darkey-dev/darkey-skills

# Seulement pour Claude Code
npx skills add darkey-dev/darkey-skills --agent claude-code

# Pour tous vos projets et tous vos agents, sans questions
npx skills add darkey-dev/darkey-skills --global --all -y

# Voir la liste, ou n'en prendre qu'une
npx skills add darkey-dev/darkey-skills --list
npx skills add darkey-dev/darkey-skills --skill darkey-run
```

| Skill                    | Ce qu'elle apprend à l'agent                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `darkey-run`             | Lancer une commande avec `darkey run --project <id> -- <cmd>` ; les secrets fichiers sont des chemins.            |
| `darkey-proxy`           | Appeler une API HTTP à travers le proxy local, pour que la clé n'entre dans aucun processus.                      |
| `darkey-mcp`             | Utiliser les outils MCP, et ajouter Darkey à Claude Code, Cursor ou Codex.                                        |
| `darkey-access-requests` | Trouver le nom exact avec `darkey keys`, demander une clé à la fois avec une raison honnête, accepter la réponse. |
| `darkey-setup`           | Vous guider pour `darkey login`, vérifier avec `darkey status`, `darkey me`, `darkey keys`.                       |

Chaque skill répète les mêmes règles de sécurité :

1. Ne jamais afficher une valeur (`echo $CLE`, `env`, `cat` d'un fichier de clé…).
2. Ne jamais sortir une valeur du processus enfant (fichier, `.env`, commit, URL…).
3. Ne jamais mettre une valeur dans la conversation, ni demander à l'utilisateur d'en coller une : il la range dans l'app.
4. `[darkey:NOM]` veut dire que ça a marché : ne jamais chercher à contourner le masquage.
5. Ne jamais lire les identifiants de Darkey (`~/.config/darkey/config.toml`, `$DARKEY_TOKEN`, données de l'app).
6. Un refus est une réponse : faire une demande d'accès, ne pas chercher la clé ailleurs.
7. Les actions de propriétaire (`darkey owner`, `darkey agents create`, `darkey secrets set`…) sont réservées à l'humain.

## 3. Ajouter le serveur MCP

`darkey mcp` est un serveur MCP sur l'entrée et la sortie standard. Il utilise le token enregistré par `darkey login` : **rien de secret** dans la configuration. `--project` est le projet par défaut des outils (identifiant) ; il est facultatif.

### Claude Code

```bash
claude mcp add darkey -- darkey mcp --project 6d0c2a4e-…
```

### Cursor, Claude Desktop et la plupart des clients

Dans `.cursor/mcp.json` (projet) ou `~/.cursor/mcp.json` :

```json
{
  "mcpServers": {
    "darkey": { "command": "darkey", "args": ["mcp", "--project", "6d0c2a4e-…"] }
  }
}
```

### Codex

Dans `~/.codex/config.toml` :

```toml
[mcp_servers.darkey]
command = "darkey"
args = ["mcp", "--project", "6d0c2a4e-…"]
```

### Les outils

| Outil                      | Arguments                                               | Rôle                                                                                                                                                       |
| -------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `list_secrets`             | `project?`                                              | Noms et types des secrets du projet, et routes du proxy. Jamais de valeur.                                                                                 |
| `run_with_secrets`         | `command`, `project?`, `only?`, `cwd?`, `timeout_secs?` | Lance une commande shell avec les secrets dans son environnement, comme `darkey run`. Sortie masquée, 256 Kio au plus, 120 s par défaut (1 800 s au plus). |
| `http_request_with_secret` | `path`, `method?`, `headers?`, `body?`, `project?`      | Requête HTTP à travers une route du proxy (`/openai/v1/models`). Réponse masquée.                                                                          |
| `list_keys`                | `project?`                                              | Tous les projets et les noms de leurs clés, comme `darkey keys`. Permission « Lister les clés » requise.                                                   |
| `request_access`           | `project`, `secret?`, `reason`, `ttl_secs?`             | Demande une clé (ou, sans `secret`, le projet entier). `ttl_secs` : proposition, 3 600 par défaut, 90 jours au plus.                                       |
| `access_status`            | `id`                                                    | État d'une demande : `pending`, `approved` (avec `granted_until`), `denied` ou `expired`.                                                                  |
| `ssh_hosts`                | aucun                                                   | Les [serveurs](/docs/ssh) sur lesquels demander une commande. Permission « Commandes SSH » requise, comme pour les deux suivants.                          |
| `ssh_exec`                 | `host`, `command`, `reason`, `timeout_secs?`            | Demande une commande sur un serveur. Rien ne part sans votre accord, sauf les commandes que vous avez choisi de laisser passer.                            |
| `ssh_result`               | `id`                                                    | Attend la réponse (25 s par appel), puis renvoie le code de retour et la sortie masquée.                                                                   |
| `whoami`                   | aucun                                                   | L'agent, ses projets et ses clés accordées une à une, avec leur échéance.                                                                                  |

**Aucun outil ne renvoie une valeur en clair.** Quand un outil échoue faute d'accès, son message dit à l'agent d'utiliser `list_keys` puis `request_access`.

## 4. Choisir le bon mode

| Besoin de l'agent                                         | Mode                                                                   | La clé est-elle dans un processus de l'agent ? |
| --------------------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------- |
| Appeler une API HTTP (OpenAI, Anthropic, GitHub, Stripe…) | [`darkey proxy`](/docs/cli#darkey-proxy) ou `http_request_with_secret` | Non, jamais                                    |
| Lancer un script, des tests, un build, un déploiement     | [`darkey run`](/docs/cli#darkey-run) ou `run_with_secrets`             | Oui, dans l'environnement de la commande       |
| Signer, notariser, utiliser un fichier de clé             | `darkey run` (le fichier devient un chemin)                            | Oui, sur le disque pendant la commande         |
| Lancer une commande sur un serveur                        | [`darkey ssh`](/docs/ssh) ou `ssh_exec`                                | Non, jamais                                    |

Le proxy est le plus sûr : préférez-le dès qu'il s'agit d'appels HTTP.

## 5. Ce que vous verrez

- Dans la conversation : `[darkey:OPENAI_API_KEY]` à la place de toute valeur qui ressortirait.
- Dans l'app : les [demandes d'accès](/docs/access-requests) de l'agent, dans une fenêtre où vous choisissez la durée.
- Dans **« Journal d'audit »** : chaque utilisation, au nom de l'agent.

Si l'agent vous demande de coller une clé dans la conversation, refusez : rangez-la dans l'app et laissez-le la demander.
