---
title: Installation
description: Installer l'API Darkey et la CLI, en local ou sur un serveur.
---

> [!WARNING]
> Darkey est en version 0.1, en cours de développement. Il n'y a pas encore de binaires publiés : l'installation se fait depuis les sources. Les canaux de distribution prévus sont listés en bas de page.

## Prérequis

- [Rust](https://www.rust-lang.org/tools/install) stable (édition 2024) et `cargo`.
- `git`.
- Optionnel : [Docker](https://docs.docker.com/get-docker/) pour faire tourner l'API dans un conteneur.

## L'API (`darkey-api`)

L'API est le cœur du système : c'est elle qui garde le coffre chiffré et répond à la CLI.

```bash
git clone https://github.com/darkey-dev/darkey-api.git
cd darkey-api
cargo run --release
```

Par défaut, elle écoute sur `127.0.0.1:7700`, **en HTTPS uniquement**, et range ses données dans `./darkey-data`. Au premier démarrage, sans certificat fourni, elle génère un certificat auto-signé pour `localhost` et affiche son **empreinte SHA-256** : notez-la, la CLI s'en sert pour épingler le certificat.

| Variable                             | Défaut           | Rôle                                                         |
| ------------------------------------ | ---------------- | ------------------------------------------------------------ |
| `DARKEY_ADDR`                        | `127.0.0.1:7700` | Adresse d'écoute                                             |
| `DARKEY_DATA_DIR`                    | `./darkey-data`  | Base SQLite et certificat généré                             |
| `DARKEY_TLS_CERT` / `DARKEY_TLS_KEY` | (vide)           | Certificat PEM. Sans eux, un certificat auto-signé est créé. |

Pour un serveur ou un conteneur, voir [Auto-hébergement](/docs/self-hosting).

## La CLI (`darkey-cli`)

```bash
cargo install --git https://github.com/darkey-dev/darkey-cli.git
darkey --help
```

La commande installée s'appelle `darkey`.

## L'application de bureau

L'application `darkey-desktop` (Tauri 2) embarquera l'API en mode local et permettra de gérer projets, secrets, agents et journal d'audit sans ligne de commande. Pour la lancer depuis les sources :

```bash
git clone https://github.com/darkey-dev/darkey-desktop.git
cd darkey-desktop
pnpm install
pnpm tauri dev
```

## Distribution prévue

- Binaires sur GitHub Releases (macOS, Linux, Windows).
- Homebrew.
- `cargo install darkey-cli` depuis crates.io.
- Image Docker pour `darkey-api`.
- Installeurs Tauri pour l'application de bureau.
