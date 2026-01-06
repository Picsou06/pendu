# 🎮 Jeu du Pendu Multijoueur

Un jeu du pendu interactif et multijoueur en temps réel, développé avec Node.js, Express et WebSocket.

> ⚠️ **Note :** Projet de cours réalisé en environ 2h dans le cadre du cours TBFAR301. J'ai peut-être un peu pété un câble sur le nombre de fonctionnalités implémentées... 😅

## 📋 Description

Ce projet est une implémentation moderne du jeu classique du pendu avec les fonctionnalités suivantes :
- **Multijoueur en temps réel** : Plusieurs joueurs peuvent jouer simultanément sur la même partie
- **Synchronisation temps réel** : Utilisation de WebSocket pour la communication instantanée entre clients
- **Sauvegarde automatique** : Le nom d'utilisateur est sauvegardé localement pour une reconnexion rapide
- **Dictionnaire français** : Mots tirés d'un fichier de vocabulaire français

## 🚀 Installation

### Prérequis
- Node.js (version 12 ou supérieure)
- npm (généralement installé avec Node.js)

### Étapes d'installation

1. Clonez ou téléchargez le projet dans un dossier local

2. Installez les dépendances :
```bash
npm install
```

## 🎯 Lancement du jeu

Démarrez le serveur avec la commande :
```bash
npm start
```

Le serveur démarre sur le port 8080. Vous verrez un message dans la console :
```
Serveur Express démarré sur http://localhost:8080
Accessible depuis le réseau local sur http://votre-ip:8080
```

Ouvrez ensuite votre navigateur et accédez à :
- **En local** : `http://localhost:8080`
- **Sur le réseau local** : `http://[votre-ip]:8080`

## 🎮 Comment jouer

1. **Connexion** : Entrez votre nom d'utilisateur pour rejoindre la partie
2. **Deviner des lettres** : Cliquez sur les lettres de l'alphabet pour deviner
3. **Objectif** : Trouvez le mot avant que le pendu soit complètement dessiné (10 erreurs maximum)
4. **Multijoueur** : Tous les joueurs connectés jouent ensemble sur le même mot
5. **Partie suivante** : Une nouvelle partie démarre automatiquement après 3 secondes

### Règles du jeu
- Vous avez droit à **10 erreurs** maximum
- Chaque lettre incorrecte ajoute une partie du pendu
- Les lettres testées incorrectes sont affichées dans la zone dédiée
- La partie est gagnée quand toutes les lettres du mot sont trouvées
- La partie est perdue après 10 erreurs

## 📁 Structure du projet

```
pendu/
├── index.html          # Interface utilisateur du jeu
├── client.js           # Code client (logique côté navigateur)
├── serveur.js          # Serveur Node.js + WebSocket
├── francais.txt        # Dictionnaire de mots français
├── package.json        # Configuration et dépendances npm
└── README.md           # Ce fichier
```

## 🛠️ Technologies utilisées

- **Frontend** :
  - HTML5 (Canvas pour le dessin)
  - CSS3 (Design moderne et responsive)
  - JavaScript vanilla (WebSocket API)

- **Backend** :
  - Node.js
  - Express.js (serveur HTTP)
  - WebSocket (ws) (communication temps réel)

## 🌐 Fonctionnalités réseau

Le jeu supporte le multijoueur sur réseau local :
- Les joueurs sur le même réseau peuvent se connecter en utilisant l'adresse IP du serveur
- Tous les joueurs voient les mêmes lettres testées et jouent ensemble
- La liste des joueurs connectés est affichée en temps réel
- Les déconnexions sont gérées automatiquement

## 📝 Protocole de communication

Le serveur et les clients communiquent via WebSocket avec les messages suivants :

### Messages Client → Serveur
- `NEW_CLIENT [pseudo]` : Connexion d'un nouveau joueur
- `LETTER [lettre]` : Proposition d'une lettre

### Messages Serveur → Client
- `WORD_LENGTH [longueur]` : Longueur du mot à deviner
- `LETTER_GUESSED [lettre] [positions]` : Résultat d'une tentative de lettre
- `VICTORY [mot]` : Partie gagnée
- `LOOSE [mot]` : Partie perdue
- `CONNECTED [pseudo]` : Nouveau joueur connecté
- `DISCONNECTED [pseudo]` : Joueur déconnecté

## 🎨 Personnalisation

### Modifier le dictionnaire
Éditez le fichier `francais.txt` pour ajouter ou modifier les mots disponibles (un mot par ligne).

### Changer le nombre d'erreurs maximum
Dans `serveur.js`, modifiez les conditions `errorCounter >= 10` pour ajuster la difficulté.

### Personnaliser l'interface
Modifiez les styles CSS dans `index.html` pour changer l'apparence du jeu.

## 🐛 Dépannage

**Le serveur ne démarre pas** :
- Vérifiez que le port 8080 n'est pas déjà utilisé
- Assurez-vous que les dépendances sont installées (`npm install`)

**Impossible de se connecter** :
- Vérifiez que le serveur est bien démarré
- Désactivez temporairement le pare-feu pour tester
- Vérifiez l'adresse IP utilisée

**Les autres joueurs ne me voient pas** :
- Assurez-vous d'être sur le même réseau
- Vérifiez que le serveur accepte les connexions externes

## 📄 Licence

Projet éducatif - TBFAR301 - Développement web

## 👥 Auteurs

Développé dans le cadre du cours TBFAR301 - Développement web
