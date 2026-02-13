//index.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "https://knick-spiel.vercel.app/",
    methods: ["GET", "POST"]
  }
});

const PROMPTS = [
  "Кто?",
  "С кем?",
  "Где?",
  "Что делали?",
  "Что сказали?",
  "Чем всё закончилось?"
];

let gameState = {
  players: [],
  state: 'LOBBY', 
  stories: [], 
  currentRound: 0,
  inputsReceived: 0
};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.emit('update_game', gameState);

  socket.on('join_game', (playerName) => {
    const existingPlayer = gameState.players.find(p => p.id === socket.id);
    
    if (!existingPlayer) {
      gameState.players.push({ id: socket.id, name: playerName });
    } else {
      existingPlayer.name = playerName;
    }
    
    io.emit('update_game', gameState);
  });

  // 2. Spiel starten
  socket.on('start_game', () => {
    if (gameState.players.length >= 2) { 
      gameState.state = 'PLAYING';
      gameState.currentRound = 0;
      gameState.inputsReceived = 0;
      
      // Geschichten initialisieren (so viele wie Spieler)
      gameState.stories = gameState.players.map((_, index) => ({
        id: index,
        parts: []
      }));

      io.emit('update_game', gameState);
    }
  });

  // 3. Antwort empfangen
  socket.on('submit_input', ({ text }) => {
    const playerIndex = gameState.players.findIndex(p => p.id === socket.id);
    if (playerIndex === -1) return;

    const storyIndex = (playerIndex + gameState.currentRound) % gameState.players.length;

    gameState.stories[storyIndex].parts.push({
      prompt: PROMPTS[gameState.currentRound],
      text: text,
      author: gameState.players[playerIndex].name
    });

    gameState.inputsReceived++;

    // Haben alle geantwortet?
    if (gameState.inputsReceived >= gameState.players.length) {
      gameState.inputsReceived = 0;
      gameState.currentRound++;

      // Spiel vorbei?
      if (gameState.currentRound >= PROMPTS.length) {
        gameState.state = 'RESULTS';
      }

      setTimeout(() => {
        io.emit('update_game', gameState);
      }, 1000);
    } else {
      io.emit('update_game', gameState);
    }
  });

  // 4. Reset (Neues Spiel)
  socket.on('reset_game', () => {
    gameState.state = 'LOBBY';
    gameState.currentRound = 0;
    gameState.inputsReceived = 0;
    gameState.stories = [];

    io.emit('update_game', gameState);
  });

  socket.on('disconnect', () => {

    if (gameState.state === 'LOBBY') {
      gameState.players = gameState.players.filter(p => p.id !== socket.id);
      io.emit('update_game', gameState);
    }
    console.log('User disconnected', socket.id);
  });
});

const PORT = process.env.PORT || 3001; 
server.listen(PORT, () => {
  console.log(`SERVER RUNNING ON PORT ${PORT}`);
});