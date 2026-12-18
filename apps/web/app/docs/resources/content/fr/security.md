---
title: Sécurité
description: Le modèle de menaces de Darkey, ses choix cryptographiques, et ses limites assumées.
---

Ce qu'on protège : **la valeur en clair des secrets**. Cette page dit contre qui, comment, et surtout **ce que Darkey ne protège pas**.

## Modèle de menaces

### Adversaires considérés

1. **L'agent lui-même** : injection de prompt, agent malveillant ou trop curieux. Il ne doit pas pouvoir lire, afficher, exfiltrer ou journaliser un secret.
2. **Le réseau** : interception entre le client et l'API, y compris la stratégie « stocker maintenant, déchiffrer plus tard » avec un futur ordinateur quantique.
3. **Le stockage** : vol de la base de données, d'une sauvegarde ou du disque du serveur.
4. **Un token d'agent volé** : son impact doit rester limité à certains projets et à une durée.

### Hors périmètre (v1)

- Un attaquant qui a les droits **root** sur la machine où les secrets sont déchiffrés.
- Un attaquant qui **contrôle le processus enfant** qui reçoit le secret (avec `darkey run`).

Nous le disons franchement : dans ces deux cas, Darkey ne peut pas garantir le secret.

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

- **XChaCha20-Poly1305** (chiffrement authentifié). Nonce de 192 bits tiré au hasard à chaque chiffrement : pas de risque de collision, pas de compteur à gérer, rapide même sans accélération matérielle.
- **Données associées** : chaque chiffré est lié à son contexte (coffre, projet, nom du secret, version). Impossible de déplacer un chiffré d'un projet à un autre sans que le déchiffrement échoue.
- **Argon2id** pour dériver la clé du mot de passe, avec les paramètres recommandés par l'OWASP (`m = 64 MiB, t = 3, p = 1`), stockés avec le sel pour pouvoir les durcir plus tard.
- **Rotation** : changer le mot de passe ne re-chiffre que la clé maître ; tourner une clé de projet ne re-chiffre que ce projet.
- **Hygiène mémoire** : clés et valeurs en clair vivent dans des types effacés à la libération (`zeroize`, `secrecy`) et jamais affichés dans les journaux de débogage.

## Phrase de secours de 13 mots

Si le mot de passe est perdu, la phrase de secours permet de récupérer la clé maître.

- **Mots 1 à 12** : une phrase **BIP39** standard (liste anglaise), soit 128 bits d'entropie et la somme de contrôle BIP39.
- **13ᵉ mot** : propre à Darkey. Il encode la version du format et une somme de contrôle SHA-256 : une faute de frappe est détectée, et le format peut évoluer.
- La phrase est dérivée en clé (Argon2id, sel dédié) qui chiffre une **seconde copie de la clé maître**. Elle n'est **jamais stockée** et n'est affichée **qu'une seule fois**, à la création du coffre.

## En transit

- **HTTPS obligatoire, TLS 1.3 uniquement**, via rustls. Il n'existe pas de mode HTTP en clair.
- Échange de clés **hybride post-quantique X25519MLKEM768** en priorité, avec repli sur X25519.
- En local : certificat auto-signé **épinglé** par la CLI et l'application de bureau, et API qui n'écoute que sur `127.0.0.1` par défaut.
- Sur un serveur : certificat Let's Encrypt (ou reverse proxy), ou certificat épinglé.

## Côté agent

- `darkey run` n'injecte les secrets que dans le **processus enfant** et **masque** leurs valeurs dans sa sortie.
- Le **proxy** ajoute la clé à la volée : l'agent ne l'a jamais, et chaque route est limitée à un hôte de destination autorisé.
- Le **serveur MCP** n'expose aucun outil qui renvoie une valeur en clair.
- Les tokens d'agent sont limités à des projets, expirent, se révoquent, et ne sont stockés que hachés.
- Chaque accès, autorisé ou refusé, est inscrit au **journal d'audit**, sans la valeur.

## Limites connues

Nous préférons les écrire ici plutôt que de les laisser découvrir :

- **`darkey run` n'empêche pas un programme enfant malveillant** de lire son propre environnement. Le masquage protège la sortie, pas la mémoire du processus. Utilisez le proxy ou MCP quand c'est possible.
- **Le masquage n'est pas infaillible** : un secret découpé, chiffré ou transformé autrement qu'en base64 ou URL avant d'être affiché ne sera pas reconnu.
- **Le token d'agent doit rester hors de portée de l'agent.** Dans la version actuelle de l'API, `/v1/agent/resolve` renvoie les valeurs à qui présente un token valide. Confiez le token à la CLI ou au proxy, jamais à l'environnement de l'agent. La conception prévoit de chiffrer cette réponse pour la seule session de la CLI.
- **Pas encore de limitation des tentatives de déverrouillage** : Argon2id ralentit chaque essai, mais choisissez un mot de passe long, et n'exposez pas l'API sur Internet sans filtrage.
- **Root sur la machine = accès aux secrets** pendant qu'ils sont déchiffrés.
- **Pas encore d'audit de sécurité externe.** Il est prévu avant la version 1.0. D'ici là, considérez Darkey comme un logiciel jeune.

## Signaler une vulnérabilité

Merci de ne pas ouvrir d'issue publique : utilisez le signalement privé de vulnérabilité (_Security advisories_) du dépôt concerné sur [GitHub](https://github.com/darkey-dev).
