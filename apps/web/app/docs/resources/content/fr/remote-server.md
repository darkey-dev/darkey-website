---
title: Serveur distant
description: Garder le coffre sur un VPS avec darkey-api, et y connecter l'app de bureau et les agents de plusieurs machines.
---

Par défaut, le coffre vit dans l'app, sur votre ordinateur. Un **serveur distant** sert quand plusieurs machines doivent utiliser le même coffre : votre portable et un poste fixe, une CI, un agent qui tourne sur un serveur. L'app de bureau reste l'outil pour tout gérer : elle se connecte simplement au serveur au lieu de démarrer son API intégrée.

## 1. Lancer darkey-api sur le serveur

Sur le VPS, avec Docker :

```bash
git clone https://github.com/darkey-dev/darkey-api.git
cd darkey-api
docker build -t darkey-api .
docker run -d --name darkey --restart unless-stopped \
  -p 7700:7700 \
  -v darkey-data:/data \
  darkey-api
```

L'API écoute sur le port `7700`, **en HTTPS uniquement**, et garde ses données dans le volume `/data`. Pour Postgres, un certificat Let's Encrypt et les variables d'environnement, voir [Auto-hébergement](/docs/self-hosting).

## 2. Relever l'empreinte du certificat

Sans certificat fourni, l'API génère un certificat auto-signé au premier démarrage et affiche son empreinte SHA-256 :

```bash
docker logs darkey 2>&1 | grep fingerprint
# … darkey-api listening (TLS 1.3 only) addr=0.0.0.0:7700 fingerprint=3f1c…e9
```

Notez-la : vous allez la comparer avec celle que l'app affiche. C'est ce qui garantit que vous parlez bien à **votre** serveur.

## 3. Filtrer l'accès

Ouvrez le port `7700` seulement à ce qui en a besoin : pare-feu avec liste d'adresses IP, VPN (WireGuard, Tailscale…) ou réseau privé. L'API limite les tentatives de déverrouillage, mais un coffre n'a pas à être exposé à tout Internet.

## 4. Connecter l'app

1. Au premier lancement, choisissez **« Sur un serveur »**. Si l'app utilise déjà un coffre local : **« Réglages »** → **« Changer de serveur »**.
2. **« Adresse du serveur »** : `https://vps.exemple.fr:7700` (ou l'adresse IP). Seul `https://` est accepté, sans chemin.
3. Cliquez sur **« Vérifier le serveur »**. Avant d'envoyer quoi que ce soit, l'app lit le certificat et affiche :
   - **« Coffre »** : s'il existe déjà (« vous allez le déverrouiller ») ou non (« vous allez le créer ») ;
   - **« Certificat »** : son empreinte SHA-256, ou « Reconnu par votre système » pour un certificat Let's Encrypt.
4. **Comparez l'empreinte** avec celle de l'étape 2. Si elles sont identiques, cliquez sur **« Faire confiance et se connecter »** (ou **« Se connecter »** pour un certificat reconnu).
5. Créez le coffre (nom, mot de passe maître, phrase de secours) ou déverrouillez-le.

L'empreinte est alors **épinglée** : si le certificat du serveur change, l'app refuse de se connecter (« Le certificat du serveur a changé depuis votre dernière connexion »).

## 5. Connecter les agents

Rien ne change : créez l'agent dans l'app, et la fenêtre du token donne une commande `darkey login` qui pointe déjà vers le serveur distant, avec son empreinte :

```bash
darkey login --server https://vps.exemple.fr:7700 --fingerprint 3f1c…e9
```

Lancez-la sur chaque machine où tourne l'agent (portable, CI, serveur), avec le token de cet agent. Un agent par machine est une bonne pratique : vous pouvez en révoquer un sans toucher aux autres.

En CI, sans fichier de configuration :

```bash
export DARKEY_SERVER=https://vps.exemple.fr:7700
export DARKEY_FINGERPRINT=3f1c…e9
export DARKEY_TOKEN=dk_agent_…      # depuis le gestionnaire de secrets de la CI
darkey run --project 6d0c2a4e-… -- ./deploy.sh
```

## À savoir

- **Un redémarrage verrouille le coffre.** Après une mise à jour ou un redémarrage du serveur, les agents reçoivent une erreur jusqu'à ce que vous déverrouilliez le coffre depuis l'app.
- **Les demandes d'accès s'affichent dans l'app** tant qu'elle est ouverte et le coffre déverrouillé. Sans réponse en 10 minutes, une demande expire.
- **Le certificat auto-signé est émis pour `localhost`**, mais l'épinglage remplace la vérification du nom : il fonctionne avec un nom de domaine ou une adresse IP. Sans empreinte, il faut un certificat reconnu pour ce nom (Let's Encrypt).
- **Changer de serveur** dans les réglages ne supprime rien : vous pouvez revenir à votre coffre local, ou au serveur, à tout moment.
