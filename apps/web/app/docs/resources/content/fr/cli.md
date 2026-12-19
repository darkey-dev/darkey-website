---
title: CLI
description: La commande darkey - login, run, proxy, mcp, keys et request, pour donner un secret à un agent sans le lui montrer.
---

> [!NOTE]
> Installation : `cargo install --git https://github.com/darkey-dev/darkey-cli`. Darkey est en version 0.1 : `darkey --help` et `darkey <commande> --help` font foi.

Mettre une clé dans les variables d'environnement **du shell de l'agent** ne suffit pas : l'agent peut lancer `env` ou `echo $CLE`. Darkey propose trois modes d'accès, du plus simple au plus sûr.

| Mode           | L'agent voit la clé ?                                    | Quand l'utiliser                                              |
| -------------- | -------------------------------------------------------- | ------------------------------------------------------------- |
| `darkey run`   | Non, mais le programme enfant l'a dans son environnement | Scripts et outils qui lisent une variable d'environnement     |
| `darkey proxy` | Jamais                                                   | Appels HTTP vers une API (OpenAI, Anthropic, GitHub, Stripe…) |
| `darkey mcp`   | Jamais                                                   | Agents compatibles MCP (Claude, Cursor…)                      |

## darkey login

Relie la CLI à une API Darkey, locale ou distante.

```bash
darkey login --server https://127.0.0.1:7700 --fingerprint <empreinte SHA-256>
```

La commande complète, avec l'adresse et l'empreinte, est affichée par l'app à la création d'un agent et dans **Réglages → Connecter la CLI** : copiez-la telle quelle.

- `--server` : l'adresse de l'API (`https://` obligatoire, TLS 1.3 uniquement).
- `--fingerprint` : l'empreinte SHA-256 du certificat. La CLI **épingle** ce certificat : pas besoin d'autorité de certification en local, et un certificat substitué est refusé. Sans `--fingerprint`, le certificat doit être reconnu par le système (serveur avec Let's Encrypt, par exemple).
- `--project` : projet par défaut de `run`, `proxy` et `mcp`.
- Le token d'agent est demandé de façon interactive (saisie masquée), pour ne pas apparaître dans l'historique du shell. `--token-stdin` le lit sur l'entrée standard.

`darkey status` vérifie ensuite la connexion et l'état du coffre, `darkey me` affiche l'agent, ses projets et ses clés accordées une à une, avec la fin des accès temporaires. `darkey logout` oublie le token.

## darkey run

Lance une commande avec les secrets d'un projet injectés **uniquement dans son environnement**.

```bash
darkey run --project <id-du-projet> -- python script.py
darkey run --project <id-du-projet> --only OPENAI_API_KEY -- python script.py
```

`--project` prend l'**identifiant** du projet (copiable depuis l'app, ou affiché par `darkey keys`). `--only` limite l'injection à certains secrets.

- Les secrets ne passent jamais par le shell parent : l'agent qui a lancé la commande ne les a pas.
- La sortie standard et la sortie d'erreur du programme passent par un **filtre de masquage** : toute occurrence d'une valeur de secret, y compris encodée en base64 ou en URL, est remplacée par `[darkey:NOM_DU_SECRET]`.

```text
$ darkey run --project 6d0c… -- sh -c 'echo $OPENAI_API_KEY'
[darkey:OPENAI_API_KEY]
```

Un **secret fichier** (`.p8`, `.p12`, `.pem`, compte de service `.json`…) est écrit dans un dossier temporaire privé (droits `0600`), et la variable contient son **chemin**, par exemple `ASC_API_KEY=/tmp/darkey-…/AuthKey_ABC123.p8`. Le dossier est supprimé à la fin de la commande.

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
darkey proxy --project <id-du-projet>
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
darkey mcp --project <id-du-projet>
```

Exemple de configuration côté client MCP :

```json
{
  "mcpServers": {
    "darkey": {
      "command": "darkey",
      "args": ["mcp", "--project", "<id-du-projet>"]
    }
  }
}
```

Outils exposés :

| Outil                      | Rôle                                                                        |
| -------------------------- | --------------------------------------------------------------------------- |
| `list_secrets`             | Liste les **noms** des secrets disponibles, jamais les valeurs.             |
| `run_with_secrets`         | Lance une commande avec des secrets injectés (comme `darkey run`).          |
| `http_request_with_secret` | Fait une requête HTTP avec un secret ajouté (comme le proxy).               |
| `list_keys`                | Tous les projets et le nom de leurs clés (comme `darkey keys`).             |
| `request_access`           | Demande l'accès à une clé ou à un projet (comme `darkey request`).          |
| `access_status`            | Suit une demande : en attente, autorisée (jusqu'à quand), refusée, expirée. |
| `whoami`                   | L'agent, ses projets et ses clés accordées (comme `darkey me`).             |

**Aucun outil ne renvoie une valeur en clair.**

## darkey keys

Liste **tous les projets** et le **nom** de leurs clés, jamais leur valeur, en marquant d'un ✓ celles que l'agent peut déjà utiliser, avec la fin de l'accès. C'est ce qui permet à l'agent de trouver lui-même le nom exact à demander.

```text
$ darkey keys
GLOBAL  (f562…)  some keys
  • CLOUDFLARE_API_KEY  ✓ until 1805466987 (in 89d23h)
  • DOKPLOY_API_KEY
  • SENTRY_TOKEN

billing  (91aa…)  no access
  • STRIPE_KEY
Ask for a key with: darkey request --project <PROJECT> --secret <NAME> --reason "…" --wait
```

`--project <nom ou id>` limite la liste à un projet. Réservé aux agents créés avec la permission **Lister les clés** (`keys.list`) ; sans elle, la commande est refusée.

## darkey request

Demande au propriétaire l'accès à **une clé** (ou, exceptionnellement, à un projet entier), avec une raison. Le propriétaire répond dans une fenêtre de l'app de bureau et choisit la durée.

```bash
darkey request --project GLOBAL --secret STRIPE_KEY \
  --reason "Synchroniser les prix Stripe, comme demandé." --ttl 1h --wait
# approved	until 1766150000 (in 1h)
# Use it with: darkey run --project f562… --only STRIPE_KEY -- <command>
```

- `--project` : nom ou identifiant ; `--secret` : nom exact de la clé. **Sans `--secret`**, la demande porte sur le **projet entier** : à réserver aux tâches qui ont besoin de beaucoup de ses clés.
- `--reason` : 1 à 500 caractères, affichés tels quels au propriétaire et conservés dans le journal d'audit.
- `--ttl` : durée **proposée** (`30m`, `1h`, `1d`, `2w`… jusqu'à `90d`). Le propriétaire choisit la durée réelle : 1 h, 8 h, 24 h, 7 j, 30 j ou 90 j.
- `--wait` attend la réponse (10 minutes au plus) : code de sortie **0** autorisé, **3** refusé, **4** expiré. Sans `--wait`, la commande affiche l'identifiant de la demande ; `darkey request --id <id> --wait` la suit.
- Un « oui » pour une clé n'ouvre **que cette clé**. Au plus 3 demandes en attente par agent.

## Commandes du propriétaire

Pour automatiser sans l'app : `darkey owner unlock` ouvre une session propriétaire, puis `darkey projects`, `darkey secrets` et `darkey agents` gèrent projets, secrets (jamais affichés) et agents. Par exemple :

```bash
darkey agents create --name ci --project <id> --permission keys.list --ttl-secs 86400
```

Ces commandes ne doivent **jamais** être lancées par un agent : elles sont réservées au propriétaire du coffre.
