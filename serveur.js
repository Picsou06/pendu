const express = require('express');
const mqtt = require('mqtt');
const path = require('path');

// Création du serveur Express
const app = express();
const port = 8080;
const host = '0.0.0.0';

// Servir les fichiers statiques
app.use(express.static(__dirname));

// Route pour la page d'accueil
app.get('/', (req, res) => {
	res.sendFile(path.join(__dirname, 'index.html'));
});

// Démarrage du serveur HTTP
const server = app.listen(port, host, () => {
	console.log(`Serveur Express démarré sur http://localhost:${port}`);
	console.log(`Accessible depuis le réseau local sur http://votre-ip:${port}`);
});

// Connexion au broker MQTT
const mqttClient = mqtt.connect('mqtt://test.mosquitto.org:1883');

let clients = {};
let guessedLetters = [];
let errorCounter = 0;
let wordToGuess;

mqttClient.on('connect', () => {
	console.log('Connecté au broker MQTT');
	mqttClient.subscribe('pendu/client/#');
});

mqttClient.on('message', (topic, payload) => {
	const message = payload.toString();
	console.log(`Received message => ${message} on topic ${topic}`);
	
	if (topic.startsWith('pendu/client/')) {
		const clientId = topic.split('/')[2];
		
		if (message.startsWith('NEW_CLIENT')) {
			processNewClient(clientId, message);
		} else if (message.startsWith('LETTER')) {
			processLetter(message);
		}
	}
});

function processNewClient(clientId, message) {
	let pseudo = message.split(' ').slice(1).join(' ').trim();
	pseudo = pseudo.replace(' ', '-').substring(0, 20);
	pseudo = pseudo.replace(/[^a-zA-Z0-9-]/g, '_');
	if (!pseudo) {
		pseudo = 'Anonyme';
	}
	
	clients[clientId] = { pseudo: pseudo };
	broadcast(`CONNECTED ${pseudo}`);
	console.log(`Client ajouté : ${pseudo}`);
	
	if (wordToGuess === undefined) {
		chooseWord();
	}
	
	sendToClient(clientId, `WORD_LENGTH ${wordToGuess.length}`);
	sendGameState(clientId);
	sendConnectedUsers(clientId);
}

function processLetter(message) {
	const letter = message.split(' ')[1].toLowerCase();
	if (guessedLetters.includes(letter)) {
		return;
	}
	if (letter < 'a' || letter > 'z' || letter.length !== 1) {
		return;
	}
	
	guessedLetters.push(letter);
	var emplacements = [];
	for (let i = 0; i < wordToGuess.length; i++) {
		if (wordToGuess[i] === letter) {
			emplacements.push(i);
		}
	}
	broadcast(`LETTER_GUESSED ${letter} ` + emplacements);
	
	if (!wordToGuess.includes(letter)) {
		errorCounter++;
	}
	
	if (isWordGuessed()) {
		victory();
	} else if (errorCounter >= 10) {
		loose();
	}
}

function sendGameState(clientId) {
	for (const letter of guessedLetters) {
		var emplacements = [];
		for (let i = 0; i < wordToGuess.length; i++) {
			if (wordToGuess[i] === letter) {
				emplacements.push(i);
			}
		}
		const msg = `LETTER_GUESSED ${letter} ` + emplacements;
		sendToClient(clientId, msg.toLocaleUpperCase());
	}
}

function sendConnectedUsers(clientId) {
	for (const id in clients) {
		if (id !== clientId) {
			const pseudo = clients[id].pseudo.toLocaleUpperCase();
			sendToClient(clientId, `CONNECTED ${pseudo}`);
		}
	}
}

function resetGame() {
	errorCounter = 0;
	guessedLetters = [];
	chooseWord();
	broadcast(`WORD_LENGTH ${wordToGuess.length}`);
}

function chooseWord() {
	const fs = require('fs');
	const words = fs.readFileSync('francais.txt', 'utf-8').split('\n');
	wordToGuess = words[Math.floor(Math.random() * words.length)].trim().toLowerCase();
}

function isWordGuessed() {
	return wordToGuess.split('').every(letter => guessedLetters.includes(letter));
}

function victory() {
	broadcast("VICTORY " + wordToGuess);
	setTimeout(() => {
		resetGame();
	}, 3000);
}

function loose() {
	broadcast("LOOSE " + wordToGuess);
	setTimeout(() => {
		resetGame();
	}, 3000);
}

function broadcast(message) {
	mqttClient.publish('pendu/server', message.toUpperCase());
}

function sendToClient(clientId, message) {
	mqttClient.publish(`pendu/server/${clientId}`, message);
}