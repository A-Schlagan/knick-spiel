const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

// Erlaube Zugriff von überall (für Render/Vercel wichtig)
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PROMPTS = [
  "Wer?",
  "Mit wem?",
  "Wo?",
  "Was haben sie gemacht?",
  "Was haben sie gesagt?",
  "Wie hat es geendet?"
];

// --- GLOBALE SPIELVARIIABLE (Nur ein Spiel für alle) ---
let gameState = {
  players: [],
  state: 'LOBBY', // LOBBY, PLAYING, RESULTS
  stories: [], 
  currentRound: 0,
  inputsReceived: 0
};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Wenn sich jemand verbindet, schicken wir ihm direkt den aktuellen Stand
  socket.emit('update_game', gameState);

  // 1. Spieler tritt bei
  socket.on('join_game', (playerName) => {
    // Prüfen, ob Spieler schon drin ist (um Doppelungen zu vermeiden)
    const existingPlayer = gameState.players.find(p => p.id === socket.id);
    
    if (!existingPlayer) {
      gameState.players.push({ id: socket.id, name: playerName });
    } else {
      // Name aktualisieren falls geändert
      existingPlayer.name = playerName;
    }
    
    // Update an ALLE senden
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
    // Finde heraus, wer gesendet hat
    const playerIndex = gameState.players.findIndex(p => p.id === socket.id);
    if (playerIndex === -1) return;

    // Logik: Wer schreibt an welcher Geschichte?
    const storyIndex = (playerIndex + gameState.currentRound) % gameState.players.length;

    // Antwort speichern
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

      // Kurze Pause, dann nächste Runde
      setTimeout(() => {
        io.emit('update_game', gameState);
      }, 1000);
    } else {
      // Nur Status-Update
      io.emit('update_game', gameState);
    }
  });

  // 4. Reset (Neues Spiel)
  socket.on('reset_game', () => {
    gameState.state = 'LOBBY';
    gameState.currentRound = 0;
    gameState.inputsReceived = 0;
    gameState.stories = [];
    // Spieler bleiben drin!
    io.emit('update_game', gameState);
  });

  socket.on('disconnect', () => {
    // Optional: Spieler entfernen, wenn er geht (nur in der Lobby)
    if (gameState.state === 'LOBBY') {
      gameState.players = gameState.players.filter(p => p.id !== socket.id);
      io.emit('update_game', gameState);
    }
    console.log('User disconnected', socket.id);
  });
});

server.listen(3001, () => {
  console.log('GLOBAL SERVER RUNNING ON PORT 3001');
});