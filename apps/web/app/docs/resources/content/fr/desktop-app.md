---
title: L'app de bureau
description: Chaque écran de l'app Darkey - serveur, coffre, projets, secrets, agents, demandes d'accès, journal d'audit et réglages.
---

L'app de bureau est l'outil du **propriétaire** du coffre : c'est là que vous créez et gérez tout. Elle tourne sur macOS, Windows et Linux, et se télécharge sur [GitHub Releases](https://github.com/darkey-dev/darkey-desktop/releases/latest) (voir [Installation](/docs/installation)).

## Premier lancement

### « Où vit votre coffre ? »

| Choix                      | Ce qui se passe                                                                                                                                                   |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **« Sur cet ordinateur »** | L'app démarre son API intégrée. Le coffre est stocké sur cette machine et servi en HTTPS sur `127.0.0.1:7700` pour la CLI. Rien n'écoute en dehors de la machine. |
| **« Sur un serveur »**     | L'app se connecte à un `darkey-api` que vous hébergez (VPS, autre machine). L'API intégrée ne démarre pas. Voir [Serveur distant](/docs/remote-server).           |

Le choix est retenu, et se change dans « Réglages ».

### « Créer votre coffre »

S'affiche si le coffre n'existe pas encore.

- **« Votre nom »** : affiché à l'ouverture du coffre (1 à 64 caractères).
- **« Mot de passe maître »** et **« Confirmer le mot de passe »** : 12 caractères au moins. Il n'est stocké nulle part.
- **« Créer le coffre »** affiche **« Votre phrase de secours »** : 13 mots, **une seule fois**. Notez-les sur papier, cochez **« J'ai noté ma phrase de secours en lieu sûr »**, puis **« Accéder au coffre »**.

### « Déverrouiller le coffre »

S'affiche à chaque lancement, et après un verrouillage. Choisissez **« Mot de passe »** ou **« Phrase de secours »** (les 13 mots séparés par des espaces), puis **« Déverrouiller »**. Après plusieurs échecs, l'API impose une attente croissante (« Trop de tentatives »).

## Projets

La liste de vos projets, avec leur date de création et de dernière rotation.

- **« Nouveau projet »** : un nom (100 caractères au plus), puis **« Créer »**.
- **L'identifiant**, affiché en petit sous le nom : un clic le copie. C'est lui que prend `darkey run --project`.
- **« Secrets »** : ouvre la page du projet.
- **« Tourner la clé »** : nouvelle clé de chiffrement pour le projet, secrets re-chiffrés, valeurs inchangées.
- **« Supprimer »** : supprime le projet et tous ses secrets. Les agents qui l'utilisaient n'y ont plus accès.

## Secrets d'un projet

En haut, l'encadré **« Utiliser ce projet avec un agent »** donne la commande `darkey run --project <identifiant> -- <commande>` prête à copier.

- **« Ajouter un secret »** : **« Type »** « Texte » ou « Fichier », **« Nom »** (majuscules, chiffres, `_`, sans chiffre au début), puis la **« Valeur »** ou le **« Fichier »**. Si le nom existe déjà, le secret est remplacé.
- **Glisser-déposer** : déposez un fichier n'importe où sur la page pour l'ajouter comme secret fichier. Le nom est proposé à partir du nom du fichier (`AuthKey_ABC123.p8` → `AUTHKEY_ABC123`).
- Pour un secret texte : **« Révéler »** affiche la valeur 10 secondes, **« Copier »** la place dans le presse-papiers, vidé au bout de 30 secondes, **« Modifier »** la remplace.
- Pour un secret fichier : **« Exporter… »** enregistre le fichier où vous voulez, **« Copier le chemin d'usage »** copie `$NOM`, **« Remplacer »** charge une nouvelle version. Son contenu n'est jamais affiché.
- **« Supprimer »** : les agents ne pourront plus le récupérer.

## Agents

La liste des **« Tokens émis »** : nom, date de création, expiration, état (**« Actif »**, **« Expiré »**, **« Révoqué »**), projets, permissions, et accès temporaires (`projet · jusqu'au …` pour un projet entier, `projet/CLÉ · jusqu'au …` pour une clé seule).

**« Nouvel agent »** ouvre « Créer un token d'agent » :

- **« Nom de l'agent »**.
- **« Projets accessibles »** : facultatif. Les projets cochés sont ouverts en entier, en permanence. Sans projet, l'agent demandera l'accès quand il en aura besoin.
- **« Permissions »** : **« Lister les clés »** (`keys.list`), décochée par défaut. L'agent voit le nom des clés de tous les projets, jamais leur valeur, avec `darkey keys`. **« Commandes SSH »** (`ssh.exec`), décochée aussi : l'agent peut demander des commandes sur vos [serveurs](/docs/ssh).
- **« Expiration »** : « Jamais », « 1 heure », « 1 jour », « 7 jours », « 30 jours » (par défaut), « 90 jours » ou « 1 an ».

Après **« Créer »**, la fenêtre **« Token de l'agent »** affiche :

1. le token, avec **« Copier le token »** ; il ne sera plus jamais affiché ;
2. la commande **`darkey login --server … --fingerprint …`** complète, avec l'adresse du serveur actuel et l'empreinte de son certificat, à lancer dans un terminal (collez le token quand la CLI le demande) ;
3. la commande suivante : `darkey run --project <identifiant> -- <commande>`, ou `darkey me` pour un agent sans projet.

**« Révoquer »** coupe le token immédiatement. C'est définitif.

## Demandes d'accès

Quand un agent demande une clé ou un projet, l'app passe au premier plan (avec une notification système si elle n'était pas active) et affiche une grande fenêtre bloquante :

- le nom de l'agent, la clé et le projet demandés, ou **« Projet entier · toutes les clés »** en rouge avec le nombre de clés qui s'ouvriront ;
- **« Raison donnée par l'agent »**, en texte brut ;
- **« Durée de l'accès »** : 1 h, 8 h, 24 h, 7 j, 30 j ou 90 j. La durée proposée par l'agent est présélectionnée (arrondie à l'option inférieure) ;
- **« Refuser »** (sélectionné par défaut) et **« Autoriser pour … »**.

La demande expire au bout de 10 minutes sans réponse. Si plusieurs arrivent, elles s'enchaînent. Détails : [Demandes d'accès](/docs/access-requests).

## Serveurs

La liste des serveurs SSH sur lesquels vos agents peuvent demander une commande : adresse, utilisateur, secret utilisé et filtres.

- **« Ajouter un serveur »** : connexion, secret, filtres de commandes, puis vérification de l'empreinte du serveur.
- **« Tester »** : vérifie la connexion sans lancer de commande.
- **« Modifier »** et **« Supprimer »** : une demande en attente sur ce serveur ne peut alors plus être autorisée.

Quand un agent demande une commande, une fenêtre bloquante affiche le serveur, la **commande exacte**, la raison et le délai, avec **« Refuser »** (sélectionné par défaut) et **« Exécuter une fois »**. Si la commande est longue, le second bouton ne s'active qu'une fois la commande lue jusqu'au bout. Détails : [Commandes SSH](/docs/ssh).

## Journal d'audit

Chaque entrée : date, résultat (**« Autorisé »** ou **« Refusé »**), qui (**« Propriétaire »** ou **« Agent … »**), action (« Utilisation par un agent », « Demande d'accès autorisée », « Lecture de secret »…), et cible (projet, secret). **« Actualiser »** recharge, **« Charger plus »** remonte dans le temps. Aucune valeur n'y figure.

## Réglages

- **« API locale »** (coffre sur cet ordinateur) : adresse, état (**« En écoute (TLS 1.3) »** ou **« Non démarrée »**, par exemple si le port 7700 est déjà pris), empreinte SHA-256 du certificat et dossier des données.
- **« Serveur distant »** (coffre sur un serveur) : adresse et empreinte épinglée, ou « Certificat reconnu par le système ».
- **« Changer de serveur »** : verrouille le coffre et revient au choix du serveur. Rien n'est supprimé.
- **« Connecter la CLI »** : la commande `darkey login` complète pour ce serveur.
- **« Changer le mot de passe maître »** : seule la clé maître est re-chiffrée ; la phrase de secours reste valable.

**« Verrouiller »**, en bas de la barre latérale, efface la clé maître de la mémoire. En mode local, la CLI ne peut plus rien lire jusqu'au prochain déverrouillage.

## Où sont les données

En mode « Sur cet ordinateur », le coffre chiffré, le certificat et sa clé sont dans :

| Système | Dossier                                            |
| ------- | -------------------------------------------------- |
| macOS   | `~/Library/Application Support/dev.darkey.desktop` |
| Windows | `%APPDATA%\dev.darkey.desktop`                     |
| Linux   | `~/.local/share/dev.darkey.desktop`                |

Sauvegardez ce dossier : sans lui, pas de coffre. Gardez la phrase de secours **ailleurs** que la sauvegarde.

## Ce que l'app protège

- L'interface ne fait **aucune requête réseau** : elle passe par le cœur Rust de l'app, qui garde la session propriétaire. Un script injecté dans l'interface ne pourrait pas la voler.
- **« Copier »** écrit la valeur dans le presse-papiers depuis Rust, sans passer par l'interface, et le vide au bout de 30 secondes s'il n'a pas changé.
- En mode local, l'app et la CLI partagent le même coffre : verrouiller depuis l'une verrouille l'autre.
