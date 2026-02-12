const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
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

const games = {};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Raum erstellen / beitreten
  socket.on('join_room', (roomCode, playerName) => {
    socket.join(roomCode);
    
    if (!games[roomCode]) {
      games[roomCode] = {
        players: [],
        state: 'LOBBY', // LOBBY, PLAYING, RESULTS
        stories: [], // Array von Geschichten
        currentRound: 0,
        inputsReceived: 0
      };
    }

    const game = games[roomCode];
    // Spieler hinzufügen
    game.players.push({ id: socket.id, name: playerName });
    
    // Update an alle im Raum
    io.to(roomCode).emit('update_game', game);
  });

  // Spiel starten
  socket.on('start_game', (roomCode) => {
    const game = games[roomCode];
    if (game && game.players.length >= 2) { // Zum Testen reichen 2, später 5
      game.state = 'PLAYING';
      game.currentRound = 0;
      
      // Für jeden Spieler wird eine Geschichte initialisiert
      game.stories = game.players.map((_, index) => ({
        id: index,
        parts: [] // Hier kommen die Antworten rein
      }));

      io.to(roomCode).emit('update_game', game);
    }
  });

  // Antwort senden
  socket.on('submit_input', ({ roomCode, text }) => {
    const game = games[roomCode];
    if (!game) return;

    // Finde heraus, welche Geschichte dieser Spieler gerade bearbeitet
    // Logik: Story Index rotiert basierend auf Spieler Index und Runde
    const playerIndex = game.players.findIndex(p => p.id === socket.id);
    const storyIndex = (playerIndex + game.currentRound) % game.players.length;

    // Antwort speichern
    game.stories[storyIndex].parts.push({
      prompt: PROMPTS[game.currentRound],
      text: text,
      author: game.players[playerIndex].name
    });

    game.inputsReceived++;

    // Prüfen, ob alle geantwortet haben
    if (game.inputsReceived >= game.players.length) {
      game.inputsReceived = 0;
      game.currentRound++;

      // Spiel zu Ende?
      if (game.currentRound >= PROMPTS.length) {
        game.state = 'RESULTS';
      }

      // Kurze Pause simulieren, dann Update senden
      setTimeout(() => {
        io.to(roomCode).emit('update_game', game);
      }, 1000); // 1 Sekunde Pause für Spannung
    } else {
      // Nur Status-Update (z.B. "3/5 fertig")
      io.to(roomCode).emit('update_game', game);
    }
  });

  socket.on('disconnect', () => {
    // Hier müsste man Cleanup-Logik einbauen (User entfernen, Spiel abbrechen etc.)
    console.log('User disconnected', socket.id);
  });
});

server.listen(3001, () => {
  console.log('SERVER RUNNING ON PORT 3001');
});