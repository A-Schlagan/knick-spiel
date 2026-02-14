// App.js
import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import QRCode from 'react-qr-code';
import Swal from 'sweetalert2';
import './App.css';
import ContactLink from './ContactLink';

// URL anpassen, falls nötig
const socket = io.connect("https://knick-spiel.onrender.com");

const PROMPTS = [
  "Когда? (например: когда Наташа чистила зубы)",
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

  const wakeLockRef = useRef(null);
  const prevRoundRef = useRef(-1);

  const enterFullscreen = () => {
    const elem = document.documentElement;
    // verschiedene Browser:
    if (elem.requestFullscreen) {
      elem.requestFullscreen().catch((err) => console.log(err));
    } else if (elem.webkitRequestFullscreen) { /* Safari */
      elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) { /* IE11 */
      elem.msRequestFullscreen();
    }
  };

  const triggerVibrate = (pattern) => {
    if (navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  };

  // 2. ALWAYS ON (Wake Lock)
  const toggleWakeLock = async (shouldBeOn) => {
    try {
      if (shouldBeOn && !wakeLockRef.current) {
        // Einschalten
        if ('wakeLock' in navigator) {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
          console.log("💡 Screen Wake Lock: AKTIV");
        }
      } else if (!shouldBeOn && wakeLockRef.current) {
        // Ausschalten
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
        console.log("💡 Screen Wake Lock: FREIGEGEBEN");
      }
    } catch (err) {
      console.log("Wake Lock Fehler (evtl. Akku zu schwach oder nicht unterstützt):", err);
    }
  };

  useEffect(() => {
    if (!game) return;

    // SCREEN ALWAYS ON
    if (game.state === 'PLAYING') {
      toggleWakeLock(true);
    } else {
      toggleWakeLock(false);
    }

    // VIBRATION
    if (game.state === 'PLAYING') {
      if (game.currentRound !== prevRoundRef.current) {
        prevRoundRef.current = game.currentRound;
        if (game.currentRound === 0) {
          // SPIEL START
          triggerVibrate([300]);
        } else {
          // NÄCHSTE RUNDE: 
          triggerVibrate([100, 50, 100]);
        }
      }
    } else {
      prevRoundRef.current = -1;
    }
  }, [game]);

  // 1. User ID initialisieren
  useEffect(() => {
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
      Swal.fire({
        icon: 'error',
        title: 'Ошибка!💩',
        text: msg,
        background: '#1f1128',
        color: '#ffffff',
        confirmButtonColor: '#d8b4fe',
        confirmButtonText: 'OK'
      });
    });

    socket.on("kicked_notification", () => {
      // Status zurücksetzen
      setIsJoined(false);
      setGame(null);
      setName("");
      localStorage.removeItem("knick_username");
      Swal.fire({
        icon: 'warning',
        title: 'Ой',
        text: 'Тебя стерли!💀',
        background: '#1f1128',
        color: '#ffffff',
        confirmButtonColor: '#ef4444',
        confirmButtonText: 'Понятно...😒'
      });
    });

    return () => {
      socket.off("update_game");
      socket.off("game_error");
      socket.off("kicked_notification");
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => { });
      }
    };
  }, []);

  const joinGame = () => {
    enterFullscreen();
    if (name) {
      localStorage.setItem("knick_username", name);
      socket.emit("join_game", { playerName: name, userId: userId });
      setIsJoined(true);
    }
  };

  const startGame = () => {
    enterFullscreen();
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
    Swal.fire({
      title: 'Обнулить?',
      text: "Серьёзно? Всё сотрётся. Вообще всё. Даже то, что “жалко”!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Да, стереть!',
      cancelButtonText: 'Отмена',
      background: '#1f1128',
      color: '#ffffff'
    }).then((result) => {
      if (result.isConfirmed) {
        socket.emit("reset_game");

        Swal.fire({
          title: 'Boom! 💥',
          text: 'Всё.',
          timer: 1500,
          showConfirmButton: false,
          background: '#1f1128',
          color: '#fff',
          icon: 'success'
        });
      }
    });
  };

  const kickPlayer = (socketId) => {
    Swal.fire({
      title: 'Удалить игрока?',
      text: "Никаких драм. Просто кнопка - и нет человечка.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Нах его!',
      cancelButtonText: 'ой бля, назад!',
      background: '#1f1128',
      color: '#ffffff'
    }).then((result) => {
      if (result.isConfirmed) {
        socket.emit("kick_player", socketId);
      }
    });
  };

  // --- COMPONENTS ---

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
            <input
              placeholder="Пиши имя..."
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
        <ContactLink />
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
                      <span className="story-label">{part.prompt} </span>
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