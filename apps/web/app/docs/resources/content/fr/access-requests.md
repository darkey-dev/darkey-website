---
title: Demandes d'accès
description: Un agent demande une clé, ou un projet entier ; vous répondez Oui ou Non dans l'app et choisissez la durée.
---

Plutôt que d'ouvrir d'avance tous vos projets à un agent, vous pouvez le laisser **demander** ce dont il a besoin, quand il en a besoin. Vous gardez la main : chaque demande s'affiche dans l'app, et un « oui » n'ouvre **que ce qui est demandé**, pour **la durée que vous choisissez**.

## Le principe

1. L'agent trouve le nom exact de la clé avec `darkey keys`.
2. Il envoie une demande avec `darkey request` : une clé (`--secret`) ou, exceptionnellement, le projet entier, avec une raison.
3. L'app vous montre la demande dans une grande fenêtre. Vous choisissez la durée et cliquez sur **« Refuser »** ou **« Autoriser »**.
4. Si vous autorisez, l'agent utilise la clé avec `darkey run`, sans la voir, jusqu'à la fin de l'accès.

Pour que l'agent puisse le faire, créez-le avec la permission **« Lister les clés »** ; les projets accessibles sont facultatifs (voir [L'app de bureau](/docs/desktop-app#agents)).

## Côté agent

### 1. Trouver la clé : `darkey keys`

```bash
darkey keys
```

```text
GLOBAL  (0193…)  no access
  • APPLE_KEY             file
  • CLOUDFLARE_API_TOKEN
  • DOKPLOY_API_KEY
billing  (91aa…)  some keys
  • STRIPE_SECRET_KEY           ✓ until 1766150000 (in 42m)
  • STRIPE_WEBHOOK_SECRET
ios  (6d0c…)  full access · permanent
  • ASC_API_KEY           file  ✓
```

- Pour chaque projet : son nom, son identifiant, et ce que l'agent peut déjà en utiliser : `no access`, `some keys` (des clés accordées une à une) ou `full access` (`permanent` ou `until …`).
- Pour chaque clé : `file` pour un secret fichier, `✓` si l'agent peut déjà l'utiliser.
- **Jamais de valeur**, ni de nom de fichier, ni de taille.
- `darkey keys --project billing` n'affiche qu'un projet (nom ou identifiant).

Sans la permission « Lister les clés », la commande est refusée : il faut alors donner à l'agent le nom exact de la clé.

### 2. Demander : `darkey request`

```bash
darkey request --project billing --secret STRIPE_SECRET_KEY \
  --reason "Synchroniser les prix Stripe demandés par l'utilisateur." \
  --ttl 30m --wait
```

```text
approved	until 1766150000 (in 1h)
Use it with: darkey run --project 91aa… --only STRIPE_SECRET_KEY -- <command>
```

| Option                | Rôle                                                                                                                                                                         |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--project <nom\|id>` | Le projet, par son nom ou son identifiant. Par défaut : celui de la configuration.                                                                                           |
| `--secret <NOM>`      | Le nom exact de la clé. **Une demande par clé.** Sans `--secret`, la demande porte sur le projet entier.                                                                     |
| `--reason "…"`        | Pourquoi : quelle tâche, quel usage. 1 à 500 caractères, affichés tels quels dans l'app et conservés dans le journal. Obligatoire.                                           |
| `--ttl <durée>`       | La durée **proposée** : `30m`, `1h`, `2h30m`, `1d`, `2w`, `90d` ou un nombre de secondes, de 1 minute à 90 jours. Par défaut `1h`. C'est vous qui choisissez la vraie durée. |
| `--wait`              | Attendre la réponse (vérifiée toutes les 2 secondes, 10 minutes au plus).                                                                                                    |
| `--id <id>`           | Afficher l'état d'une demande existante (avec `--wait` : l'attendre) au lieu d'en créer une.                                                                                 |

Sans `--wait`, la commande affiche `<id>	pending` et rend la main ; `darkey request --id <id> --wait` attend ensuite la réponse.

### Codes de sortie de `darkey request --wait`

| Code | Signification                                                                                            |
| ---- | -------------------------------------------------------------------------------------------------------- |
| `0`  | Autorisé. Affiche `approved	until …` (la vraie fin de l'accès), puis la commande `darkey run` à utiliser. |
| `3`  | Refusé. Le refus est définitif : l'agent ne doit pas redemander la même chose.                           |
| `4`  | Expiré : pas de réponse en 10 minutes.                                                                   |
| `1`  | Erreur (voir ci-dessous).                                                                                |

### Erreurs

| Réponse | Cause                                                                                                 |
| ------- | ----------------------------------------------------------------------------------------------------- |
| 404     | Projet ou clé inconnus. Vérifiez les noms avec `darkey keys`.                                         |
| 409     | L'agent peut déjà utiliser cette clé (ou tout le projet), ou la même demande attend déjà une réponse. |
| 429     | L'agent a déjà 3 demandes en attente.                                                                 |
| 401     | Le token d'agent est révoqué ou expiré.                                                               |

### 3. Utiliser la clé

```bash
darkey run --project 91aa… --only STRIPE_SECRET_KEY -- node sync-prices.js
```

`darkey run` prend l'**identifiant** du projet, rappelé après l'autorisation. Avec seulement certaines clés d'un projet, `darkey run --project` n'injecte que celles-là. `darkey me` liste ce que l'agent peut utiliser en ce moment, avec la fin de chaque accès.

## Demander un projet entier

Quand une tâche a vraiment besoin de beaucoup des clés d'un projet (déployer une application qui lit toute sa configuration, par exemple), l'agent peut omettre `--secret` :

```bash
darkey request --project ios \
  --reason "Publier la build iOS demandée : fastlane lit toutes les clés du projet." \
  --ttl 8h --wait
```

Dans l'app, la fenêtre est alors **bordée de rouge** et indique combien de clés s'ouvrent, y compris celles ajoutées pendant l'accès. Si une seule clé suffit, refusez.

## Côté propriétaire : la fenêtre de l'app

Tant que le coffre est déverrouillé, l'app vérifie les demandes toutes les 3 secondes. À chaque nouvelle demande, elle passe au premier plan (avec une notification système si elle n'était pas active) et affiche :

- **« « agent » demande l'accès à la clé NOM »**, avec le projet et **« Cette clé seulement »** ; ou **« … demande l'accès au projet entier PROJET »**, avec **« Projet entier · toutes les clés »** ;
- **« Raison donnée par l'agent »** : écrite par l'agent, affichée en texte brut. Lisez-la ;
- **« L'agent propose : … »** et le temps restant avant expiration ;
- **« Durée de l'accès »** : **1 h**, **8 h**, **24 h**, **7 j**, **30 j** ou **90 j**. L'option présélectionnée est la plus longue qui ne dépasse pas la proposition de l'agent (1 h au minimum). Les flèches du clavier changent de durée ;
- **« Refuser »**, le bouton sélectionné par défaut, et **« Autoriser pour … »**.

> [!WARNING]
> N'autorisez que si vous attendiez cette demande. Une injection de prompt peut pousser un agent à demander une clé dont sa tâche n'a pas besoin.

La touche Échap ne ferme pas la fenêtre : il faut répondre. Si plusieurs demandes arrivent, elles s'enchaînent (« 1 sur 3 »). Une demande sans réponse expire au bout de **10 minutes**.

Après un « oui », l'accès apparaît sous l'agent dans **« Agents »** (`billing/STRIPE_SECRET_KEY · jusqu'au …`). Pour le couper avant la fin, révoquez l'agent. Supprimer la clé ou le projet supprime aussi l'accès.

## Dans le journal d'audit

Chaque étape est journalisée : **« Demande d'accès »**, **« Demande d'accès autorisée »** (avec la durée accordée) ou **« Demande d'accès refusée »**, puis chaque **« Utilisation par un agent »**. Une tentative d'utiliser une autre clé du projet apparaît comme **« Refusé »**.

## Avec le serveur MCP

Les mêmes étapes existent en outils MCP : `list_keys` (comme `darkey keys`), `request_access` (`project`, `secret?`, `reason`, `ttl_secs?`), `access_status` (`id`) et `whoami` (comme `darkey me`). Voir [Agents IA et skills](/docs/ai-agents).
