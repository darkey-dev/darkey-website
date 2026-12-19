#!/bin/sh
# Darkey CLI installer: curl -fsSL https://darkey.juleslofficial.fr/cli/install | bash
#
# Downloads the darkey binary for this system from the GitHub releases of darkey-dev/darkey-cli,
# checks its SHA-256, and installs it.
#
#   DARKEY_VERSION=v0.1.0      install this release instead of the latest
#   DARKEY_INSTALL_DIR=<dir>   install there instead of /usr/local/bin or ~/.local/bin
#
# Linux (x86_64, ARM64), macOS (Apple Silicon, Intel), Windows through Git Bash, MSYS2 or Cygwin
# (WSL counts as Linux).

set -eu
# pipefail is not POSIX; bash (the documented `| bash`) has it.
(set -o pipefail) 2> /dev/null && set -o pipefail

REPO="darkey-dev/darkey-cli"

say() { printf '%s\n' "$*"; }
fail() { printf 'darkey: %s\n' "$*" >&2; exit 1; }
need() { command -v "$1" > /dev/null 2>&1 || fail "$1 est requis pour l'installation."; }

# Everything runs from main, called on the last line: a download cut halfway runs nothing.
main() {
  need curl
  need uname
  need mktemp

  os="$(uname -s)"
  arch="$(uname -m)"
  ext="tar.gz"
  exe="darkey"
  case "$os" in
    Linux) os_part="unknown-linux-gnu" ;;
    Darwin) os_part="apple-darwin" ;;
    MINGW* | MSYS* | CYGWIN*) os_part="pc-windows-msvc"; ext="zip"; exe="darkey.exe" ;;
    *) fail "système non pris en charge : $os. Binaires disponibles sur https://github.com/$REPO/releases" ;;
  esac
  case "$arch" in
    x86_64 | amd64) arch_part="x86_64" ;;
    arm64 | aarch64) arch_part="aarch64" ;;
    *) fail "architecture non prise en charge : $arch" ;;
  esac
  if [ "$os_part" = "pc-windows-msvc" ]; then
    # Only an x86_64 Windows build is published; Windows on ARM runs it through emulation.
    arch_part="x86_64"
  fi
  target="$arch_part-$os_part"

  if [ "$os_part" = "unknown-linux-gnu" ] && ldd --version 2>&1 | grep -qi musl; then
    fail "les binaires Linux visent glibc : sur Alpine/musl, installez depuis les sources (cargo install --git https://github.com/$REPO)."
  fi

  version="${DARKEY_VERSION:-}"
  if [ -z "$version" ]; then
    # The /releases/latest page redirects to /releases/tag/<tag>: no API call, no rate limit.
    latest="$(curl -fsSLI -o /dev/null -w '%{url_effective}' "https://github.com/$REPO/releases/latest")" ||
      fail "impossible de joindre GitHub."
    version="${latest##*/}"
    case "$version" in
      v*) ;;
      *) fail "aucune release publiée pour l'instant sur https://github.com/$REPO/releases" ;;
    esac
  fi

  name="darkey-$version-$target"
  base="https://github.com/$REPO/releases/download/$version"

  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT INT TERM

  say "Darkey CLI $version pour $target"
  curl -fsSL --proto '=https' --tlsv1.2 -o "$tmp/$name.$ext" "$base/$name.$ext" ||
    fail "téléchargement impossible : $base/$name.$ext"
  curl -fsSL --proto '=https' --tlsv1.2 -o "$tmp/$name.$ext.sha256" "$base/$name.$ext.sha256" ||
    fail "somme de contrôle introuvable : $base/$name.$ext.sha256"

  expected="$(cut -d ' ' -f 1 < "$tmp/$name.$ext.sha256")"
  if command -v sha256sum > /dev/null 2>&1; then
    actual="$(sha256sum "$tmp/$name.$ext" | cut -d ' ' -f 1)"
  elif command -v shasum > /dev/null 2>&1; then
    actual="$(shasum -a 256 "$tmp/$name.$ext" | cut -d ' ' -f 1)"
  else
    fail "sha256sum ou shasum est requis pour vérifier le téléchargement."
  fi
  [ -n "$expected" ] && [ "$expected" = "$actual" ] ||
    fail "somme SHA-256 incorrecte : fichier corrompu ou modifié, installation annulée."
  say "  SHA-256 vérifiée"

  if [ "$ext" = "zip" ]; then
    need unzip
    unzip -q "$tmp/$name.$ext" -d "$tmp"
  else
    need tar
    tar -xzf "$tmp/$name.$ext" -C "$tmp"
  fi
  [ -f "$tmp/$name/$exe" ] || fail "archive inattendue : $exe introuvable."

  dir="${DARKEY_INSTALL_DIR:-}"
  if [ -z "$dir" ]; then
    if [ "$os_part" != "pc-windows-msvc" ] && [ -d /usr/local/bin ] && [ -w /usr/local/bin ]; then
      dir="/usr/local/bin"
    else
      dir="$HOME/.local/bin"
    fi
  fi
  mkdir -p "$dir" || fail "impossible de créer $dir"
  cp "$tmp/$name/$exe" "$dir/$exe.tmp"
  chmod 755 "$dir/$exe.tmp"
  mv -f "$dir/$exe.tmp" "$dir/$exe"
  say "  Installé : $dir/$exe"

  case ":$PATH:" in
    *":$dir:"*) ;;
    *)
      say ""
      say "$dir n'est pas dans votre PATH. Ajoutez cette ligne à ~/.zshrc ou ~/.bashrc :"
      say "  export PATH=\"$dir:\$PATH\""
      ;;
  esac

  say ""
  say "Étape suivante : créez un agent dans l'app Darkey, puis lancez la commande darkey login qu'elle affiche."
  say "Documentation : https://darkey.juleslofficial.fr/docs/quickstart"
}

main "$@"
