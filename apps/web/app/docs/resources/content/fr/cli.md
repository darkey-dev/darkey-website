---
title: CLI
description: Référence de la commande darkey - chaque commande et chaque option, de login à run, proxy, mcp, keys et request.
---

La CLI `darkey` est l'outil de l'**agent** : elle récupère les secrets avec le token d'agent et les injecte là où ils servent, sans jamais les afficher. Le propriétaire, lui, gère le coffre depuis l'[app de bureau](/docs/desktop-app). `darkey --help` et `darkey <commande> --help` font foi.

## Vue d'ensemble

| Commande                                           | Rôle                                                                         |
| -------------------------------------------------- | ---------------------------------------------------------------------------- |
| `darkey login`                                     | Enregistre le serveur, l'empreinte de son certificat et le token d'agent.    |
| `darkey logout`                                    | Oublie les tokens enregistrés.                                               |
| `darkey status`                                    | Affiche la configuration et vérifie la connexion au serveur.                 |
| `darkey me`                                        | L'agent, ses projets et ses clés accordées une à une, avec leur échéance.    |
| `darkey keys`                                      | Tous les projets et les noms de leurs clés (permission « Lister les clés »). |
| `darkey request`                                   | Demande au propriétaire l'accès à une clé ou à un projet.                    |
| `darkey ssh`                                       | Demande au propriétaire de lancer une commande sur un de ses serveurs.       |
| `darkey run`                                       | Lance une commande avec les secrets dans son environnement, sortie masquée.  |
| `darkey proxy`                                     | Proxy HTTP local qui ajoute la clé aux requêtes vers des hôtes autorisés.    |
| `darkey mcp`                                       | Serveur MCP sur l'entrée et la sortie standard.                              |
| `darkey owner` / `projects` / `secrets` / `agents` | Commandes de dépannage du propriétaire.                                      |

Option commune à toutes les commandes : `--config <PATH>`, le fichier de configuration à utiliser.

## darkey login

```bash
darkey login --server https://127.0.0.1:7700 --fingerprint 3f1c…e9
# Agent token: (saisie masquée)
```

La commande complète, avec votre serveur et son empreinte, est donnée par l'app : dans la fenêtre du token à la création d'un agent, et dans **« Réglages » → « Connecter la CLI »**.

| Option                   | Rôle                                                                                                                                                                                                            |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--server <URL>`         | Adresse du serveur, en `https://` obligatoirement. Obligatoire.                                                                                                                                                 |
| `--fingerprint <SHA256>` | Empreinte SHA-256 du certificat du serveur. Le certificat est alors **épinglé** : seule cette empreinte est acceptée. Sans elle, le certificat doit être reconnu par les autorités du système (Let's Encrypt…). |
| `--token <TOKEN>`        | Le token d'agent en argument. À éviter : il reste dans l'historique du shell.                                                                                                                                   |
| `--token-stdin`          | Lit le token sur l'entrée standard (scripts, CI).                                                                                                                                                               |
| `--project <ID>`         | Projet par défaut pour `run`, `proxy`, `mcp` et `request`.                                                                                                                                                      |

Sans `--token` ni `--token-stdin`, le token est demandé sans écho. La CLI vérifie que le serveur répond avant d'enregistrer quoi que ce soit, et n'accepte que TLS 1.3.

### Configuration

La configuration est écrite dans `~/.config/darkey/config.toml` (ou `$XDG_CONFIG_HOME/darkey/`, ou `$DARKEY_CONFIG`, ou `--config`), avec les droits `0600` dans un dossier `0700`. La CLI refuse de lire un fichier accessible à d'autres utilisateurs.

Ces variables remplacent les valeurs du fichier, ce qui est utile en CI. Elles ne sont jamais transmises aux commandes lancées par `darkey run`.

| Variable             | Remplace                   |
| -------------------- | -------------------------- |
| `DARKEY_SERVER`      | `--server`                 |
| `DARKEY_FINGERPRINT` | `--fingerprint`            |
| `DARKEY_TOKEN`       | le token d'agent           |
| `DARKEY_PROJECT`     | le projet par défaut       |
| `DARKEY_CONFIG`      | le chemin de configuration |

Si le certificat du serveur change (par exemple après une réinstallation), son empreinte change : refaites `darkey login`.

## darkey status

```text
$ darkey status
config:      /home/vous/.config/darkey/config.toml
server:      https://127.0.0.1:7700
certificate: pinned sha256 3f1c…e9
agent token: set
owner:       no session
project:     (not set)
vault:       reachable, initialized, unlocked
```

## darkey me

```text
$ darkey me
agent:    ci (3b1f…)
projects:
  ios  6d0c…  permanent
secrets (granted one by one, the rest of their project stays closed):
  billing/STRIPE_SECRET_KEY  91aa…  until 1766150000 (in 42m)
```

## darkey keys

```bash
darkey keys [--project <nom|id>]
```

Liste tous les projets du coffre et les **noms** de leurs clés, en marquant ce que l'agent peut déjà utiliser. Jamais de valeur. Nécessite un agent créé avec la permission **« Lister les clés »** (`keys.list`). Exemple de sortie dans [Demandes d'accès](/docs/access-requests#1-trouver-la-cle-darkey-keys).

| Option                | Rôle                                                                                    |
| --------------------- | --------------------------------------------------------------------------------------- |
| `--project <nom\|id>` | N'affiche qu'un projet (identifiant ou nom exact, sinon sans tenir compte de la casse). |

## darkey request

```bash
darkey request --project <nom|id> [--secret <NOM>] --reason "…" [--ttl 1h] [--wait]
darkey request --id <id> [--wait]
```

| Option                | Rôle                                                                                                            |
| --------------------- | --------------------------------------------------------------------------------------------------------------- |
| `--project <nom\|id>` | Le projet. Par défaut : celui de la configuration.                                                              |
| `--secret <NOM>`      | La clé demandée. Sans elle, la demande porte sur le **projet entier**.                                          |
| `--reason "…"`        | La raison, 1 à 500 caractères, lue par le propriétaire. Obligatoire pour une nouvelle demande.                  |
| `--ttl <durée>`       | Durée proposée : `30m`, `1h`, `2h30m`, `1d`, `2w`, `90d` ou des secondes, de 1 min à 90 jours. Par défaut `1h`. |
| `--wait`              | Attend la réponse (10 minutes au plus).                                                                         |
| `--id <id>`           | Consulte (ou attend) une demande existante.                                                                     |

Codes de sortie avec `--wait` : **0** autorisé, **3** refusé, **4** expiré, **1** erreur. Le fonctionnement complet est dans [Demandes d'accès](/docs/access-requests).

## darkey ssh

```bash
darkey ssh hosts
darkey ssh exec <serveur> --reason "…" [--timeout 60] [--no-wait] -- <commande>
darkey ssh result <id>
```

| Option          | Rôle                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------ |
| `--reason "…"`  | La raison, 1 à 500 caractères, lue par le propriétaire. Obligatoire.                             |
| `--timeout <s>` | Arrête la commande après ce délai : 60 secondes par défaut, 600 au plus.                         |
| `--no-wait`     | Rend la main avec l'identifiant ; `darkey ssh result <id>` attend le résultat, gardé 15 minutes. |

`exec` se termine avec le **code de retour de la commande distante**. Autres codes : **3** refusée, **4** sans réponse, **124** délai dépassé, **1** erreur ou commande bloquée par un filtre. Un seul argument entre guillemets est envoyé tel quel ; plusieurs sont joints par des espaces, comme avec `ssh`. Permission « Commandes SSH » requise. Voir [Commandes SSH](/docs/ssh).

## darkey run

```bash
darkey run [--project <ID>] [--only <NOM>]... -- <commande> [arguments…]
```

| Option           | Rôle                                                                 |
| ---------------- | -------------------------------------------------------------------- |
| `--project <ID>` | L'**identifiant** du projet. Par défaut : celui de la configuration. |
| `--only <NOM>`   | N'injecte que ce secret. Répétable.                                  |

```bash
darkey run --project 6d0c2a4e-… -- python script.py
darkey run --only OPENAI_API_KEY --only GITHUB_TOKEN -- npm test
```

- Les secrets texte deviennent des variables d'environnement **du seul processus enfant**. Le shell parent n'est pas modifié et rien n'est affiché.
- Les secrets fichiers deviennent des **chemins** vers une copie temporaire, supprimée à la fin de la commande (voir [Secrets fichiers](/docs/file-secrets)).
- Les sorties standard et d'erreur passent par un **filtre de masquage** : toute occurrence d'une valeur, de son encodage base64 (standard ou URL, avec ou sans `=`, y compris au milieu d'un en-tête `Basic`) ou de son encodage URL est remplacée par `[darkey:NOM]`, même coupée entre deux écritures.
- Le code de sortie de la commande est renvoyé tel quel ; si elle est tuée par un signal, `128 + signal`. `SIGTERM`, `SIGHUP`, `SIGUSR1` et `SIGUSR2` lui sont relayés.
- Les variables `DARKEY_*` sont retirées de son environnement.
- Avec seulement certaines clés d'un projet accordées, seules celles-là sont injectées.
- Sans accès au projet, `darkey run` sort avec le code 1 et propose la commande `darkey request` à lancer.

```text
$ darkey run --project 6d0c2a4e-… -- sh -c 'echo $OPENAI_API_KEY'
[darkey:OPENAI_API_KEY]
```

> [!NOTE]
> Le programme lancé a la vraie valeur dans son environnement : un programme malveillant peut la lire. Le masquage évite les fuites accidentelles. Pour des appels HTTP, préférez le proxy.

## darkey proxy

```bash
darkey proxy [--listen 127.0.0.1:7777] [--project <ID>]
```

| Option            | Rôle                                                                   |
| ----------------- | ---------------------------------------------------------------------- |
| `--listen <ADDR>` | Adresse d'écoute, de bouclage uniquement. Par défaut `127.0.0.1:7777`. |
| `--project <ID>`  | L'identifiant du projet. Par défaut : celui de la configuration.       |

L'agent appelle le proxy local en HTTP ; le proxy ajoute l'en-tête d'authentification et relaie en HTTPS vers l'hôte autorisé de la route. **La clé ne quitte jamais le processus `darkey`.**

```bash
export OPENAI_BASE_URL=http://127.0.0.1:7777/openai/v1
export OPENAI_API_KEY=inutilise        # le SDK en exige une ; le proxy la remplace
export ANTHROPIC_BASE_URL=http://127.0.0.1:7777/anthropic
curl http://127.0.0.1:7777/github/user
```

Routes intégrées :

| Préfixe      | Hôte autorisé               | En-tête ajouté                                |
| ------------ | --------------------------- | --------------------------------------------- |
| `/openai`    | `https://api.openai.com`    | `Authorization: Bearer {{OPENAI_API_KEY}}`    |
| `/anthropic` | `https://api.anthropic.com` | `x-api-key: {{ANTHROPIC_API_KEY}}`            |
| `/github`    | `https://api.github.com`    | `Authorization: Bearer {{GITHUB_TOKEN}}`      |
| `/stripe`    | `https://api.stripe.com`    | `Authorization: Bearer {{STRIPE_SECRET_KEY}}` |

Routes personnalisées, dans `config.toml` :

```toml
[proxy]
presets = ["openai", "anthropic"]   # absent = toutes ; [] = aucune

[[proxy.routes]]
prefix = "/mistral"
upstream = "https://api.mistral.ai"
headers = { Authorization = "Bearer {{MISTRAL_API_KEY}}" }
```

Règles appliquées :

- **Liste blanche stricte** : une requête ne part que vers l'hôte de sa route. Un chemin sans route répond 404 ; `..`, `%2e`, `%2f` et `\` sont refusés.
- Les redirections ne sont **pas suivies** : elles sont renvoyées telles quelles à l'agent.
- Les en-têtes `Authorization` envoyés par l'agent sont supprimés avant l'injection.
- Les amonts doivent être en `https://` (`http://` seulement vers `localhost`).
- Les réponses (corps et en-têtes) sont masquées comme avec `darkey run`.
- Le proxy n'accepte qu'un en-tête `Host` local et refuse les requêtes d'un navigateur venant d'une autre origine.
- Les secrets sont redemandés au serveur à chaque requête : une révocation prend effet immédiatement.
- Seuls les secrets **texte** sont injectables. Pour un fichier, utilisez `darkey run`.

> [!NOTE]
> Le proxy n'authentifie pas ses clients : tout processus local peut s'en servir (sans voir la clé) et consommer votre quota sur les API autorisées.

## darkey mcp

```bash
darkey mcp [--project <ID>]
```

Serveur MCP sur l'entrée et la sortie standard, avec les outils `list_secrets`, `run_with_secrets`, `http_request_with_secret`, `list_keys`, `request_access`, `access_status`, `ssh_hosts`, `ssh_exec`, `ssh_result` et `whoami`. `--project` est le projet par défaut des outils. Configuration pour Claude Code, Cursor et Codex : [Agents IA et skills](/docs/ai-agents#3-ajouter-le-serveur-mcp).

## Commandes propriétaire

L'app de bureau est l'outil du propriétaire ; ces commandes servent au dépannage et aux scripts. Elles utilisent le serveur enregistré par `darkey login` (ou `DARKEY_SERVER` et `DARKEY_FINGERPRINT`) et une **session propriétaire** de 12 heures, ouverte avec `darkey owner unlock`.

| Commande                                                                                          | Rôle                                                                                                             |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `darkey owner init`                                                                               | Crée le coffre et affiche la phrase de secours, une seule fois.                                                  |
| `darkey owner unlock`                                                                             | Déverrouille le coffre (mot de passe demandé sans écho) et enregistre la session.                                |
| `darkey owner lock`                                                                               | Verrouille le coffre sur le serveur et oublie la session.                                                        |
| `darkey projects list`                                                                            | Liste les projets.                                                                                               |
| `darkey projects create <NOM>`                                                                    | Crée un projet.                                                                                                  |
| `darkey projects delete <ID>`                                                                     | Supprime un projet et ses secrets.                                                                               |
| `darkey secrets list [--project <ID>]`                                                            | Nom, type, nom de fichier, taille et date. Jamais de valeur.                                                     |
| `darkey secrets set [--project <ID>] <NOM>`                                                       | Écrit un secret texte, lu sur l'entrée standard ou demandé sans écho.                                            |
| `darkey secrets set [--project <ID>] <NOM> --file <PATH> [--filename <NOM>]`                      | Écrit un secret fichier (1 Mio au plus).                                                                         |
| `darkey secrets rm [--project <ID>] <NOM>`                                                        | Supprime un secret.                                                                                              |
| `darkey agents list`                                                                              | Liste les agents, leurs projets et la fin des accès temporaires.                                                 |
| `darkey agents create --name <NOM> [--project <ID>]... [--ttl-secs <N>] [--permission keys.list]` | Crée un agent ; le token est affiché une seule fois. Sans `--project`, l'agent passera par des demandes d'accès. |
| `darkey agents revoke <ID>`                                                                       | Révoque un agent.                                                                                                |

```bash
printf %s "$VALEUR" | darkey secrets set --project 6d0c2a4e-… OPENAI_API_KEY
```

Il n'existe volontairement **aucune** commande qui affiche la valeur d'un secret.
