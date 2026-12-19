---
title: Introduction
description: Darkey garde les secrets de vos agents IA dans un coffre chiffré, et les leur fait utiliser sans jamais les leur montrer.
---

Un agent IA (Claude Code, Cursor, Codex, un script…) a besoin de clés d'API pour travailler. Si ces clés sont dans les variables d'environnement de son shell, il suffit d'un `env`, d'un `echo $OPENAI_API_KEY` ou d'une injection de prompt pour qu'elles apparaissent en clair dans la conversation, un journal ou un serveur tiers.

**Darkey** est un coffre à secrets pensé pour ce cas : l'agent **utilise** les secrets, il ne les **voit** pas.

## Comment ça marche

1. Vous gérez tout depuis l'**[app de bureau](/docs/desktop-app)** : le coffre, les projets, les secrets (textes ou fichiers comme une clé `.p8`), les agents et le journal d'audit.
2. Chaque agent reçoit un **token** que vous confiez à la **CLI `darkey`**, pas à l'agent.
3. L'agent lance ses commandes à travers la CLI : `darkey run`, le proxy local ou le serveur MCP injectent les secrets là où ils servent et remplacent toute valeur qui ressortirait par `[darkey:NOM]`.
4. S'il lui manque une clé, l'agent la **demande** : une fenêtre s'ouvre dans l'app, vous répondez **Refuser** ou **Autoriser** et choisissez la durée.

## Ce que Darkey garantit

- Les secrets sont **chiffrés au repos** (XChaCha20-Poly1305, une clé par projet, clé maître protégée par votre mot de passe via Argon2id) et en transit (**TLS 1.3 uniquement**, échange de clés post-quantique hybride).
- Aucune commande de la CLI ni aucun outil MCP ne renvoie une valeur en clair à l'agent.
- Un token d'agent n'ouvre que ce que vous avez accordé (des projets entiers ou des clés une à une), pour une durée limitée si vous le voulez, et se révoque à tout moment.
- Chaque accès, autorisé ou refusé, est inscrit au **journal d'audit**, sans la valeur.

## Ce qu'il ne garantit pas

- Avec `darkey run`, le **programme lancé** a la valeur dans son environnement : un programme malveillant peut la lire et l'envoyer ailleurs. Le masquage de la sortie évite les fuites accidentelles, pas les fuites volontaires. Le [proxy](/docs/cli#darkey-proxy) ne donne jamais la clé, même au programme.
- Un processus qui tourne **sous le même utilisateur système** que la CLI peut lire son fichier de configuration, donc le token d'agent.
- Un attaquant **root** sur la machine où les secrets sont déchiffrés est hors périmètre.
- Darkey est en **version 0.1** : il n'a pas encore eu d'audit de sécurité externe.

Le détail est sur la page [Sécurité](/docs/security).

## Les composants

| Composant        | Rôle                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `darkey-desktop` | L'app de bureau (macOS, Windows, Linux). Elle embarque l'API pour un coffre local.        |
| `darkey-cli`     | La commande `darkey`, utilisée par les agents : `run`, `proxy`, `mcp`, `keys`, `request`. |
| `darkey-api`     | Le serveur HTTPS qui garde le coffre, à faire tourner vous-même sur un serveur si besoin. |
| `darkey-skills`  | Des skills qui apprennent aux agents IA à se servir de Darkey correctement.               |
| `darkey-core`    | La bibliothèque Rust de chiffrement partagée par les autres.                              |

Tout est open source, sous licence **MIT**, sur [GitHub](https://github.com/darkey-dev).

## Par où commencer

1. [Installation](/docs/installation) : l'app de bureau, la CLI et les skills.
2. [Démarrage rapide](/docs/quickstart) : de l'installation à un agent qui utilise une clé sans la voir, en dix minutes.
3. [Concepts](/docs/concepts) : coffre, projets, clés, agents, accès, permissions et audit.
