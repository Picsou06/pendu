// On se connecte au serveur - To be completed

// Utilise l'hôte actuel (localhost ou IP du réseau local)
const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
const wsHost = window.location.hostname;
const wsPort = window.location.port || '8080';
const connection = new WebSocket(`${wsProtocol}//${wsHost}:${wsPort}`);
let word;
let errors = 0;
let testedLetters = [];
let errorLetters = [];

connection.onopen = () => {
	checkSavedUsername();
};

connection.onclose = () => {
	console.error('disconnected');
	window.location.reload();
};

connection.onerror = error => {
	console.error('failed to connect', error);
	window.location.reload();
};

connection.onmessage = message => {
	var parts = message.data.split(' ');
	if (parts[0] === 'WORD_LENGTH') {
		resetGame();
		setWordLength(parseInt(parts[1]));
		createAlphabetButtons();
	} else if (parts[0] === 'LETTER_GUESSED') {
		const letter = parts[1];
		testedLetters.push(letter);
		disableLetterButton(letter);
		if (parts[2] == "") {
			errorLetters.push(letter);
			updateErrorsDisplay();
			updateTestedErrorLettersDisplay();
			return;
		}
		const positions = parts[2].split(',').map(pos => parseInt(pos));
		updateWordDisplay(letter, positions);
	} else if (parts[0] === 'LOOSE') {
		const fullWord = parts[1];
		const wordLengthDiv = document.querySelector('#mot');
		word = fullWord.split('').join(' ');
		wordLengthDiv.textContent = word;
		disableAllLetters();
		showGameMessage('PERDU !', 'defeat');
	} else if (parts[0] === 'WORD_GUESSED') {
		testedLetters.push(parts[1]);
		updateTestedErrorLettersDisplay();
		if (parts[2] == "FALSE") {
			updateErrorsDisplay();
		}
	} else if (parts[0] === 'VICTORY') {
		disableAllLetters();
		showGameMessage('GAGNÉ !', 'victory');
	} else if (parts[0] === 'CONNECTED') {
		addUser(parts[1]);
	} else if (parts[0] === 'DISCONNECTED') {
		removeUser(parts[1]);
	}
};

function addUser(username) {
	const usersDiv = document.querySelector('#joueurs');
	const userDiv = document.createElement('div');
	userDiv.textContent = username;
	usersDiv.appendChild(userDiv);
}

function removeUser(username) {
	const usersDiv = document.querySelector('#joueurs');
	const userDivs = usersDiv.children;
	for (const userDiv of userDivs) {
		if (userDiv.textContent === username) {
			usersDiv.removeChild(userDiv);
			break;
		}
	}
}

function setWordLength(length) {
	const wordLengthDiv = document.querySelector('#mot');
	word = '_'.repeat(length).split('').join(' ');
	wordLengthDiv.textContent = word;
	errors = 0;
}

function updateWordDisplay(letter, positions) {
	const wordLengthDiv = document.querySelector('#mot');
	for (const pos of positions) {
		const indexInDisplay = pos * 2;
		word = word.substring(0, indexInDisplay) + letter + word.substring(indexInDisplay + 1);
	}
	wordLengthDiv.textContent = word;
}

function updateErrorsDisplay() {
	errors += 1;
	drawHangman();
}

function updateTestedErrorLettersDisplay() {
	const testedDiv = document.querySelector('#teste');
	testedDiv.innerHTML = '';
	for (const letter of errorLetters) {
		const letterSpan = document.createElement('span');
		letterSpan.className = 'tested-letter';
		letterSpan.textContent = letter;
		testedDiv.appendChild(letterSpan);
	}
}

function resetGame() {
	testedLetters = [];
	errorLetters = [];
	updateTestedErrorLettersDisplay();
	errors = -1;
	updateErrorsDisplay();
	drawHangman();
	setWordLength(0);
}

function createAlphabetButtons() {
	const alphabetsDiv = document.querySelector('#alphabets');
	alphabetsDiv.innerHTML = '';
	const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
	for (const letter of alphabet) {
		const button = document.createElement('button');
		button.classList.add('letter-button');
		button.id = 'letter-' + letter;
		button.textContent = letter;
		button.addEventListener('click', () => {
			connection.send('LETTER ' + letter);
		});
		alphabetsDiv.appendChild(button);
	}
}

function drawHangman() {
	const canvas = document.getElementById('pendu');
	const ctx = canvas.getContext('2d');
	canvas.width = canvas.offsetWidth;
	canvas.height = canvas.offsetHeight;
	const scale = Math.min(canvas.width / 300, canvas.height / 200);
	const offsetX = (canvas.width - 300 * scale) / 2;
	const offsetY = (canvas.height - 200 * scale) / 2;
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	ctx.lineWidth = 2;
	
	// Base
	if (errors >= 1) {
		ctx.beginPath();
		ctx.moveTo(offsetX + 50 * scale, offsetY + 180 * scale);
		ctx.lineTo(offsetX + 150 * scale, offsetY + 180 * scale);
		ctx.stroke();
	}
	// Vertical pole
	if (errors >= 2) {
		ctx.beginPath();
		ctx.moveTo(offsetX + 100 * scale, offsetY + 180 * scale);
		ctx.lineTo(offsetX + 100 * scale, offsetY + 20 * scale);
		ctx.stroke();
	}
	// Top pole
	if (errors >= 3) {
		ctx.beginPath();
		ctx.moveTo(offsetX + 100 * scale, offsetY + 20 * scale);
		ctx.lineTo(offsetX + 200 * scale, offsetY + 20 * scale);
		ctx.stroke();
	}
	// Rope
	if (errors >= 4) {
		ctx.beginPath();
		ctx.moveTo(offsetX + 200 * scale, offsetY + 20 * scale);
		ctx.lineTo(offsetX + 200 * scale, offsetY + 40 * scale);
		ctx.stroke();
	}
	// Head
	if (errors >= 5) {
		ctx.beginPath();
		ctx.arc(offsetX + 200 * scale, offsetY + 60 * scale, 20 * scale, 0, Math.PI * 2);
		ctx.stroke();
	}
	// Body
	if (errors >= 6) {
		ctx.beginPath();
		ctx.moveTo(offsetX + 200 * scale, offsetY + 80 * scale);
		ctx.lineTo(offsetX + 200 * scale, offsetY + 130 * scale);
		ctx.stroke();
	}
	// Left Arm
	if (errors >= 7) {
		ctx.beginPath();
		ctx.moveTo(offsetX + 200 * scale, offsetY + 95 * scale);
		ctx.lineTo(offsetX + 170 * scale, offsetY + 115 * scale);
		ctx.stroke();
	}
	// Right Arm
	if (errors >= 8) {
		ctx.beginPath();
		ctx.moveTo(offsetX + 200 * scale, offsetY + 95 * scale);
		ctx.lineTo(offsetX + 230 * scale, offsetY + 115 * scale);
		ctx.stroke();
	}
	// Left Leg
	if (errors >= 9) {
		ctx.beginPath();
		ctx.moveTo(offsetX + 200 * scale, offsetY + 130 * scale);
		ctx.lineTo(offsetX + 170 * scale, offsetY + 165 * scale);
		ctx.stroke();
	}
	// Right Leg
	if (errors >= 10) {
		ctx.beginPath();
		ctx.moveTo(offsetX + 200 * scale, offsetY + 130 * scale);
		ctx.lineTo(offsetX + 230 * scale, offsetY + 165 * scale);
		ctx.stroke();
	}
}

function disableLetterButton(letter) {
	const button = document.querySelector('#letter-' + letter);
	if (button) {
		button.disabled = true;
	}
}

function disableAllLetters() {
	const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
	for (const letter of alphabet) {
		disableLetterButton(letter);
	}
}

function showGameMessage(text, type) {
	const messageDiv = document.querySelector('#game-message');
	messageDiv.textContent = text;
	messageDiv.className = type;
	messageDiv.style.display = 'block';
	setTimeout(() => {
		messageDiv.style.display = 'none';
	}, 3000);
}

function checkSavedUsername() {
	const savedUsername = localStorage.getItem('hangman_username');
	if (savedUsername) {
		connection.send('NEW_CLIENT ' + savedUsername);
		document.getElementById('login').style.display = 'none';
		document.querySelector('.game').style.display = 'flex';
	}
}

function saveUsername(username) {
	localStorage.setItem('hangman_username', username);
}

const loginForm = document.getElementById('login-form');
loginForm.addEventListener('submit', event => {
	event.preventDefault();
	const usernameInput = document.getElementById('username');
	const username = usernameInput.value.trim();
	if (username) {
		saveUsername(username);
		connection.send('NEW_CLIENT ' + username);
		document.getElementById('login').style.display = 'none';
		document.querySelector('.game').style.display = 'flex';
	}
});