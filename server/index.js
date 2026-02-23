// index.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.get('/ping', (req, res) => res.send('Game is alive!'));

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

// Die Fragen für das Knick-Spiel
const PROMPTS = [
  "Когда?",
  "Кто?",
  "С кем?",
  "Где?",
  "Что делали?",
  "чтобы...",
  "В итоге?"
];

// Der zentrale Spielzustand
let gameState = {
  players: [],      //  { userId, socketId, name, connected }
  state: 'LOBBY',   // 'LOBBY', 'PLAYING', 'RESULTS'
  stories: [],      
  currentRound: 0,  
  inputsReceived: 0 
};

io.on('connection', (socket) => {
  console.log('Verbindung aufgebaut:', socket.id);

  socket.on('kick_player', (targetSocketId) => {
    console.log('Kick player:', targetSocketId);
    io.to(targetSocketId).emit('kicked_notification');
    gameState.players = gameState.players.filter(p => p.socketId !== targetSocketId);
    
    io.emit('update_game', gameState);
  });

  socket.on('reset_game', () => {
    gameState.state = 'LOBBY';
    gameState.currentRound = 0;
    gameState.inputsReceived = 0;
    gameState.stories = [];
    gameState.players = gameState.players.filter(p => p.connected);
    io.emit('update_game', gameState);
  });

  socket.on('join_game', (data) => {
    
    let playerName = typeof data === 'string' ? data : data.playerName;
    let userId = (typeof data === 'object' && data.userId) ? data.userId : socket.id;
    let existingPlayerIndex = gameState.players.findIndex(p => p.userId === userId);

    if (existingPlayerIndex !== -1) {
      // SPIELER KOMMT ZURÜCK (Reconnect)
      console.log(`Spieler ${playerName} (ID: ${userId}) ist zurückgekehrt.`);
      gameState.players[existingPlayerIndex].socketId = socket.id;
      gameState.players[existingPlayerIndex].connected = true;
      gameState.players[existingPlayerIndex].name = playerName; 
    } else {
      // NEUER SPIELER
      if (gameState.state === 'LOBBY') {
        gameState.players.push({
          userId: userId,
          socketId: socket.id,
          name: playerName,
          connected: true
        });
      } else {
        socket.emit('game_error', 'Ты опоздал, сладкий. Игра уже идёт - Подожди следующую, вдруг повезёт.');
        return;
      }
    }
    
    io.emit('update_game', gameState);
  });

  // 2. Spiel starten
  socket.on('start_game', () => {
    if (gameState.players.length >= 2 && gameState.state === 'LOBBY') { 
      gameState.state = 'PLAYING';
      gameState.currentRound = 0;
      gameState.inputsReceived = 0;
      
      gameState.stories = gameState.players.map((_, index) => ({
        id: index,
        parts: []
      }));

      io.emit('update_game', gameState);
    }
  });

  // 3. Antwort empfangen
  socket.on('submit_input', ({ text }) => {
    const playerIndex = gameState.players.findIndex(p => p.socketId === socket.id);
    
    if (playerIndex === -1) {
      console.log('Input von unbekanntem Socket ignoriert:', socket.id);
      return;
    }
    // Berechnung, zu welcher Story der Beitrag gehört (Rotation)
    const storyIndex = (playerIndex + gameState.currentRound) % gameState.players.length;

    // Verhindert den Absturz 
    if (!gameState.stories || !gameState.stories[storyIndex]) {
      console.error(`FEHLER: Story Index ${storyIndex} nicht gefunden! Wahrscheinlich Server-Neustart.`);
      socket.emit('game_error', 'Сервер всё забыл. Да-да, как твой бывший после пятницы. Обнови страницу или начни заново.');
      return;
    }

    if (gameState.stories[storyIndex].parts.length > gameState.currentRound) {
        return; 
    }

    // Text speichern
    gameState.stories[storyIndex].parts.push({
      prompt: PROMPTS[gameState.currentRound] || "Кто-то загадочный…",
      text: text,
      author: gameState.players[playerIndex].name
    });

    gameState.inputsReceived++;

    if (gameState.inputsReceived >= gameState.players.length) {
      
      gameState.inputsReceived = 0;
      gameState.currentRound++;

      if (gameState.currentRound >= PROMPTS.length) {
        gameState.state = 'RESULTS';
      }

      setTimeout(() => {
        io.emit('update_game', gameState);
      }, 300);
    } else {
      io.emit('update_game', gameState);
    }
  });

  // 5. Verbindungsabbruch
  socket.on('disconnect', () => {
    console.log('Verbindung getrennt:', socket.id);

    const player = gameState.players.find(p => p.socketId === socket.id);

    if (player) {
      player.connected = false; 
      
      if (gameState.state === 'LOBBY') {
        gameState.players = gameState.players.filter(p => p.socketId !== socket.id);
      }

      io.emit('update_game', gameState);
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Сервер работает. Не сглазь! ${PORT}`);
});