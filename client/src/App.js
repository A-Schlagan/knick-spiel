// App.js
import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import QRCode from 'react-qr-code';
import './App.css';
import ContactLink from './ContactLink';

// URL anpassen, falls nötig
const socket = io.connect("https://knick-spiel.onrender.com");

const PROMPTS = [
  "Кто? (например: грустный клоун)",
  "С кем? (например: с Бэтменом)",
  "Где? (например: в сауне)",
  "Что они делали? (например: вязали носки)",
  "Что они сказали? (например: «Но это же щекочет!»)",
  "Чем всё закончилось? (например: они поженились)"
];

// HILFSFUNKTION: User ID generieren oder aus dem Speicher holen
const getUserId = () => {
  let id = localStorage.getItem("knick_userid");
  if (!id) {
    id = "user_" + Math.random().toString(36).substr(2, 9);
    localStorage.setItem("knick_userid", id);
  }
  return id;
};

function App() {
  const [name, setName] = useState("");
  const [userId, setUserId] = useState("");
  const [game, setGame] = useState(null);
  const [input, setInput] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isJoined, setIsJoined] = useState(false);

  useEffect(() => {
    // 1. User ID initialisieren
    const storedId = getUserId();
    setUserId(storedId);

    // 2. Prüfen, ob wir schon einen Namen gespeichert haben (Auto-Reconnect)
    const storedName = localStorage.getItem("knick_username");
    if (storedName) {
      setName(storedName);
      socket.emit("join_game", { playerName: storedName, userId: storedId });
      setIsJoined(true);
    }

    // 3. Socket Listener
    socket.on("update_game", (data) => {
      setGame(data);

      if (data.state === 'PLAYING') {
        if (data.inputsReceived === 0) {
          setHasSubmitted(false);
          setInput("");
        }
      }

      if (data.state === 'LOBBY') {
        setHasSubmitted(false);
        setInput("");
      }
    });

    socket.on("game_error", (msg) => {
      alert(msg);
    });

    socket.on("kicked_notification", () => {
      // Status zurücksetzen
      setIsJoined(false);
      setGame(null);
      setName("");
      localStorage.removeItem("knick_username");
      alert("Ой! Тебя стерли.");
    });

    return () => {
      socket.off("update_game");
      socket.off("game_error");
      socket.off("kicked_notification");
    };
  }, []);

  const joinGame = () => {
    if (name) {
      localStorage.setItem("knick_username", name);
      socket.emit("join_game", { playerName: name, userId: userId });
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

  // --- ACTIONS ---

  const emergencyReset = () => {
    if (window.confirm("Обнулить? Серьёзно? Всё сотрётся. Вообще всё. Даже то, что “жалко”.!")) {
      socket.emit("reset_game");
    }
  };

  const kickPlayer = (socketId) => {
    if (window.confirm("стереть этого игрока? Никаких драм. Просто кнопка - и нет человека. ")) {
      socket.emit("kick_player", socketId);
    }
  };

  // --- COMPONENTS ---

  // Dieser Button muss VOR den return-Statements definiert sein
  const EmergencyButton = () => (
    <div style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 999 }}>
      <button
        onClick={emergencyReset}
        style={{ padding: '5px 10px', fontSize: '0.7rem', background: '#ef4444', minWidth: 'auto' }}
      >
        ⚠️ Reset
      </button>
    </div>
  );

  // --- RENDERING ---

  // 1. LOGIN SCREEN
  if (!isJoined) {
    return (
      <div className="App">
        <div className="container center">
          <h2>Дайте мне бумажку,<br />вытереть какашку<br />💩</h2>

          <div className="card">
            <p>Введи своё имя:</p>
            <input
              placeholder=". . . "
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && joinGame()}
            />
            <button onClick={joinGame}>Врывайся в игру! ✅</button>
          </div>

          <div className="qr-box">
            <QRCode value={window.location.href} size={90} bgColor="transparent"
              fgColor="#d8b4fe" />
            <p style={{ color: '#fff', margin: '5px 0 0 0' }}>Донат! 😁</p>
            <p style={{ color: '#fff', margin: '2px 0 0 0' }}>Шучу… ссылка на игру.</p>
          </div>
        </div>
        <ContactLink />
      </div>
    );
  }

  // 2. LOBBY
  if (game && game.state === 'LOBBY') {
    return (
      <div className="App">
        <EmergencyButton />

        <div className="container center">
          <h2>Ждём начала...</h2>

          <div className="player-list">
            <h3>Игроки ({game.players.length}):</h3>
            {game.players.map((p, i) => (
              <div key={i} className={`badge ${p.connected ? '' : 'disconnected'}`} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                {p.name} {p.connected ? '' : '(offline)'}
                <span
                  onClick={() => kickPlayer(p.socketId)}
                  style={{ cursor: 'pointer', color: '#ff4d4d', fontWeight: 'bold', marginLeft: '5px' }}
                  title="Kicken"
                >
                  ✕
                </span>
              </div>
            ))}
          </div>

          {game.players.length >= 2 ? (
            <button className="btn-start" onClick={startGame}>Поехали!</button>
          ) : (
            <p>Ожидаем минимум 2 игроков…</p>
          )}

          <div className="qr-box">
            <QRCode value={window.location.href} size={90} bgColor="transparent" fgColor="#d8b4fe" />
            <p style={{ color: '#fff', margin: '5px 0 0 0' }}>Донат! 😁</p>
            <p style={{ color: '#fff', margin: '2px 0 0 0' }}>Шучу… ссылка на игру.</p>
          </div>
        </div>
      </div>
    );
  }

  // 3. GAME PLAYING
  if (game && game.state === 'PLAYING') {
    const currentPrompt = PROMPTS[game.currentRound];

    return (
      <div className="App">
        <EmergencyButton />

        <div className="container center">
          <div className="progress-bar">
            Раунд {game.currentRound + 1} из {PROMPTS.length}
          </div>

          {!hasSubmitted ? (
            <div className="card">
              <h3>Вопрос:</h3>
              <h2 className="highlight">{currentPrompt}</h2>

              <textarea
                rows="4"
                placeholder="Пиши здесь..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button onClick={submitInput}>Отправить</button>
            </div>
          ) : (
            <div className="waiting-screen">
              <div className="spinner"></div>
              <h2>Ждём остальных...</h2>
              <p>{game.inputsReceived} / {game.players.length} отмучились</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 4. RESULTS
  if (game && game.state === 'RESULTS') {
    return (
      <div className="App">
        <EmergencyButton />

        <div className="container">
          <h1>Истории:</h1>
          <div className="stories-grid">
            {game.stories.map((story, i) => (
              <div key={i} className="story-card">
                <h3>История #{i + 1}</h3>
                <div className="story-content">
                  {story.parts.map((part, idx) => (
                    <div key={idx} className="story-line">
                      <span className="story-label">{part.prompt}: </span>
                      <span className="story-text">{part.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button className="btn-start" onClick={emergencyReset}>Начать новый раунд</button>
        </div>
      </div>
    );
  }

  return <div className="App"><div className="spinner"></div></div>;
}

export default App;