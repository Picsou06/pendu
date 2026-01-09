# Migration de WebSocket vers MQTT

## 📋 Résumé des modifications

Ce document explique les changements effectués pour migrer le jeu du pendu de WebSocket vers MQTT.

## 🔄 Changements effectués

### 1. **package.json**
- Remplacement de la dépendance `ws` par `mqtt`
- Nouvelle version : `mqtt ^5.3.0`

### 2. **serveur.js**
**Avant :** Utilisait WebSocket Server (ws)
**Après :** Se connecte à un broker MQTT public

#### Changements principaux :
- Connexion au broker MQTT : `mqtt://test.mosquitto.org:1883`
- Souscription au topic : `pendu/client/#` (reçoit tous les messages des clients)
- Les clients sont maintenant identifiés par leur `clientId` unique
- Structure de données : `clients` est devenu un objet au lieu d'un tableau
- Nouvelles fonctions :
  - `processNewClient()` : traite la connexion d'un nouveau client
  - `processLetter()` : traite une tentative de lettre
  - `sendGameState()` : envoie l'état actuel du jeu à un nouveau client
  - `sendConnectedUsers()` : envoie la liste des joueurs connectés
  - `sendToClient()` : envoie un message à un client spécifique
- `broadcast()` : publie maintenant sur le topic `pendu/server`

### 3. **client.js**
**Avant :** Utilisait WebSocket API du navigateur
**Après :** Utilise la bibliothèque MQTT.js

#### Changements principaux :
- Génération d'un `clientId` unique : `pendu_` + identifiant aléatoire
- Connexion au broker via WebSocket : `ws://test.mosquitto.org:8080/mqtt`
- Souscription à deux topics :
  - `pendu/server` : messages broadcast pour tous
  - `pendu/server/{clientId}` : messages personnels
- Publication des messages sur : `pendu/client/{clientId}`
- Refactorisation des handlers :
  - `processLetterGuessed()` : traite une lettre devinée
  - `processLoose()` : traite une défaite
  - `processVictory()` : traite une victoire

### 4. **index.html**
- Ajout du script CDN pour MQTT.js : `https://unpkg.com/mqtt/dist/mqtt.min.js`
- Chargé avant `client.js` pour garantir la disponibilité de la bibliothèque

### 5. **README.md**
- Mise à jour de la description pour mentionner MQTT au lieu de WebSocket
- Ajout d'informations sur le broker MQTT public utilisé
- Mise à jour de la section "Protocole de communication" avec les topics MQTT
- Mise à jour de la section "Technologies utilisées"

## 🌐 Architecture MQTT

### Topics utilisés :

```
pendu/client/{clientId}  →  Messages du client vers le serveur
pendu/server             →  Messages broadcast du serveur
pendu/server/{clientId}  →  Messages personnels du serveur vers un client
```

### Flux de communication :

1. **Connexion d'un client :**
   - Le client génère un `clientId` unique
   - Se connecte au broker MQTT
   - S'abonne à `pendu/server` et `pendu/server/{clientId}`
   - Publie `NEW_CLIENT [pseudo]` sur `pendu/client/{clientId}`

2. **Tentative de lettre :**
   - Le client publie `LETTER [lettre]` sur `pendu/client/{clientId}`
   - Le serveur reçoit, traite et broadcast `LETTER_GUESSED` sur `pendu/server`

3. **Fin de partie :**
   - Le serveur broadcast `VICTORY` ou `LOOSE` sur `pendu/server`
   - Tous les clients reçoivent le message simultanément

## 🚀 Avantages de MQTT

1. **Découplage** : Le serveur et les clients ne maintiennent pas de connexions directes
2. **Scalabilité** : Le broker MQTT gère la distribution des messages
3. **Flexibilité** : Possibilité d'ajouter facilement de nouveaux types de messages
4. **Quality of Service** : MQTT offre différents niveaux de garantie de livraison
5. **Portée mondiale** : Utilisation d'un broker public permet le jeu à distance

## ⚠️ Points d'attention

1. **Broker public** : `test.mosquitto.org` est un broker de test
   - Pour la production, utilisez un broker privé ou dédié
   
2. **Sécurité** : 
   - Pas d'authentification dans cette version
   - Les messages ne sont pas chiffrés (utiliser MQTTS pour la production)

3. **Gestion des déconnexions** :
   - La version actuelle ne gère pas explicitement les déconnexions
   - À améliorer avec les "Last Will and Testament" de MQTT

## 🔧 Pour utiliser un broker MQTT local

Si vous souhaitez utiliser votre propre broker MQTT :

1. Installez Mosquitto : https://mosquitto.org/download/
2. Lancez le broker : `mosquitto -v`
3. Modifiez `serveur.js` :
   ```javascript
   const mqttClient = mqtt.connect('mqtt://localhost:1883');
   ```
4. Modifiez `client.js` :
   ```javascript
   const connection = mqtt.connect('ws://localhost:9001');
   ```
5. Configurez Mosquitto pour accepter les connexions WebSocket sur le port 9001

## 📝 Tests à effectuer

- ✅ Connexion de plusieurs joueurs simultanés
- ✅ Synchronisation des lettres testées entre tous les joueurs
- ✅ Gestion des victoires et défaites
- ✅ Liste des joueurs connectés
- ⏳ Déconnexion/reconnexion des joueurs
- ⏳ Performance avec un grand nombre de joueurs
