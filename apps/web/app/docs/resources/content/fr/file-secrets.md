---
title: Secrets fichiers
description: Ranger une clé .p8 d'App Store Connect ou d'APNs, un certificat .p12 ou une clé PEM, et la donner à une commande sous forme de chemin.
---

Certaines clés ne sont pas des chaînes mais des **fichiers** : clé `.p8` d'App Store Connect ou d'APNs, certificat `.p12`, clé privée `.pem` ou `.key`, JSON de compte de service Google… Darkey les range comme des secrets de type **Fichier**, chiffrés comme les autres.

## Limites

- **1 Mio** au plus par fichier.
- Le nom de fichier d'origine est conservé (`AuthKey_ABC123.p8`) : 1 à 255 caractères, sans `/` ni `\`.
- Le contenu n'est **jamais affiché** dans l'app ; vous pouvez seulement l'exporter.

## Ajouter un fichier dans l'app

1. Ouvrez le projet (**« Projets »** → **« Secrets »**).
2. Glissez le fichier sur la page, ou cliquez sur **« Ajouter un secret »**, choisissez **« Type »** → **« Fichier »**, puis **« Choisir un fichier… »**.
3. Vérifiez le **« Nom »** proposé (dérivé du nom du fichier) et changez-le si besoin : c'est le nom de la variable d'environnement que recevra la commande, par exemple `ASC_API_KEY`.
4. Cliquez sur **« Enregistrer »**.

Sur la ligne du secret, l'app rappelle l'usage : `darkey run → ASC_API_KEY=/chemin/vers/AuthKey_ABC123.p8`. **« Exporter… »** enregistre une copie du fichier où vous voulez, **« Remplacer »** charge une nouvelle version.

## Ce que reçoit la commande

Avec `darkey run`, un secret fichier devient un **chemin** :

1. La CLI écrit le fichier dans un **dossier temporaire privé** (droits `0700`, dans `$XDG_RUNTIME_DIR` s'il existe, sinon le dossier temporaire du système), sous son nom d'origine, avec les droits `0600`.
2. La variable d'environnement du même nom que le secret contient le **chemin absolu** du fichier : `ASC_API_KEY=/run/user/1000/darkey-run-XXXX/AuthKey_ABC123.p8`.
3. Quand la commande se termine (normalement, par un signal ou par `Ctrl-C`), le fichier est **écrasé par des zéros puis supprimé**.

Si deux secrets ont le même nom de fichier, chacun est placé dans un sous-dossier à son nom (`…/APNS_KEY/AuthKey.p8`). `--only` s'applique aussi aux fichiers.

> [!NOTE]
> Seul `darkey run` (et l'outil MCP `run_with_secrets`) donne les fichiers. Le proxy n'injecte que des secrets texte dans des en-têtes HTTP.

## Exemples

### App Store Connect : notariser ou publier

Rangez dans un projet `ios` la clé `.p8` sous le nom `ASC_API_KEY`, et en secrets texte `ASC_KEY_ID` et `ASC_ISSUER_ID`.

```bash
darkey run --project <id-ios> -- sh -c \
  'xcrun notarytool submit App.zip --key "$ASC_API_KEY" --key-id "$ASC_KEY_ID" --issuer "$ASC_ISSUER_ID" --wait'
```

### APNs : envoyer une notification push

```bash
darkey run --project <id-ios> --only APNS_KEY --only APNS_KEY_ID --only APPLE_TEAM_ID -- node send-push.js
```

`send-push.js` lit `process.env.APNS_KEY` comme un chemin : `fs.readFileSync(process.env.APNS_KEY)`.

### Certificat `.p12` ou clé PEM

```bash
darkey run --project <id> -- sh -c 'curl --cert-type P12 --cert "$CLIENT_CERT:$CLIENT_CERT_PASSWORD" https://api.exemple.fr/'
darkey run --project <id> -- sh -c 'ssh -i "$DEPLOY_KEY" deploy@serveur.exemple.fr'
```

### Compte de service Google

```bash
darkey run --project <id> -- sh -c 'GOOGLE_APPLICATION_CREDENTIALS="$GCP_SA_JSON" gcloud storage ls'
```

## Masquage

Si le contenu du fichier est du texte UTF-8 (PEM, JSON…), la CLI masque dans la sortie de la commande le contenu entier, chaque ligne d'au moins 16 caractères (sauf les lignes publiques `-----BEGIN … -----` et `-----END … -----`) et leurs encodages. Pour tout fichier, texte ou binaire, son encodage base64 est masqué. Toute occurrence est remplacée par `[darkey:NOM]`.

> [!WARNING]
> Pendant la commande, le fichier est **sur le disque** : la commande, et tout processus qui tourne sous le même utilisateur, peut le lire ou le copier. Ne lancez avec `darkey run` que des commandes en lesquelles vous avez confiance, et ne demandez jamais à un agent d'afficher le fichier (`cat "$ASC_API_KEY"`).

## Depuis la CLI propriétaire

Pour un script d'installation, la CLI sait aussi ajouter un fichier (session propriétaire requise, voir [CLI](/docs/cli#commandes-proprietaire)) :

```bash
darkey secrets set --project <id> ASC_API_KEY --file ./AuthKey_ABC123.p8
darkey secrets set --project <id> APNS_KEY --file ./key.p8 --filename AuthKey.p8
```
