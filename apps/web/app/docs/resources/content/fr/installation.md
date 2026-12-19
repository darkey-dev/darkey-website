---
title: Installation
description: Installer l'application de bureau Darkey (macOS, Windows, Linux), la CLI darkey et les skills pour vos agents.
---

Darkey s'installe en trois morceaux, à des places différentes :

| Morceau            | Pour qui           | Rôle                                                                                     |
| ------------------ | ------------------ | ---------------------------------------------------------------------------------------- |
| **App de bureau**  | Vous               | Le coffre : projets, secrets, agents, demandes d'accès, journal d'audit. Embarque l'API. |
| **CLI `darkey`**   | Vos agents         | Lance les commandes avec les secrets, sans jamais les afficher.                          |
| **Skills**         | Vos agents IA      | Apprennent à Claude Code, Cursor, Codex… à se servir de la CLI correctement.             |

## 1. L'application de bureau

Téléchargez la dernière version sur la page des **[releases GitHub de darkey-desktop](https://github.com/darkey-dev/darkey-desktop/releases/latest)** :

| Système                                | Fichier à prendre                                     |
| -------------------------------------- | ----------------------------------------------------- |
| macOS, Apple Silicon (M1, M2, M3, M4…) | `Darkey_<version>_aarch64.dmg`                        |
| macOS, Intel                           | `Darkey_<version>_x64.dmg`                            |
| Windows 10 / 11                        | `Darkey_<version>_x64-setup.exe` (ou le `.msi`)       |
| Linux                                  | `.AppImage` (toutes distributions), `.deb` ou `.rpm`  |

- **macOS** : ouvrez le `.dmg` et glissez **Darkey** dans **Applications**.
- **Windows** : lancez l'installeur `.exe`.
- **Linux** : `chmod +x Darkey_*.AppImage` puis lancez-le, ou `sudo apt install ./Darkey_*_amd64.deb`.

> [!WARNING]
> Les builds de la version 0.1 ne sont **pas encore signés**. Au premier lancement, le système vous prévient :
>
> - **macOS** : clic droit sur Darkey → **Ouvrir**, puis confirmez. Ou, dans un terminal : `xattr -dr com.apple.quarantine /Applications/Darkey.app`.
> - **Windows** : SmartScreen → **Informations complémentaires** → **Exécuter quand même**.

Au premier lancement, l'app vous guide en trois étapes (serveur, coffre, phrase de secours) : c'est détaillé dans le [démarrage rapide](/docs/quickstart).

## 2. La CLI `darkey`

C'est elle que vos agents utilisent. Elle se compile avec [Rust](https://www.rust-lang.org/tools/install) (stable, `cargo` inclus) :

```bash
cargo install --git https://github.com/darkey-dev/darkey-cli
darkey --version
```

La commande installée s'appelle `darkey`. Elle se connecte à l'API de l'app (ou à votre serveur) avec `darkey login`, voir le [démarrage rapide](/docs/quickstart#4-connecter-la-cli).

## 3. Les skills pour vos agents

Les [skills Darkey](https://github.com/darkey-dev/darkey-skills) apprennent à un agent IA à utiliser `darkey run`, le proxy, le serveur MCP et les demandes d'accès, et surtout ce qu'il ne doit **jamais** faire (afficher une valeur, la recopier, contourner un refus). Pour tous vos projets et tous les agents détectés :

```bash
npx skills add darkey-dev/darkey-skills --global --all -y
```

Ou seulement pour Claude Code : `npx skills add darkey-dev/darkey-skills --agent claude-code --global`.

## Sans l'application : l'API seule

Pour garder le coffre sur un serveur (VPS, Docker), installez `darkey-api` à la place de l'app et connectez-y l'app et la CLI : voir [Auto-hébergement](/docs/self-hosting). En local, sans app :

```bash
cargo install --git https://github.com/darkey-dev/darkey-api
darkey-api
```

Elle écoute sur `127.0.0.1:7700`, **en HTTPS uniquement**, et affiche au démarrage l'**empreinte SHA-256** de son certificat auto-signé, que la CLI épingle.

## Depuis les sources

```bash
git clone https://github.com/darkey-dev/darkey-desktop.git
cd darkey-desktop
pnpm install
pnpm tauri build --bundles app   # macOS ; ou pnpm tauri dev pour développer
```

Il faut Node 22+, pnpm et Rust stable, plus, sous Linux, `libwebkit2gtk-4.1-dev` et `librsvg2-dev`.
