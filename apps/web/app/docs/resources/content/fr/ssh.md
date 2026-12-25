---
title: Commandes SSH
description: Un agent demande une commande sur votre serveur ; vous la lisez, Darkey l'exécute et lui rend la sortie, sans jamais lui donner la clé.
---

Un agent a parfois besoin d'agir sur un serveur : lire des journaux, voir quels conteneurs tournent, relancer un service. Avec Darkey, il ne reçoit pas la clé SSH et ne se connecte pas lui-même. Il **demande une commande**, vous la lisez, et c'est Darkey qui la lance.

## Le principe

1. L'agent envoie une commande et une raison avec `darkey ssh exec` ou l'outil MCP `ssh_exec`.
2. Les **filtres du serveur** la vérifient. Une commande bloquée est refusée tout de suite, sans vous déranger.
3. L'app affiche la **commande exacte** dans une grande fenêtre. Vous cliquez sur **« Refuser »** ou **« Exécuter une fois »**.
4. Darkey se connecte en SSH avec la clé du coffre, lance la commande, puis se déconnecte.
5. L'agent reçoit la sortie et le code de retour. Les secrets du coffre y sont remplacés par `[darkey:NOM]`.

Un « oui » vaut pour **cette commande, une seule fois**. Tout le trafic passe par une connexion SSH chiffrée, ouverte par votre API Darkey : l'app en mode local, votre serveur Darkey sinon. C'est donc cette machine qui doit pouvoir joindre le serveur.

## Ajouter un serveur

1. Rangez la clé privée SSH dans un projet, comme [secret fichier](/docs/file-secrets) ou comme texte. Un mot de passe convient aussi.
2. Dans **« Serveurs »** → **« Ajouter un serveur »**, donnez un nom, l'adresse, le port et l'utilisateur, puis choisissez le secret. Si la clé a une phrase secrète, rangez-la aussi comme secret texte.
3. Réglez les filtres, puis **« Continuer »**.
4. L'app affiche l'**empreinte de la clé du serveur**. Comparez-la avec celle que donne le serveur lui-même :

   ```bash
   ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
   ```

5. **« Faire confiance et enregistrer »** : Darkey retient cette clé et refusera de se connecter si elle change.

**« Tester »** vérifie la connexion sans rien lancer.

> [!TIP]
> Créez sur le serveur un compte dédié aux agents, sans `sudo`, avec sa propre clé. C'est la vraie limite de ce qu'une commande peut faire ; les filtres viennent en plus.

## Autoriser un agent

Cochez la permission **« Commandes SSH »** (`ssh.exec`) en créant l'agent. Les permissions se choisissent à la création : pour un agent existant, créez-en un nouveau.

L'agent peut alors demander une commande sur tous vos serveurs. Il voit leur nom et leur utilisateur, jamais leur adresse ni leur clé.

## Les filtres de commandes

| Filtre                                      | Effet                                                                                                                                                                                                                |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **« Bloquer les commandes destructrices »** | Activé par défaut. Refuse d'effacer un dossier système, d'écrire sur un disque, d'éteindre la machine, de lire les mots de passe ou une clé privée du serveur, et de lancer un script téléchargé (`curl … \| bash`). |
| **« Toujours refuser »**                    | Vos commandes interdites, une par ligne. `docker rm *` refuse aussi `sudo docker rm db` et `ls; docker rm db`.                                                                                                       |
| **« Exécuter sans demander »**              | Vide par défaut : vous validez tout. Les commandes de cette liste partent sans fenêtre.                                                                                                                              |

`*` remplace n'importe quel texte. Les refus passent toujours avant le reste.

« Exécuter sans demander » est volontairement étroit : il ne vaut que pour un agent qui a accès au projet du serveur en entier, et pour une commande simple, sans tube, guillemets, variable ni redirection. Tout le reste vous est demandé.

> [!WARNING]
> Les filtres rattrapent les erreurs, pas un adversaire. Un shell offre mille façons d'écrire la même commande. Ce qui vous protège, c'est votre lecture de la commande et les droits du compte sur le serveur.

## Côté agent

```bash
darkey ssh hosts
# web-prod	deploy

darkey ssh exec web-prod \
  --reason "Le site répond 502 : voir quels conteneurs sont arrêtés." \
  -- 'docker ps --all'
```

La commande attend votre réponse, affiche la sortie, et se termine avec le code de retour de la commande distante. Les options et les autres codes sont dans [La CLI](/docs/cli#darkey-ssh), les outils MCP dans [Agents IA et skills](/docs/ai-agents#les-outils).

## Limites

- **Pas de terminal ni de saisie** : une commande interactive (`vim`, `sudo` avec mot de passe) ne fonctionne pas.
- **Durée** : 60 secondes par défaut, 10 minutes au plus. Ensuite Darkey coupe la connexion ; un programme détaché peut continuer sur le serveur.
- **Sortie** : 256 Kio par flux, le reste est coupé.
- **Attente** : une demande expire au bout de 10 minutes, et un agent en a 3 en cours au plus. Le résultat est gardé 15 minutes, en mémoire seulement.
- **Le masquage ne couvre que les secrets du coffre**, sous leur forme brute, base64 ou URL. L'agent lit tout le reste : un mot de passe écrit dans un fichier du serveur, et absent de Darkey, lui arrive en clair.
- **Pas de transfert de fichiers ni de redirection de port.**

## Dans le journal d'audit

Chaque demande, blocage, réponse, exécution et modification de serveur est inscrit, avec la commande (secrets masqués) et le code de retour. La sortie n'est pas enregistrée.
