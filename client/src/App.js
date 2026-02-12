import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import QRCode from 'react-qr-code';
import './App.css';

const socket = io.connect("https://knick-spiel.onrender.com"); 

const PROMPTS = [
  "Кто? (например: грустный клоун)",
  "С кем? (например: с Бэтменом)",
  "Где? (например: в сауне)",
  "Что они делали? (например: вязали носки)",
  "Что они сказали? (например: «Но это же щекочет!»)",
  "Чем всё закончилось? (например: они поженились)"
];

function App() {
  const [name, setName] = useState("");
  const [game, setGame] = useState(null);
  const [input, setInput] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isJoined, setIsJoined] = useState(false);

  useEffect(() => {
    socket.on("update_game", (data) => {
      setGame(data);
      
      // Wenn eine neue Runde beginnt, Input leeren
      if (data.state === 'PLAYING') {
        // Kleiner Hack: Wir resetten nur, wenn wir noch nicht submitted haben für die *neue* Runde
        // Aber hier einfachheitshalber:
        if (data.inputsReceived === 0) {
             setHasSubmitted(false);
             setInput("");
        }
      }
      
      // Falls das Spiel resetet wurde (Lobby), auch lokal resetten
      if (data.state === 'LOBBY') {
          setHasSubmitted(false);
          setInput("");
      }
    });
  }, []);

  const joinGame = () => {
    if (name) {
      socket.emit("join_game", name); 
      setIsJoined(true);
    }
  };

  const startGame = () => {
    socket.emit("start_game");
  };

  const submitInput = () => {
    if (input.trim() !== "") {
      socket.emit("submit_input", { text: input }); 
      setHasSubmitted(true);
    }
  };
  
  const resetGame = () => {
      socket.emit("reset_game");
  };

  // --- RENDERING ---

  // 1. LOGIN SCREEN
  if (!isJoined) {
    return (
      <div className="container center">
        <h1> Дайте мне бумажку, вытереть какашку 💩 </h1>
        <div className="card">
          <p>Введи своё имя!</p>
          <input 
            placeholder="Dein Name" 
            onChange={(e) => setName(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && joinGame()}
          />
          <button onClick={joinGame}>Врывайся в игру! ✅</button>
        </div>
      </div>
    );
  }

  // 2. LOBBY
  if (game && game.state === 'LOBBY') {
    return (
      <div className="container center">
        <h2>Ждём начала…...</h2>
        <div className="qr-box">
          {/* QR Code zeigt einfach auf die aktuelle Seite */}
          <QRCode value={window.location.href} size={128} />
          <p>Донат! 😁</p>
        </div>
        
        <div className="player-list">
          <h3>Игрок ({game.players.length}):</h3>
          {game.players.map((p, i) => <div key={i} className="badge">{p.name}</div>)}
        </div>

        {game.players.length >= 2 ? (
          <button className="btn-start" onClick={startGame}>Поехали!</button>
        ) : (
          <p>Ожидаем минимум 2 игроков…</p>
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
          Раунд {game.currentRound + 1} von {PROMPTS.length}
        </div>

        {!hasSubmitted ? (
          <div className="card">
            <h3>Вопрос:</h3>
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
            <h2>Ждём остальных...</h2>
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
        <h1>🎉 Истории 🎉</h1>
        <div className="stories-grid">
          {game.stories.map((story, i) => (
            <div key={i} className="story-card">
              <h3>История #{i + 1}</h3>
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
        <button onClick={resetGame}>Начать новый раунд</button>
      </div>
    );
  }

  return <div>Соединение с сервером…...</div>;
}

export default App;