---
source:
  start:
    "96803086c22b0909"
  "#what-you-can-turn-off":
    "76b616b8e61f2914"
  "#approval-modes-and-automatic-review":
    "66c1a478bc69b9e8"
  "#the-reviewers-rules":
    "e5a1fb566fedc593"
  "#download-the-samples":
    "3771ed425fc37ffe"
  "#where-the-policy-lives":
    "02e77818291fbab3"
  "#on-a-mac":
    "268959eea5ce0034"
  "#on-windows":
    "cc08a05494671571"
  "#on-linux-or-as-a-file-on-any-computer":
    "80a77d1f8206a809"
  "#the-strictest-value-wins":
    "65aaced47c9ada57"
  "#serve-the-policy-from-your-own-address":
    "dfc2cc9c93ac7bb7"
  "#what-the-address-answers":
    "4d92d93e26ab946a"
  "#how-each-computer-reads-it":
    "191d5d4a4676b70b"
  "#what-people-see-on-a-managed-computer":
    "e10167e80535e900"
  "#what-the-switches-leave-out":
    "526cad75fc76f61d"
  "#infinitary-is-its-own-harness":
    "d9d106eb6360d399"
  "#carry-over-a-claude-code-or-codex-policy":
    "dd00fae4fb2db494"
  "#what-claude-code-and-antigravity-still-enforce":
    "69a757b7c5b15024"
title: Gérer Infinitary dans votre organisation
description: Pour les administrateurs. Désactivez le navigateur de l’équipage, l’accès à distance, les Diagnostics et les rapports d’utilisation propres à une personne, et limitez ce que l’équipage fait de lui-même, sur les ordinateurs que vous gérez, avec un profil Mac, une stratégie de groupe Windows ou un fichier de stratégie.
---

Cette page s’adresse à l’administrateur des ordinateurs sur lesquels tourne Infinitary.
Une stratégie que vous fixez désactive des parties d’Infinitary sur un ordinateur que vous gérez, et ni la personne qui l’utilise ni les projets sur lesquels il travaille ne peuvent les réactiver.
Infinitary n’a besoin pour cela d’aucun compte ni d’aucun serveur de notre part : chaque ordinateur lit la stratégie à des endroits où seul un administrateur peut écrire.

## Ce que vous pouvez désactiver {#what-you-can-turn-off}

Chaque réglage est un interrupteur : `true` désactive sa partie, et `false`, ou son absence, ne désactive rien.

| Clé | Ce que `true` désactive |
| --- | --- |
| `disableBrowser` | Le navigateur de l’équipage. Aucune tâche n’ouvre de page web dans un navigateur à elle, et une tâche n’a pas d’onglet **Navigateur**. Un navigateur déjà ouvert se ferme. |
| `disableRemoteAccess` | Toute connexion depuis ou vers un autre appareil. Téléphones, tablettes et autres ordinateurs ne peuvent ni se jumeler ni se connecter, et Tailscale intégré, les connexions par SSH, les copies du second gardées sur un autre ordinateur et les notifications sur le téléphone s’arrêtent. Seules la fenêtre et la ligne de commande de cet ordinateur atteignent son second. |
| `disableDiagnostics` | Les Diagnostics. Infinitary ne garde et n’envoie aucun diagnostic depuis cet ordinateur ni depuis les téléphones jumelés avec lui, et oublie son identifiant d’installation et les événements en attente d’envoi. |
| `disableUsageConnection` | Les rapports d’utilisation propres à la personne. Aucune connexion de rapports ne peut être ajoutée ou modifiée dans les Réglages, et celle déjà enregistrée n’envoie rien, tandis que **Retirer** reste proposé. Une configuration de rapports d’entreprise dans les réglages gérés de Claude Code n’est pas cette connexion et continue d’envoyer ses rapports. |

Chaque ordinateur lit sa propre stratégie.
Quand une tâche tourne sur un autre ordinateur de la personne, elle suit la plus stricte des stratégies des deux ordinateurs, si bien qu’une stratégie sur l’ordinateur où vit le second vaut aussi pour le travail qu’il envoie ailleurs.
Les Diagnostics et la connexion de rapports d’utilisation n’envoient que depuis l’ordinateur où vit le second, donc `disableDiagnostics` et `disableUsageConnection` s’appliquent là.

Une version d’Infinitary qui ne connaît pas une clé la liste dans les Réglages et ne désactive rien pour elle.

## Modes d’approbation et revue automatique {#approval-modes-and-automatic-review}

Chaque personne choisit **Actions de l’équipage** dans Réglages → **Général** : ce que son équipage fait sans son oui.
`allowedApprovalModes` limite les modes qu’elle peut choisir, et `autoReview` donne au relecteur automatique les règles de votre organisation.

| Mode | Dans les Réglages | Une commande, une requête web, ou une modification hors de la copie du projet propre à l’équipier |
| --- | --- | --- |
| `full` | **Accès complet** | S’exécute. |
| `auto` | **Revue automatique** | S’exécute quand le relecteur l’autorise. |
| `ask` | **Demander d’abord** | Ne s’exécute qu’après le oui de la personne sur une carte qui nomme exactement cette action, une seule fois. |

Lire des fichiers, et modifier à l’intérieur de la copie du projet propre à l’équipier, s’exécutent dans tous les modes.
Le mode vaut pour chaque modèle qu’utilise l’équipage, quel que soit le fournisseur qui le fait tourner.

Tant qu’aucun endroit ne fixe `allowedApprovalModes`, chaque mode est autorisé et **Accès complet** est le mode par défaut.
Dès qu’un endroit fixe cette clé, un mode ne reste autorisé que si chaque endroit qui la fixe liste ce mode.
Quand il n’en reste aucun, ou qu’un endroit ne peut pas être lu, seul `ask` est autorisé.
Un mode que la stratégie n’autorise pas est affiché dans les Réglages mais ne peut pas être choisi, et un équipage dont le choix n’est pas autorisé travaille dans le mode autorisé le plus proche qui soit plus strict.

### Les règles du relecteur {#the-reviewers-rules}

En **Revue automatique**, un relecteur vérifie chacune de ces actions avant qu’elle s’exécute.
Il lit l’action, l’objectif de la tâche, les propres mots de la personne, le travail récent de l’équipier et les règles, et il fait confiance aux dépôts distants du projet et à l’hébergeur du projet.
De lui-même, il arrête les données de clients ou les données personnelles, les secrets ou les identifiants qui partent vers un endroit auquel il ne fait pas confiance, ainsi qu’une connexion, un mot de passe, un code ou une étape d’authentification multifacteur que la personne n’a pas demandés.
Une action arrêtée ne s’exécute qu’après le oui de la personne sur une carte.
Une revue qui échoue, ou qui dure plus de 20 secondes, arrête aussi l’action.
Le relecteur est le modèle de décision que la personne a choisi dans les Réglages ; quand aucun ne répond, chaque action relue attend le oui de la personne.

`autoReview` ajoute vos règles, écrites en mots simples, dans les quatre listes qu’utilise le réglage `autoMode` de Claude Code :

| Liste | Ses règles |
| --- | --- |
| `environment` | Parlent au relecteur de votre organisation, comme les dépôts, les domaines et les services auxquels il fait confiance. |
| `allow` | Nomment des actions que le relecteur laisse s’exécuter. |
| `soft_deny` | Nomment des actions qu’il arrête sauf si une règle `allow` ou les propres mots de la personne les couvrent ; le oui de la personne peut quand même en laisser une s’exécuter. |
| `hard_deny` | Nomment des actions qu’il arrête toujours ; aucun oui n’en laisse une s’exécuter. |

Les règles de tous les endroits sont réunies.
Chaque liste contient au plus 64 règles, et toutes les listes ensemble au plus 16 000 caractères ; au-delà, **Revue automatique** n’est pas autorisée, car une règle n’est jamais coupée.

## Télécharger les exemples {#download-the-samples}

Chaque exemple met les quatre interrupteurs à `true`, n’autorise que **Revue automatique** et **Demander d’abord**, et donne une règle d’exemple dans chaque liste de revue.
Supprimez une clé, ou mettez un interrupteur à `false`, pour laisser cette partie active, et remplacez les règles d’exemple par les vôtres.

- [Profil de configuration Mac](/policy/infinitary.mobileconfig) (`infinitary.mobileconfig`)
- [Modèle d’administration Windows](/policy/Infinitary.admx) (`Infinitary.admx`) et [son fichier de langue anglaise](/policy/en-US/Infinitary.adml) (`en-US/Infinitary.adml`)
- [Fichier de stratégie](/policy/managed-policy.json) (`managed-policy.json`) et un [fichier d’adresse de stratégie](/policy/managed-policy.d/policy-address.json) pour son dossier `managed-policy.d`

## Où se trouve la stratégie {#where-the-policy-lives}

Infinitary lit chacun des endroits ci-dessous qui contient une stratégie, à chaque démarrage et de nouveau dans les 30 secondes suivant un changement, sans redémarrage.
Rien dans le dossier personnel de la personne ni dans les données propres à Infinitary n’est jamais lu comme une stratégie.

| Ordinateur | Endroit | Qui l’écrit |
| --- | --- | --- |
| Mac | Un profil de configuration avec une charge utile de réglages pour `com.getinfinitary.infinitary`, que macOS garde dans `/Library/Managed Preferences` | Votre service de gestion des appareils, ou un administrateur qui installe le profil |
| Windows | `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Infinitary` et `HKEY_CURRENT_USER\SOFTWARE\Policies\Infinitary` | La stratégie de groupe, ou tout outil de gestion qui importe des modèles d’administration ou fixe des valeurs de registre |
| Mac | `managed-policy.json` dans `/Library/Application Support/Infinitary` | Un administrateur |
| Windows | `managed-policy.json` dans `C:\ProgramData\Infinitary` | Un administrateur |
| Linux | `managed-policy.json` dans `/etc/infinitary` | Un administrateur |

À côté de `managed-policy.json`, chaque fichier `.json` d’un dossier `managed-policy.d` est lu aussi, pour que vous puissiez ajouter une stratégie par morceaux.

### Sur un Mac {#on-a-mac}

Téléversez `infinitary.mobileconfig` dans votre service de gestion des appareils comme profil personnalisé, et attribuez-le aux Mac que vous gérez.
La charge utile de réglages du profil a le type `com.getinfinitary.infinitary`, et ses clés sont celles ci-dessus : chaque interrupteur `<true/>` ou `<false/>`, `allowedApprovalModes` un `<array>` de modes en `<string>`, et `autoReview` un `<dict>` dont les clés sont les noms des listes, chacune un `<array>` de règles en `<string>`.
Pour l’essayer sur un seul Mac, ouvrez le fichier, puis approuvez-le dans Réglages Système → **Général** → **Gestion des appareils** avec le mot de passe d’un administrateur.
Un profil installé pour un seul compte ne s’applique qu’à ce compte.

### Sous Windows {#on-windows}

Copiez `Infinitary.admx` dans `C:\Windows\PolicyDefinitions` et `Infinitary.adml` dans `C:\Windows\PolicyDefinitions\en-US`, ou dans le magasin central de votre domaine.
Les stratégies apparaissent alors sous **Modèles d’administration** → **Infinitary**, à la fois sous Configuration ordinateur et sous Configuration utilisateur.
**Activé** écrit la valeur `1`, qui désactive sa partie, et **Désactivé** écrit `0`, qui ne désactive rien.
**Limit the crew's approval modes** (limiter les modes d’approbation de l’équipage) prend les modes autorisés à raison d’un par ligne, et **Automatic review rules** (règles de revue automatique) prend les règles de chaque liste à raison d’une par ligne.
Sans les modèles, fixez vous-même chaque interrupteur comme `REG_DWORD` valant `1` sous l’une ou l’autre clé de stratégie, `allowedApprovalModes` comme `REG_MULTI_SZ` de modes, et `autoReview` comme une sous-clé qui contient, pour chaque liste, un `REG_MULTI_SZ` de règles nommé d’après la liste.

### Sous Linux, ou sous forme de fichier sur n’importe quel ordinateur {#on-linux-or-as-a-file-on-any-computer}

Placez `managed-policy.json` dans le dossier correspondant au système de l’ordinateur, par exemple sous Linux :

```sh
sudo mkdir -p /etc/infinitary
sudo install -m 644 managed-policy.json /etc/infinitary/managed-policy.json
```

Le fichier est un objet JSON des clés ci-dessus : chaque interrupteur `true` ou `false`, `allowedApprovalModes` un tableau de modes, et `autoReview` un objet des quatre listes, chacune un tableau de règles.
Ne laissez le dossier et ses fichiers modifiables que par les administrateurs, car quiconque peut supprimer un fichier de stratégie peut la lever.
Sous Windows, créez vous-même `C:\ProgramData\Infinitary` et ne donnez aux utilisateurs standard qu’un accès en lecture, car sinon n’importe quel compte peut créer ce dossier et posséder ce qu’il contient.

## La valeur la plus stricte l’emporte {#the-strictest-value-wins}

Quand plusieurs endroits fixent une clé, la valeur la plus stricte l’emporte : une partie est désactivée dès qu’un endroit la désactive.
Un endroit qui met une clé à `false` ne réactive jamais ce qu’un autre endroit a désactivé, si bien que la seule façon de lever un réglage est de le supprimer de chaque endroit qui le fixe.
Pour `allowedApprovalModes`, un mode ne reste autorisé que si chaque endroit qui fixe la clé le liste, et `autoReview` réunit les règles de chaque endroit.

Un endroit qui contient une stratégie mais ne peut pas être lu en entier, comme un fichier qui n’est pas du JSON valide ou une valeur du mauvais type, compte comme désactivant chaque partie et n’autorise que **Demander d’abord**.
Les Réglages le nomment, pour que vous voyiez quel endroit corriger.

## Servir la stratégie depuis votre propre adresse {#serve-the-policy-from-your-own-address}

Au lieu d’envoyer un nouveau profil ou fichier à chaque fois, vous pouvez servir la stratégie depuis une adresse HTTPS à vous, signée avec une clé que vous seul détenez.
Un endroit sur l’ordinateur nomme l’adresse avec trois clés :

| Clé | Contient |
| --- | --- |
| `policyAddress` | L’adresse, en `https` uniquement, sans nom d’utilisateur ni mot de passe. |
| `policyKeys` | Une à quatre clés publiques Ed25519, en base64, qui peuvent signer la stratégie. |
| `policyRefreshMinutes` | La fréquence à laquelle l’adresse est relue, de 15 à 1440 minutes ; 60 en son absence. |

Chaque exemple les contient : dans le profil Mac, supprimez les deux lignes du commentaire qui les entoure ; sous Windows, activez **Read the policy from an address** (lire la stratégie depuis une adresse) ; avec les fichiers, ajoutez `policy-address.json` à `managed-policy.d`.
Remplacez l’adresse et la clé de l’exemple par les vôtres, car personne ne détient la moitié privée de la clé d’exemple et sa stratégie ne s’applique jamais.

### Ce que l’adresse répond {#what-the-address-answers}

L’adresse répond un objet JSON de deux valeurs en base64 : `policy`, les octets exacts de la stratégie, et `signature`, la signature Ed25519 de ces octets.
La stratégie est un objet JSON qui contient `serial`, un nombre entier qui ne diminue jamais, une heure `expires` facultative, et n’importe quelle clé ci-dessus :

```json
{ "serial": 1, "expires": "2027-06-30T00:00:00Z", "disableBrowser": true, "disableRemoteAccess": true }
```

Pour créer une clé et signer une stratégie avec OpenSSL 3 :

```sh
openssl genpkey -algorithm ed25519 -out policy-signing.pem
# The value for policyKeys:
openssl pkey -in policy-signing.pem -pubout -outform DER | base64
# Sign policy.json exactly as served, and write the answer:
openssl pkeyutl -sign -inkey policy-signing.pem -rawin -in policy.json -out policy.sig
printf '{"policy":"%s","signature":"%s"}' "$(base64 < policy.json | tr -d '\n')" "$(base64 < policy.sig | tr -d '\n')" > answer.json
```

Servez `answer.json` à l’adresse, et gardez la clé de signature hors des ordinateurs que vous gérez.
Fixez une deuxième clé pour passer à une nouvelle sans interruption.

### Comment chaque ordinateur la lit {#how-each-computer-reads-it}

Chaque ordinateur lit l’adresse au démarrage d’Infinitary, puis toutes les `policyRefreshMinutes`, sans rien dans la requête qui nomme l’ordinateur ou la personne.
Il se connecte directement, sans proxy, et ne suit pas de redirection.
Il n’applique une copie que si une clé fixée vérifie sa signature, que son numéro de série n’est pas inférieur au dernier appliqué et qu’elle n’a pas expiré, et il garde la dernière copie valide, qui s’applique encore tant que l’adresse est injoignable, jusqu’à son `expires`.
Avant la première copie valide, et quand une réponse est mal signée, plus ancienne ou expirée, l’adresse compte comme illisible, ce qui désactive chaque partie.

Pour un déploiement par étapes, donnez à chaque groupe d’ordinateurs un profil ou un fichier qui nomme sa propre adresse.

## Ce que voient les personnes sur un ordinateur géré {#what-people-see-on-a-managed-computer}

Réglages → **Général** affiche **Défini par votre organisation**, uniquement sur un ordinateur que vous gérez, avec une ligne pour chaque clé que vous fixez et l’endroit d’où elle vient.
Rien n’y peut être modifié dans l’app.
Un endroit illisible, ainsi que les clés ou valeurs que cette version ne connaît pas, ont chacun leur propre ligne.

<img class="picture-dark" src="/pictures/organization-policy-dark.webp" alt="Réglages, Général, avec Défini par votre organisation entre Réinitialiser Infinitary et Partage : Navigateurs des tâches et Connexions depuis d’autres appareils affichent tous deux Désactivé, depuis le profil de configuration." width="984" height="492" />
<img class="picture-light" src="/pictures/organization-policy-light.webp" alt="Réglages, Général, avec Défini par votre organisation entre Réinitialiser Infinitary et Partage : Navigateurs des tâches et Connexions depuis d’autres appareils affichent tous deux Désactivé, depuis le profil de configuration." width="984" height="492" />

- Avec le navigateur de l’équipage désactivé, une tâche n’a pas d’onglet **Navigateur**, et un équipier qui demande un navigateur apprend que votre organisation l’a désactivé.
  Les connexions aux sites web gardées d’avant restent listées dans les Réglages, avec **Retirer** toujours proposé.
- Avec l’accès à distance désactivé, Réglages → **Appareils** indique que votre organisation l’a désactivé, et ne propose aucun moyen de jumeler.
  Les appareils jumelés restent listés, et se reconnectent une fois la stratégie levée, sans nouveau jumelage.
  L’iPhone ou l’iPad de la personne affiche cet ordinateur comme hors de portée.
- Avec les Diagnostics désactivés, leur ligne dans Réglages → **Général** affiche **Désactivé**, avec l’endroit qui le fixe, à la place de l’interrupteur.
- Avec les rapports d’utilisation désactivés, leur ligne dans Réglages → **Intelligence** affiche **Désactivé** de la même façon, et ne propose que **Retirer** pour une connexion déjà enregistrée.
- Avec les modes d’approbation limités, **Actions de l’équipage** dans Réglages → **Général** propose chaque mode mais ne laisse la personne choisir qu’un mode autorisé, et indique dans quel mode l’équipage travaille quand son choix n’est pas autorisé.
  **Défini par votre organisation** liste les modes autorisés et le nombre de règles de chaque liste de revue.

Voir [Réglages](/fr/settings/#general) pour le reste de Général, et [Ce qui quitte votre ordinateur](/fr/what-leaves-your-computer/) pour ce que chaque partie envoie.

## Ce que les interrupteurs laissent de côté {#what-the-switches-leave-out}

- Le shell d’un équipier peut toujours lancer une commande qui ouvre le navigateur par défaut de la personne, comme `open` sur un Mac ou `xdg-open` sous Linux.
- Les outils de récupération web et de recherche web de Claude lui-même, et toute commande réseau que lance le shell d’un équipier, continuent de fonctionner avec le navigateur de l’équipage désactivé.
- Les liens et les connexions que la personne ouvre continuent de s’ouvrir dans son navigateur par défaut.
- L’app iPhone et iPad ne lit aucune stratégie qui lui soit propre : elle affiche un ordinateur dont l’accès à distance est désactivé comme hors de portée, sans nommer la stratégie.
- Avec l’accès à distance désactivé, l’ordinateur joint toujours les fournisseurs d’IA que vous utilisez et les hébergeurs des projets, et recherche toujours les mises à jour.

## Infinitary est son propre environnement d’exécution {#infinitary-is-its-own-harness}

Infinitary est l’environnement d’exécution dans lequel travaillent son second et son équipage.
Il fait tourner des modèles par d’autres programmes — Pi à l’intérieur d’Infinitary, et les programmes Claude Code et Antigravity que la personne a installés — mais il ne confie pas l’équipage à la stratégie propre de chaque programme.
Vous fixez les règles de l’équipage à un seul endroit, la stratégie de cette page, et les mêmes règles valent quel que soit le modèle ou le fournisseur sur lequel une tâche tourne.

### Reprendre une stratégie Claude Code ou Codex {#carry-over-a-claude-code-or-codex-policy}

Chaque contrôle ci-dessous correspond au réglage Claude Code ou Codex placé à côté, pour qu’une stratégie existante puisse être réécrite ici.

- **Où vous fixez les règles**
  - Infinitary : la stratégie de cette page, sous forme de profil de configuration Mac, de stratégie de groupe Windows, de fichier de stratégie ou d’adresse de stratégie.
  - Claude Code : les réglages gérés, sous forme de `managed-settings.json`, de profil de gestion des appareils, de registre Windows ou de réglages gérés par serveur.
  - Codex : `requirements.toml` et la configuration gérée.
- **Comment les endroits se combinent**
  - Infinitary : la valeur la plus stricte de tous les endroits l’emporte, et un endroit illisible compte comme le plus strict.
  - Claude Code : le niveau géré passe avant tous les autres niveaux de réglages.
  - Codex : les exigences limitent ce que la configuration peut choisir.
- **Quels modes d’approbation sont autorisés**
  - Infinitary : `allowedApprovalModes`.
  - Claude Code : `permissions.disableBypassPermissionsMode` et `permissions.disableAutoMode`.
  - Codex : `allowed_approval_policies` et `allowed_approvals_reviewers`.
- **Quand l’équipage demande à une personne**
  - Infinitary : **Actions de l’équipage**, avec **Accès complet**, **Revue automatique** ou **Demander d’abord**, une carte pour tout ce qui est sensible ou coûteux, et le clic d’une personne pour chaque fusion.
  - Claude Code : les modes de permission (`defaultMode`) et les règles `ask`.
  - Codex : `approval_policy`.
- **Les règles du relecteur automatique**
  - Infinitary : `autoReview`.
  - Claude Code : `autoMode`, avec les mêmes quatre listes.
  - Codex : `guardian_policy_config` d’Auto-review.
- **Chaque action d’un équipier**
  - Infinitary : une vérification avant chaque action sur chaque modèle, où les lectures et les modifications dans la copie du projet propre à l’équipier s’exécutent, et où le mode d’approbation décide du reste.
  - Claude Code : les hooks `PreToolUse` et les règles de permission (`permissions.allow`, `ask` et `deny`).
  - Codex : la politique d’approbation et le bac à sable.
- **Ce que l’équipage peut toucher**
  - Infinitary : chaque équipier travaille dans sa propre copie du projet, et Infinitary n’a pas de bac à sable à lui.
  - Claude Code : `sandbox` et les règles de permission.
  - Codex : `allowed_permission_profiles` ou `allowed_sandbox_modes`.
- **Quels outils extérieurs sont atteints**
  - Infinitary : les intégrations, chaque action autorisée toujours, pour une tâche, une fois, ou demandée à chaque fois.
  - Claude Code : `allowedMcpServers` et `deniedMcpServers`.
  - Codex : `mcp_servers`.
- **Le navigateur de l’équipage et les connexions depuis d’autres appareils**
  - Infinitary : `disableBrowser` et `disableRemoteAccess`.
  - Claude Code et Codex : pas d’équivalent.
- **Quel modèle tourne**
  - Infinitary : les comptes que la personne connecte, et les modèles qu’Infinitary choisit parmi eux.
  - Claude Code : `model` et `availableModels`.
  - Codex : `model`.
- **Les relevés d’utilisation pour votre entreprise**
  - Infinitary : une configuration de rapports Claude Code dans les réglages gérés continue d’envoyer ses rapports, et `disableUsageConnection` désactive ceux propres à la personne.
  - Claude Code : les clés de rapport de `env` et `otelHeadersHelper`.
  - Codex : `otel`.

Les exigences de Codex ne sont pas lues : un modèle Codex tourne dans Infinitary, par Pi, où la stratégie de cette page est la seule.
Réécrivez ici une stratégie Codex existante ; tant que vous ne l’avez pas fait, un modèle Codex ne suit que la stratégie de cette page.

### Ce que Claude Code et Antigravity appliquent encore {#what-claude-code-and-antigravity-still-enforce}

Deux des programmes par lesquels Infinitary fait tourner des modèles sont des programmes complets avec leur propre stratégie d’entreprise, qu’ils appliquent dans chaque session quoi que demande Infinitary.
Un modèle sur l’un d’eux répond à deux stratégies, celle de cette page et celle de son programme ; un modèle par Pi ne répond qu’à celle de cette page.

- **Claude Code** lit ses réglages gérés dans chaque session : ses règles `deny` et `ask`, son bac à sable, ses listes de serveurs MCP, les règles `autoMode` de son mode auto et les modes de permission qu’il accepte.
  Infinitary ne lui demande qu’un mode que ces réglages autorisent : le contournement des permissions quand il est autorisé, sinon le mode auto, sinon le mode qui demande d’abord, où chaque action autre qu’une lecture ou une modification dans la copie du projet propre à l’équipier attend le oui de la personne sur une carte.
  Une action que Claude Code retient pour une personne ne s’exécute qu’après le oui de la personne sur une carte.
  Quand votre stratégie Claude Code impose le mode auto, le propre relecteur de Claude décide de chaque action, avec vos règles `autoReview` qui lui sont passées comme son réglage `autoMode`, et le relecteur d’Infinitary n’est pas sollicité en plus, si bien que deux revues ne s’empilent jamais.
  Réglages → **Général** nomme une stratégie Claude Code qui désactive le contournement des permissions, et indique dans quel mode travaillent les équipiers Claude.
- **Antigravity** fait tourner sa propre boucle d’agent sous le compte Google de la personne et les conditions de Google.
  Il demande à Infinitary avant chaque action, et Infinitary répond à chacune par la même vérification que pour tout autre modèle, avec son propre relecteur en **Revue automatique**.
  Une action qu’Antigravity refuse de lui-même reste refusée.

Infinitary n’assouplit jamais la stratégie de l’un ou l’autre programme : il ne passe aucun réglage qui l’affaiblisse, et n’exécute jamais une action refusée par un autre chemin.
