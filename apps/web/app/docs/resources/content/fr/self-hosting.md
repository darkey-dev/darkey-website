---
title: Auto-hébergement
description: Faire tourner darkey-api sur votre serveur - Docker, Postgres, certificat TLS, variables d'environnement, sauvegardes et mises à jour.
---

Cette page détaille l'exploitation d'un serveur `darkey-api`. Pour le parcours complet (installer, puis connecter l'app et les agents), commencez par [Serveur distant](/docs/remote-server).

## Avec Docker

Le dépôt `darkey-api` contient un `Dockerfile` multi-étapes : compilation Rust, puis image Debian minimale qui tourne avec un utilisateur sans privilèges (`uid 10001`).

```bash
git clone https://github.com/darkey-dev/darkey-api.git
cd darkey-api
docker build -t darkey-api .
docker run -d --name darkey --restart unless-stopped \
  -p 7700:7700 \
  -v darkey-data:/data \
  darkey-api
```

Dans l'image, l'API écoute sur `0.0.0.0:7700` et range ses données (base SQLite, certificat généré) dans le volume `/data`.

## Avec Docker Compose et Postgres

Pour un déploiement serveur, Postgres est recommandé. Les migrations sont appliquées au démarrage.

```yaml
services:
  darkey:
    build: ./darkey-api
    restart: unless-stopped
    ports:
      - '7700:7700'
    environment:
      DARKEY_DATABASE_URL: postgres://darkey:${POSTGRES_PASSWORD}@db:5432/darkey
    volumes:
      - darkey-data:/data
    depends_on:
      - db

  db:
    image: postgres:16
    restart: unless-stopped
    environment:
      POSTGRES_USER: darkey
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: darkey
    volumes:
      - darkey-db:/var/lib/postgresql/data

volumes:
  darkey-data:
  darkey-db:
```

Le volume `/data` reste utile : il garde le certificat auto-signé, donc son empreinte. Pour une base Postgres distante, ajoutez `?sslmode=require` à l'URL.

## Sans Docker

Des binaires `darkey-api` pour Linux, macOS et Windows sont publiés sur [GitHub Releases](https://github.com/darkey-dev/darkey-api/releases/latest). Ou, depuis les sources :

```bash
cargo run --release
```

Par défaut, l'API écoute alors sur `127.0.0.1:7700` et range ses données dans `./darkey-data`.

## Variables d'environnement

| Variable                             | Défaut                                      | Rôle                                                                                                                |
| ------------------------------------ | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `DARKEY_ADDR`                        | `127.0.0.1:7700` (`0.0.0.0:7700` en Docker) | Adresse d'écoute.                                                                                                   |
| `DARKEY_DATA_DIR`                    | `./darkey-data` (`/data` en Docker)         | Base SQLite et certificat généré.                                                                                   |
| `DARKEY_DATABASE_URL`                | (vide)                                      | `postgres://utilisateur:motdepasse@hôte/base`, ou `sqlite:chemin`. Sans elle, SQLite dans `DARKEY_DATA_DIR`.        |
| `DARKEY_TLS_CERT` / `DARKEY_TLS_KEY` | (vides)                                     | Certificat et clé PEM. Les deux, ou aucun. Sans eux, un certificat auto-signé est généré et son empreinte affichée. |

## Certificat TLS

L'API ne parle **que** HTTPS, en **TLS 1.3**, avec échange de clés hybride post-quantique **X25519MLKEM768** en priorité. Deux options :

- **Certificat auto-signé épinglé** (le plus simple) : laissez l'API le générer. L'app et la CLI épinglent son empreinte SHA-256, affichée dans les journaux (`docker logs darkey 2>&1 | grep fingerprint`). Il fonctionne avec un nom de domaine comme avec une adresse IP.
- **Certificat d'une autorité** (Let's Encrypt…) : passez-le avec `DARKEY_TLS_CERT` et `DARKEY_TLS_KEY`. L'app affiche alors « Reconnu par votre système », et `darkey login` s'utilise sans `--fingerprint`.

```yaml
volumes:
  - darkey-data:/data
  - /etc/letsencrypt/live/vault.exemple.fr:/certs:ro
environment:
  DARKEY_TLS_CERT: /certs/fullchain.pem
  DARKEY_TLS_KEY: /certs/privkey.pem
```

Après un renouvellement, redémarrez le conteneur pour charger le nouveau certificat (puis déverrouillez le coffre).

> [!WARNING]
> Un reverse proxy devant l'API doit être en TLS 1.3 et, idéalement, proposer X25519MLKEM768, sinon le segment exposé perd la protection post-quantique. De plus, l'API ne lit pas `X-Forwarded-For` : derrière un reverse proxy, tous les clients partagent le même compteur de tentatives de déverrouillage. Préférez un passage TCP direct (TLS de bout en bout).

## Protection contre la force brute

Sur `/v1/vault/unlock` et `/v1/vault/init`, au-delà de 5 échecs par client (une adresse IPv4, ou un /64 en IPv6), chaque nouvel échec double l'attente, jusqu'à 15 minutes ; au-delà de 20 échecs tous clients confondus, jusqu'à 1 minute. Le serveur répond alors `429` avec `Retry-After`. Les compteurs sont en mémoire, remis à zéro par un succès ou après 1 heure sans tentative.

## Exploitation

- **Sauvegardez** la base (le volume `/data` en SQLite, ou Postgres) : elle ne contient que des données chiffrées, mais sans elle, pas de coffre. Gardez la phrase de secours **ailleurs** que les sauvegardes.
- **Gardez le volume `/data`** entre deux versions : s'il est perdu, un nouveau certificat est généré, son empreinte change, et il faut reconnecter l'app (« Changer de serveur ») et refaire `darkey login` partout.
- **Un redémarrage verrouille le coffre** : après chaque mise à jour, déverrouillez-le depuis l'app.
- **Mettez à jour** : `git pull`, `docker build -t darkey-api .`, puis recréez le conteneur.
- **Santé** : `GET /v1/health` répond `ok`, sans authentification.

```bash
curl --fail -sk https://127.0.0.1:7700/v1/health
```
