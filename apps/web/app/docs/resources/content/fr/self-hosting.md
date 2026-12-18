---
title: Auto-hébergement
description: Faire tourner darkey-api sur votre propre serveur, avec Docker.
---

Darkey fonctionne de deux façons :

- **En local** : l'API tourne sur votre machine (embarquée dans l'application de bureau, ou lancée à la main) et n'écoute que sur `127.0.0.1`.
- **Sur un serveur** (VPS, machine du bureau, cluster) : plusieurs postes et agents partagent le même coffre.

Cette page couvre le second cas.

## Avec Docker

Le dépôt `darkey-api` contient un `Dockerfile` multi-étapes : compilation Rust, puis image Debian minimale qui tourne avec un utilisateur sans privilèges.

```bash
git clone https://github.com/darkey-dev/darkey-api.git
cd darkey-api
docker build -t darkey-api .
docker run -d --name darkey \
  -p 7700:7700 \
  -v darkey-data:/data \
  darkey-api
```

Dans l'image, l'API écoute sur `0.0.0.0:7700` et range ses données dans le volume `/data`.

Au démarrage, récupérez l'empreinte du certificat dans les journaux pour l'épingler côté CLI :

```bash
docker logs darkey | grep fingerprint
```

## Avec Docker Compose

```yaml
services:
  darkey:
    build: ./darkey-api
    restart: unless-stopped
    ports:
      - '7700:7700'
    volumes:
      - darkey-data:/data
      - ./certs:/certs:ro
    environment:
      DARKEY_TLS_CERT: /certs/fullchain.pem
      DARKEY_TLS_KEY: /certs/privkey.pem

volumes:
  darkey-data:
```

## Certificat TLS

L'API ne parle **que** HTTPS (TLS 1.3). Deux options :

- **Certificat épinglé** (le plus simple) : laissez l'API générer son certificat auto-signé et donnez son empreinte à `darkey login --fingerprint`. Notez qu'il est émis pour `localhost` : pour un accès par nom de domaine, fournissez votre propre certificat.
- **Certificat d'une autorité** (Let's Encrypt…) : passez-le avec `DARKEY_TLS_CERT` et `DARKEY_TLS_KEY`.

> [!WARNING]
> Si vous placez un reverse proxy devant l'API, il doit lui aussi être en TLS 1.3 et, idéalement, proposer X25519MLKEM768. Sinon, vous perdez la protection post-quantique sur le segment exposé.

## Variables d'environnement

| Variable                             | Défaut (image Docker) | Rôle                                |
| ------------------------------------ | --------------------- | ----------------------------------- |
| `DARKEY_ADDR`                        | `0.0.0.0:7700`        | Adresse d'écoute                    |
| `DARKEY_DATA_DIR`                    | `/data`               | Base SQLite et certificat généré    |
| `DARKEY_TLS_CERT` / `DARKEY_TLS_KEY` | (vide)                | Certificat PEM. Les deux, ou aucun. |

## Bonnes pratiques

- **Sauvegardez le volume `/data`** : il ne contient que des données chiffrées, mais sans lui, pas de coffre. Gardez la phrase de secours **ailleurs** que la sauvegarde.
- **Filtrez l'accès** (pare-feu, VPN, liste d'IP) : la limitation des tentatives de déverrouillage n'existe pas encore.
- **Redémarrer verrouille le coffre** : après une mise à jour, il faut le déverrouiller (`POST /v1/vault/unlock`).
- **Mettez à jour** régulièrement l'image.

## À venir

- Postgres pour les déploiements serveur (SQLite seulement pour l'instant).
- Image Docker publiée, pour ne plus avoir à compiler.
- Synchronisation chiffrée de bout en bout entre un coffre local et un serveur.
