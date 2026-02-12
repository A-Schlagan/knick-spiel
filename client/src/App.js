import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import QRCode from 'react-qr-code';
import './App.css';

const socket = io.connect("https://knick-spiel.onrender.com");

const PROMPTS = [
  "Wer? (z.B. Ein trauriger Clown)",
  "Mit wem? (z.B. mit Batman)",
  "Wo? (z.B. in der Sauna)",
  "Was haben sie gemacht? (z.B. Socken gestrickt)",
  "Was haben sie gesagt? (z.B. 'Das juckt aber!')",
  "Wie hat es geendet? (z.B. Sie haben geheiratet)"
];

function App() {
  const [room, setRoom] = useState("");
  const [name, setName] = useState("");
  const [game, setGame] = useState(null);
  const [input, setInput] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isJoined, setIsJoined] = useState(false);

  useEffect(() => {
    socket.on("update_game", (data) => {
      setGame(data);
      if (data.state === 'PLAYING') {
        // Reset für die neue Runde
        // Wir prüfen, ob die Runde sich erhöht hat
        setHasSubmitted(false);
        setInput("");
      }
    });
  }, []);

  const joinRoom = () => {
    if (name && room) {
      socket.emit("join_room", room, name);
      setIsJoined(true);
    }
  };

  const startGame = () => {
    socket.emit("start_game", room);
  };

  const submitInput = () => {
    if (input.trim() !== "") {
      socket.emit("submit_input", { roomCode: room, text: input });
      setHasSubmitted(true);
    }
  };

  // --- RENDERING ---

  // 1. LOGIN SCREEN
  if (!isJoined) {
    return (
      <div className="container center">
        <h1> Nonsense</h1>
        <div className="card">
          <input 
            placeholder="Dein Name" 
            onChange={(e) => setName(e.target.value)} 
          />
          <input 
            placeholder="Raum Code (z.B. 1234)" 
            onChange={(e) => setRoom(e.target.value)} 
          />
          <button onClick={joinRoom}>Beitreten</button>
        </div>
      </div>
    );
  }

  // 2. LOBBY
  if (game && game.state === 'LOBBY') {
    return (
      <div className="container center">
        <h2>Raum: {room}</h2>
        <div className="qr-box">
          <QRCode value={window.location.href} size={128} />
          <p>https://moody-frogs-leave.loca.lt</p>
        </div>
        
        <div className="player-list">
          <h3>Spieler ({game.players.length}):</h3>
          {game.players.map((p, i) => <div key={i} className="badge">{p.name}</div>)}
        </div>

        {game.players.length >= 2 ? (
          <button className="btn-start" onClick={startGame}>Spiel starten!</button>
        ) : (
          <p>Warte auf mehr Spieler...</p>
        )}
      </div>
    );
  }

  // 3. GAME PLAYING
  if (game && game.state === 'PLAYING') {
    const currentPrompt = PROMPTS[game.currentRound];
    
    return (
      <div className="container center">
        <div className="progress-bar">
          Runde {game.currentRound + 1} von {PROMPTS.length}
        </div>

        {!hasSubmitted ? (
          <div className="card">
            <h3>Die Frage:</h3>
            <h2 className="highlight">{currentPrompt}</h2>
            
            <textarea
              rows="4"
              placeholder="Schreibe hier deine Antwort..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button onClick={submitInput}>Absenden</button>
          </div>
        ) : (
          <div className="waiting-screen">
            <div className="spinner">⏳</div>
            <h2>Warten auf die anderen...</h2>
            <p>{game.inputsReceived} / {game.players.length} fertig</p>
          </div>
        )}
      </div>
    );
  }

  // 4. RESULTS
  if (game && game.state === 'RESULTS') {
    return (
      <div className="container">
        <h1>🎉 Die Geschichten 🎉</h1>
        <div className="stories-grid">
          {game.stories.map((story, i) => (
            <div key={i} className="story-card">
              <h3>Geschichte #{i + 1}</h3>
              <p>
                {story.parts.map((part, idx) => (
                  <span key={idx}>
                    <strong>{part.prompt.split(' ')[0]}</strong> {part.text} 
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
        <button onClick={() => window.location.reload()}>Neue Runde</button>
      </div>
    );
  }

  return <div>Lade...</div>;
}

export default App;