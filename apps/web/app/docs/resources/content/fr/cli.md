---
title: CLI
description: La commande darkey - login, run, proxy et mcp, les trois façons de donner un secret à un agent sans le lui montrer.
---

> [!WARNING]
> La CLI est en cours de développement. Cette page décrit le comportement **prévu** par la conception (v0.1) ; la syntaxe exacte peut encore évoluer. `darkey --help` fait foi.

Mettre une clé dans les variables d'environnement **du shell de l'agent** ne suffit pas : l'agent peut lancer `env` ou `echo $CLE`. Darkey propose trois modes d'accès, du plus simple au plus sûr.

| Mode           | L'agent voit la clé ?                                    | Quand l'utiliser                                              |
| -------------- | -------------------------------------------------------- | ------------------------------------------------------------- |
| `darkey run`   | Non, mais le programme enfant l'a dans son environnement | Scripts et outils qui lisent une variable d'environnement     |
| `darkey proxy` | Jamais                                                   | Appels HTTP vers une API (OpenAI, Anthropic, GitHub, Stripe…) |
| `darkey mcp`   | Jamais                                                   | Agents compatibles MCP (Claude, Cursor…)                      |

## darkey login

Relie la CLI à une API Darkey, locale ou distante.

```bash
darkey login --server https://localhost:7700 --fingerprint <empreinte SHA-256>
```

- `--server` : l'adresse de l'API.
- `--fingerprint` : l'empreinte du certificat, affichée par l'API à son démarrage. La CLI **épingle** ce certificat : pas besoin d'autorité de certification en local, et un certificat substitué est refusé.
- Le token d'agent est demandé de façon interactive, pour ne pas apparaître dans l'historique du shell.

## darkey run

Lance une commande avec les secrets d'un projet injectés **uniquement dans son environnement**.

```bash
darkey run --project mon-projet -- python script.py
```

- Les secrets ne passent jamais par le shell parent : l'agent qui a lancé la commande ne les a pas.
- La sortie standard et la sortie d'erreur du programme passent par un **filtre de masquage** : toute occurrence d'une valeur de secret, y compris encodée en base64 ou en URL, est remplacée par `[darkey:NOM_DU_SECRET]`.

```text
$ darkey run --project mon-projet -- sh -c 'echo $OPENAI_API_KEY'
[darkey:OPENAI_API_KEY]
```

> [!NOTE]
> Limite assumée : un programme enfant malveillant peut toujours lire son propre environnement et faire ce qu'il veut de la valeur. Quand c'est possible, préférez le proxy.

## darkey proxy

Démarre un **proxy d'injection local**. L'agent appelle le proxy, et c'est Darkey qui ajoute l'en-tête d'authentification avant de relayer la requête en HTTPS.

```text
agent ──HTTP──▶ localhost:7777/openai/v1/chat/completions
                       │  Darkey ajoute « Authorization: Bearer <clé> »
                       ▼
                api.openai.com (HTTPS)
```

```bash
darkey proxy --project mon-projet
```

Côté agent, il suffit de changer l'URL de base de l'API :

```bash
OPENAI_BASE_URL=http://localhost:7777/openai/v1 python agent.py
```

- L'agent n'a **jamais** la clé, même dans son environnement.
- Chaque route du proxy est liée à un **hôte de destination autorisé** (liste blanche) : l'agent ne peut pas faire envoyer la clé vers un serveur à lui.
- Modèles intégrés pour les API courantes (OpenAI, Anthropic, GitHub, Stripe…), et configuration libre pour les autres.

## darkey mcp

Démarre un **serveur MCP** (Model Context Protocol) pour les agents qui le prennent en charge : Claude, Cursor, etc.

```bash
darkey mcp --project mon-projet
```

Exemple de configuration côté client MCP :

```json
{
  "mcpServers": {
    "darkey": {
      "command": "darkey",
      "args": ["mcp", "--project", "mon-projet"]
    }
  }
}
```

Outils exposés :

| Outil                      | Rôle                                                               |
| -------------------------- | ------------------------------------------------------------------ |
| `list_secrets`             | Liste les **noms** des secrets disponibles, jamais les valeurs.    |
| `run_with_secrets`         | Lance une commande avec des secrets injectés (comme `darkey run`). |
| `http_request_with_secret` | Fait une requête HTTP avec un secret ajouté (comme le proxy).      |

**Aucun outil ne renvoie une valeur en clair.**
