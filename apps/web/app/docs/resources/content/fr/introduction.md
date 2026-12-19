---
title: Introduction
description: Darkey stocke les secrets de vos agents IA pour qu'ils puissent s'en servir sans jamais les voir.
---

Un agent IA a besoin de clés d'API pour travailler : OpenAI, Anthropic, GitHub, Stripe… Le réflexe habituel consiste à les placer dans les variables d'environnement de son shell. Le problème : il suffit que l'agent lance `env` ou `echo $OPENAI_API_KEY` (par curiosité, par erreur, ou parce qu'une injection de prompt le lui demande) pour que la clé apparaisse en clair dans la conversation, les journaux ou un serveur tiers.

**Darkey** est un coffre à secrets pensé pour ce cas précis : l'agent **utilise** les secrets, il ne les **voit** pas.

## Ce que fait Darkey

- **Stocke** vos secrets chiffrés au repos (XChaCha20-Poly1305, une clé par projet, clé maître protégée par Argon2id).
- **Range** les secrets par **projets**, et donne à chaque **agent** un token limité à certains projets, avec expiration et révocation.
- **Injecte** les secrets là où ils servent, sans les exposer à l'agent, grâce à trois modes d'accès : [`darkey run`](/docs/cli#darkey-run), le [proxy d'injection](/docs/cli#darkey-proxy) et le [serveur MCP](/docs/cli#darkey-mcp).
- **Journalise** chaque accès (qui, quel secret, quand, autorisé ou refusé), sans jamais la valeur.

## Les composants

| Composant        | Rôle                                                                   |
| ---------------- | ---------------------------------------------------------------------- |
| `darkey-core`    | Bibliothèque Rust : chiffrement, modèle de données, phrase de secours. |
| `darkey-api`     | Serveur HTTPS (axum + rustls), en local ou sur un VPS / Docker.        |
| `darkey-cli`     | La commande `darkey` : `run`, proxy local, serveur MCP, demandes d'accès. |
| `darkey-desktop` | Application de bureau (Tauri 2) : gère tout, et embarque l'API en local. |
| `darkey-website` | Ce site : vitrine et documentation.                                    |

Tous les dépôts sont publics sur [GitHub](https://github.com/darkey-dev), sous licence **MIT**.

## Par où commencer ?

1. [Installation](/docs/installation) : l'[app de bureau](https://github.com/darkey-dev/darkey-desktop/releases/latest) (macOS, Windows, Linux), la CLI `darkey` et les skills pour vos agents.
2. [Démarrage rapide](/docs/quickstart) : créer le coffre, ranger une clé, connecter un agent et répondre à ses demandes d'accès.
3. [Concepts](/docs/concepts) : comprendre coffre, projets, secrets, agents et audit.
4. [Sécurité](/docs/security) : le modèle de menaces, et ce que Darkey ne protège **pas**.
