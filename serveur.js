const express = require('express');
const WebSocket = require('ws');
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

// Création du serveur WebSocket attaché au serveur HTTP
const wss = new WebSocket.Server({ server });

let clients = [];
let guessedLetters = [];
let guessedWords = [];
let errorCounter = 0;
let wordToGuess;

// Lorsqu'un client se connecte on reçoit un événement 'connection'
wss.on('connection', ws => {
	// Lorsqu'il nous envoie un message on reçoit un événement message ainsi que le message !
	ws.on('message', message => {
		console.log(`Received message => ${message}`);
		if (message.startsWith('NEW_CLIENT')) {
			let pseudo = message.split(' ').slice(1).join(' ').trim();
			pseudo = pseudo.replace(' ', '-').substring(0, 20);
			pseudo = pseudo.replace(/[^a-zA-Z0-9-]/g, '_');
			if (pseudo) {
				ws.pseudo = pseudo;
			} else {
				ws.pseudo = 'Anonyme';
			}
			clients.push(ws);
			broadcast(`CONNECTED ${ws.pseudo}`);
			console.log(`Client ajouté : ${ws.pseudo}`);
			if (wordToGuess === undefined) {
				chooseWord();
			}
			ws.send(`WORD_LENGTH ${wordToGuess.length}`);
			for (const letter of guessedLetters) {
				var emplacements = [];
				for (let i = 0; i < wordToGuess.length; i++) {
					if (wordToGuess[i] === letter) {
						emplacements.push(i);
					}
				}
				ws.send((`LETTER_GUESSED ${letter} ` + emplacements).toLocaleUpperCase());
			}
			for (const guess of guessedWords) {
				ws.send((`WORD_GUESSED ${guess} ` + (guess === wordToGuess)).toLocaleUpperCase());
			}
			for (const user of clients) {
				if (user !== ws) {
					ws.send(`CONNECTED ${user.pseudo.toLocaleUpperCase()}`);
				}
			}
		} else if (message.startsWith('LETTER')) {
			const letter = message.split(' ')[1].toLowerCase();
			if (guessedLetters.includes(letter) || (letter >= 'a' && letter <= 'z' && letter.length !== 1)) {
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
		} else if (message.startsWith('GUESS')) {
			const guess = message.split(' ')[1].toLowerCase();
			if (guessedWords.includes(guess)) {
				return;
			}
			guessedWords.push(guess);
			broadcast(`WORD_GUESSED ${guess} ` + (guess === wordToGuess));
			if (guess !== wordToGuess) {
				errorCounter++;
			} else {
				victory();
			}
			if (errorCounter >= 10) {
				loose();
			}
		}
	});
});

function resetGame() {
	errorCounter = 0;
	guessedLetters = [];
	guessedWords = [];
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
	clients.forEach(client => {
		if (client.readyState === WebSocket.OPEN) {
			client.send(message.toUpperCase());
		} else {
			clients = clients.filter(c => c !== client);
			broadcast(`DISCONNECTED ${client.pseudo}`);
		}
	});
}

function checkClientConnections() {
	clients = clients.filter(client => {
		if (client.readyState !== WebSocket.OPEN) {
			broadcast(`DISCONNECTED ${client.pseudo}`);
			return false;
		}
		return true;
	});
}

setInterval(checkClientConnections, 1000);