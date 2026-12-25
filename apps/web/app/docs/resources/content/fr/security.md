---
title: Sécurité
description: Le modèle de menaces de Darkey, ses choix cryptographiques, et ses limites assumées.
---

Ce que Darkey protège : **la valeur en clair des secrets**. Cette page dit contre qui, comment, et surtout **ce que Darkey ne protège pas**.

## Modèle de menaces

### Adversaires considérés

1. **L'agent lui-même** : injection de prompt, agent trop curieux ou malveillant. Il ne doit pas pouvoir lire, afficher, exfiltrer ou journaliser un secret.
2. **Le réseau** : interception entre l'app ou la CLI et l'API, y compris la stratégie « stocker maintenant, déchiffrer plus tard » avec un futur ordinateur quantique.
3. **Le stockage** : vol de la base de données, d'une sauvegarde ou du disque du serveur.
4. **Un token d'agent volé** : son impact doit rester limité à ce qui lui a été accordé, et dans le temps.

### Hors périmètre

- Un attaquant qui a les droits **root** sur la machine où les secrets sont déchiffrés.
- Un **programme malveillant lancé avec `darkey run`** : il reçoit les secrets dans son environnement.
- Un processus qui tourne **sous le même utilisateur système** que la CLI : il peut lire le token d'agent.

Dans ces cas, Darkey ne peut pas garantir le secret.

## Au repos : chiffrement par enveloppe

```text
Mot de passe maître ──Argon2id──▶ KEK
                                    │ chiffre
                                    ▼
                       Clé maître du coffre (256 bits aléatoires)
                                    │ chiffre
                                    ▼
                       Clé de projet (DEK, une par projet)
                                    │ chiffre
                                    ▼
                          Valeurs des secrets
```

- **XChaCha20-Poly1305** (chiffrement authentifié), avec un nonce de 192 bits tiré au hasard à chaque chiffrement.
- **Données associées** : chaque chiffré est lié à son contexte (coffre, projet, nom du secret, version). Un chiffré déplacé d'un projet à un autre ne se déchiffre pas.
- **Argon2id** pour dériver la clé du mot de passe, avec les paramètres recommandés par l'OWASP (`m = 64 MiB, t = 3, p = 1`), stockés avec le sel pour pouvoir les durcir plus tard.
- **Rotation** : changer le mot de passe ne re-chiffre que la clé maître ; « Tourner la clé » d'un projet ne re-chiffre que ce projet, fichiers compris.
- **Secrets fichiers** : le contenu est encodé en base64, puis chiffré comme un secret texte.
- **Hygiène mémoire** : clés et valeurs en clair vivent dans des types effacés à la libération (`zeroize`, `secrecy`) et ne sont jamais écrites dans les journaux.

## Phrase de secours de 13 mots

Si le mot de passe est perdu, la phrase de secours permet de rouvrir le coffre.

- **Mots 1 à 12** : une phrase **BIP39** standard (liste anglaise), soit 128 bits d'entropie et la somme de contrôle BIP39.
- **13ᵉ mot** : propre à Darkey. Il encode la version du format et une somme de contrôle SHA-256 : une faute de frappe est détectée.
- La phrase est dérivée en clé (Argon2id, sel dédié) qui chiffre une **seconde copie de la clé maître**. Elle n'est **jamais stockée** et n'est affichée **qu'une seule fois**, à la création du coffre.

## En transit

- **HTTPS obligatoire, TLS 1.3 uniquement** (rustls). Il n'existe pas de mode HTTP en clair.
- Échange de clés **hybride post-quantique X25519MLKEM768** en priorité, avec repli sur X25519.
- **Épinglage** : avec un certificat auto-signé, l'app et la CLI n'acceptent que l'empreinte SHA-256 confirmée par vous. Le serveur doit toujours prouver qu'il détient la clé privée.
- En local, l'API de l'app n'écoute que sur `127.0.0.1`.
- **Déverrouillage limité** : après 5 échecs par client, l'attente double à chaque nouvel échec, jusqu'à 15 minutes.

## Dans l'app de bureau

- L'interface ne fait aucune requête réseau ; la session propriétaire reste dans le cœur Rust de l'app et n'est jamais exposée à l'interface.
- Une valeur n'est affichée que sur un clic sur « Révéler », 10 secondes. « Copier » vide le presse-papiers au bout de 30 secondes.
- Politique de sécurité du contenu stricte : aucun script en ligne, aucune connexion réseau en dehors du pont interne de l'app.

## Côté agent

- `darkey run` n'injecte les secrets que dans le **processus enfant** et **masque** leurs valeurs (et leurs encodages base64 et URL) dans sa sortie.
- Le **proxy** ajoute la clé à la volée : aucun processus de l'agent ne l'a jamais, et chaque route est limitée à un hôte autorisé.
- Le **serveur MCP** n'a aucun outil qui renvoie une valeur en clair.
- Pour une [commande SSH](/docs/ssh), l'agent n'a **ni la clé ni la connexion** : Darkey vérifie la clé du serveur, lance la commande que vous avez lue et masque les secrets du coffre dans la sortie.
- Les tokens d'agent sont stockés hachés (SHA-256), expirent, se révoquent avec effet immédiat.
- Un accès accordé par demande est **toujours limité dans le temps** (90 jours au plus) et n'ouvre que ce qui est demandé.
- Chaque accès, autorisé ou refusé, est inscrit au **journal d'audit**, sans la valeur.

## Limites connues

- **`darkey run` ne protège pas d'un programme malveillant.** Le masquage protège la sortie, pas la mémoire du processus : un programme peut écrire la valeur dans un fichier, l'envoyer sur le réseau ou l'afficher transformée (hexadécimal, à l'envers…). Préférez le proxy quand c'est possible.
- **Le masquage a des cas limites** : une forme encodée de moins de 8 caractères n'est pas masquée, et un secret transformé autrement qu'en base64 ou URL n'est pas reconnu.
- **Un secret fichier est sur le disque pendant la commande** (dossier `0700`, fichier `0600`), lisible par tout processus du même utilisateur.
- **Même utilisateur = même accès.** Le fichier de configuration de la CLI contient le token d'agent. Pour une vraie séparation, faites tourner l'agent sous un autre utilisateur, ou dans un conteneur, que la CLI.
- **Le proxy n'authentifie pas ses clients** : tout processus local peut l'utiliser (sans voir la clé) et consommer le quota d'une API autorisée.
- **Les demandes d'accès reposent sur votre jugement.** Une injection de prompt peut pousser un agent à demander une clé avec une raison convaincante. N'autorisez que ce que vous attendiez, pour la durée la plus courte possible.
- **Les filtres de commandes SSH ne sont pas une barrière.** Ils arrêtent les erreurs courantes, pas une commande déguisée. Lisez ce que vous autorisez, et donnez au compte SSH le moins de droits possible.
- **La sortie d'une commande SSH va à l'agent.** Seuls les secrets du coffre y sont masqués : un mot de passe écrit sur le serveur et absent de Darkey est lisible.
- **« Lister les clés » révèle des noms.** Les noms de vos projets et de vos clés ne sont pas secrets pour un agent qui a cette permission.
- **Root sur la machine = accès aux secrets** pendant qu'ils sont déchiffrés.
- **Builds non signés** : les installeurs 0.1 ne sont pas encore signés par Apple ni Microsoft. Téléchargez-les uniquement depuis les [releases GitHub officielles](https://github.com/darkey-dev/darkey-desktop/releases/latest).
- **Pas encore d'audit de sécurité externe.** Il est prévu avant la version 1.0. D'ici là, considérez Darkey comme un logiciel jeune.

## Signaler une vulnérabilité

Merci de ne pas ouvrir d'issue publique : utilisez le signalement privé de vulnérabilité (_Security advisories_) du dépôt concerné sur [GitHub](https://github.com/darkey-dev).
