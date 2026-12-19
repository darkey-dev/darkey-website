---
title: Installation
description: Installer l'app de bureau Darkey (macOS, Windows, Linux), la CLI darkey et les skills pour agents IA.
---

Il vous faut deux choses : l'**app de bureau**, qui garde le coffre et vous sert à tout gérer, et la **CLI `darkey`**, que vos agents utilisent. Les **skills** sont facultatives mais recommandées si vous travaillez avec un agent IA.

## L'app de bureau

Téléchargez l'installeur de votre système sur la page des versions : **[github.com/darkey-dev/darkey-desktop/releases/latest](https://github.com/darkey-dev/darkey-desktop/releases/latest)**.

| Système                               | Fichier                                              |
| ------------------------------------- | ---------------------------------------------------- |
| macOS, Apple Silicon (M1 et suivants) | `Darkey_…_aarch64.dmg`                               |
| macOS, Intel                          | `Darkey_…_x64.dmg`                                   |
| Windows                               | `Darkey_…_x64-setup.exe` ou `Darkey_…_x64_en-US.msi` |
| Linux (Debian, Ubuntu)                | `Darkey_…_amd64.deb`                                 |
| Linux (Fedora, openSUSE)              | `Darkey-….x86_64.rpm`                                |
| Linux (toutes distributions)          | `Darkey_…_amd64.AppImage`                            |

> [!WARNING]
> Les installeurs de la version 0.1 ne sont **pas encore signés** par Apple ni par Microsoft. Votre système vous avertira au premier lancement : c'est attendu, voici comment passer outre.

### macOS

1. Ouvrez le `.dmg` et glissez **Darkey** dans **Applications**.
2. Au premier lancement, macOS refuse d'ouvrir une app non notariée. Faites un **clic droit** sur Darkey dans Applications, puis **Ouvrir**, et confirmez **Ouvrir**.
3. Si macOS affiche « Darkey est endommagé », retirez l'attribut de quarantaine dans un terminal, puis relancez l'app :

```bash
xattr -dr com.apple.quarantine /Applications/Darkey.app
```

### Windows

1. Lancez `Darkey_…_x64-setup.exe` (ou le `.msi`).
2. Si SmartScreen affiche « Windows a protégé votre ordinateur », cliquez sur **Informations complémentaires**, puis **Exécuter quand même**.

### Linux

```bash
# Debian, Ubuntu
sudo apt install ./Darkey_*_amd64.deb

# Fedora
sudo dnf install ./Darkey-*.x86_64.rpm

# AppImage, sans installation
chmod +x Darkey_*_amd64.AppImage
./Darkey_*_amd64.AppImage
```

## La CLI `darkey`

La CLI est le seul outil dont l'agent se sert. Elle tient dans un binaire.

### En une commande

Sur Linux, macOS, et Windows avec Git Bash ou WSL :

```bash
curl -fsSL https://darkey.juleslofficial.fr/cli/install | bash
```

Le [script](https://darkey.juleslofficial.fr/cli/install) (lisez-le avant de le lancer) détecte votre système et votre processeur, télécharge le binaire de la dernière [release GitHub](https://github.com/darkey-dev/darkey-cli/releases/latest), **vérifie sa somme SHA-256**, puis l'installe dans `/usr/local/bin` s'il est accessible en écriture, sinon dans `~/.local/bin`. Il vous indique la ligne à ajouter si ce dossier n'est pas dans votre `PATH`. Deux variables changent son comportement :

```bash
# Une version précise, dans un dossier choisi
curl -fsSL https://darkey.juleslofficial.fr/cli/install | DARKEY_VERSION=v0.1.0 DARKEY_INSTALL_DIR=~/bin bash
```

Relancer la commande met la CLI à jour.

### Binaire précompilé, à la main

Téléchargez l'archive de votre système sur **[github.com/darkey-dev/darkey-cli/releases/latest](https://github.com/darkey-dev/darkey-cli/releases/latest)** :

| Système             | Fichier                                     |
| ------------------- | ------------------------------------------- |
| Linux x86_64        | `darkey-…-x86_64-unknown-linux-gnu.tar.gz`  |
| Linux ARM64         | `darkey-…-aarch64-unknown-linux-gnu.tar.gz` |
| macOS Apple Silicon | `darkey-…-aarch64-apple-darwin.tar.gz`      |
| macOS Intel         | `darkey-…-x86_64-apple-darwin.tar.gz`       |
| Windows x86_64      | `darkey-…-x86_64-pc-windows-msvc.zip`       |

Chaque archive a son fichier `.sha256`. Sur Linux et macOS :

```bash
shasum -a 256 -c darkey-*.tar.gz.sha256
tar -xzf darkey-*.tar.gz
sudo install darkey-*/darkey /usr/local/bin/
# macOS uniquement, si le binaire est bloqué :
xattr -d com.apple.quarantine /usr/local/bin/darkey
```

Sur Windows, décompressez le `.zip` et placez `darkey.exe` dans un dossier de votre `PATH`.

### Depuis les sources

Avec [Rust](https://www.rust-lang.org/tools/install) stable :

```bash
cargo install --git https://github.com/darkey-dev/darkey-cli
```

### Vérifier

```bash
darkey --version
darkey --help
```

La connexion de la CLI à votre coffre se fait plus tard, avec la commande que l'app vous donne à la création d'un agent : voir le [démarrage rapide](/docs/quickstart).

## Les skills pour agents IA

Les [skills Darkey](https://github.com/darkey-dev/darkey-skills) apprennent à Claude Code, Cursor, Codex et aux autres agents compatibles à utiliser `darkey run`, le proxy, le serveur MCP et les demandes d'accès, et ce qu'ils ne doivent jamais faire. Elles s'installent avec la CLI [`skills`](https://github.com/vercel-labs/skills) (Node.js requis) :

```bash
# Toutes les skills, pour les agents détectés dans le projet
npx skills add darkey-dev/darkey-skills

# Seulement pour Claude Code
npx skills add darkey-dev/darkey-skills --agent claude-code

# Pour tous vos projets et tous vos agents, sans questions
npx skills add darkey-dev/darkey-skills --global --all -y
```

Le détail est dans [Agents IA et skills](/docs/ai-agents).

## Le serveur, si vous en voulez un

Rien à installer si le coffre reste sur votre ordinateur : l'app embarque l'API. Pour un coffre partagé sur un VPS, voir [Serveur distant](/docs/remote-server).
