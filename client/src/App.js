// App.js
import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import Swal from 'sweetalert2';
import './App.css';
import ContactLink from './ContactLink';
import GameQR from './GameQR';

// URL anpassen, falls nötig
const socket = io.connect("https://knick-spiel.onrender.com");

const T = {
  ru: {
    title: "Дайте мне бумажку,<br />вытереть какашку<br />💩",
    namePlaceholder: "Пиши имя...",
    joinBtn: "Врывайся в игру!",
    waitingLobby: "Ждём начала...",
    players: "Игроки",
    offline: "(offline)",
    kickTitle: "Удалить игрока?",
    kickText: "Никаких драм. Просто кнопка - и нет человечка.",
    kickConfirm: "Удалить!",
    kickCancel: "ой 😱, назад!",
    allHereBtn: "Все тут? Погнали!",
    waitMinTwo: "Ожидаем минимум 2 игроков…",
    startConfirmTitle: "Стоп! Все зашли?",
    startConfirmText: "Нас сейчас {count}. Точно начинаем?",
    startConfirmYes: "Да, погнали!",
    startConfirmNo: "Подожди",
    round: "Раунд",
    outOf: "из",
    question: "Вопрос:",
    inputPlaceholder: "Пиши здесь...",
    submitBtn: "Отправить",
    waitingOthers: "Ждём остальных...",
    finished: "отмучились",
    storiesTitle: "Истории:",
    storyHash: "История #",
    nextStoryBtn: "Следующая стори 👇",
    shareTitle: "Понравилось? Отправь друзьям:",
    playAgainBtn: "🔄 Играть заново",
    resetTitle: "Обнулить?",
    resetText: "Серьёзно? Всё сотрётся. Вообще всё. Даже то, что “жалко”!",
    resetConfirm: "Да, стереть!",
    resetCancel: "Отмена",
    resetBoom: "Всё.",
    errorTitle: "Ошибка!💩",
    errorOk: "OK",
    kickedTitle: "Ой",
    kickedText: "Тебя стерли!💀",
    kickedOk: "Понятно...😒",
    shareResults: "💩 Результаты игры 💩",
    prompts: [
      "Когда? (например: когда Наташа чистила зубы)",
      "Кто? (например: грустный клоун)",
      "С кем? (например: с Бэтменом)",
      "Где? (например: в сауне)",
      "Что они делали? (например: вязали носки)",
      "Для чего? (для того, чтобы...)",
      "Чем всё закончилось? (например: в итоге они поженились.)"
    ],
    shortPrompts: ["Когда?", "Кто?", "С кем?", "Где?", "Что делали?", "чтобы...", "В итоге?"],
    pwaTitle: "Установить как приложение? 📱",
    pwaText: "Откроется на весь экран без адресной строки — играть гораздо удобнее!",
    pwaConfirm: "Установить",
    pwaLater: "Напомнить позже",
    pwaIosText: "Нажми внизу <b>«Поделиться»</b> (квадрат со стрелкой вверх), а затем <b>«На экран „Домой“»</b>.",
    pwaIosOk: "Понятно"

  },
  de: {
    title: "Das Knick-Spiel<br />💩",
    namePlaceholder: "Dein Name...",
    joinBtn: "Ab ins Spiel!",
    waitingLobby: "Warten auf den Start...",
    players: "Mitspielende",
    offline: "(offline)",
    kickTitle: "Person entfernen?",
    kickText: "Kein Drama. Nur ein Klick und und tschüss.",
    kickConfirm: "Rauswerfen!",
    kickCancel: "😱 oh nein, zurück!",
    allHereBtn: "Alle da? Los geht's!",
    waitMinTwo: "Warten auf mind. 2 Personen…",
    startConfirmTitle: "STOP!",
    startConfirmText: "{count} Personen angemeldet<br />Sind das alle?",
    startConfirmYes: "Ja, los geht's!",
    startConfirmNo: "Nein, noch warten",
    round: "Runde",
    outOf: "von",
    question: "Frage:",
    inputPlaceholder: "Schreibe hier...",
    submitBtn: "Senden",
    waitingOthers: "Warten auf die anderen...",
    finished: "sind fertig",
    storiesTitle: "Geschichten:",
    storyHash: "Geschichte #",
    nextStoryBtn: "Nächste Story 👇",
    shareTitle: "Gefällt's dir? Teile es mit Freunden:",
    playAgainBtn: "🔄 Nochmal spielen",
    resetTitle: "Zurücksetzen?",
    resetText: "Ernsthaft? Alles wird gelöscht. Einfach alles!",
    resetConfirm: "Ja, löschen!",
    resetCancel: "Abbrechen",
    resetBoom: "Alles weg.",
    errorTitle: "Fehler!💩",
    errorOk: "OK",
    kickedTitle: "Oh",
    kickedText: "Du wurdest gelöscht!💀",
    kickedOk: "Alles klar...😒",
    shareResults: "💩 Spielergebnisse 💩",
    prompts: [
      "Wann? (z.B. Mitten im wichtigsten Zoom-Call)",
      "Wer? (z.B. Ein passiv-aggressiver Steuerberater)",
      "Mit wem? (z.B. mit dem Aldi-Kassierer)",
      "Wo? (z.B. in einer Sauna)",
      "Was haben sie gemacht? (z.B. haben Bewerbungen geschrieben)",
      "Wofür? (z.B. um endlich mal wieder etwas zu spüren.)",
      "Wie endete es? (z.B. am Ende haben sie geheiratet.)"
    ],
    shortPrompts: ["Wann?", "Wer?", "Mit wem?", "Wo?", "Was gemacht?", "Um...?", "Am Ende..."],
    pwaTitle: "Als App installieren? 📱",
    pwaText: "Startet im Vollbildmodus ohne Browser-Leiste – spielt sich viel besser!",
    pwaConfirm: "Installieren",
    pwaLater: "Später erinnern",
    pwaIosText: "Tippe unten auf <b>„Teilen“</b> (Quadrat mit Pfeil) und dann auf <b>„Zum Home-Bildschirm“</b>.",
    pwaIosOk: "Verstanden"
  }
};

const getUserId = () => {
  let id = localStorage.getItem("knick_userid");
  if (!id) {
    id = "user_" + Math.random().toString(36).substr(2, 9);
    localStorage.setItem("knick_userid", id);
  }
  return id;
};

function App() {
  const [lang, setLang] = useState(() => localStorage.getItem("knick_lang") || "de");
  const [name, setName] = useState("");
  const [userId, setUserId] = useState("");
  const [game, setGame] = useState(null);
  const [input, setInput] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isJoined, setIsJoined] = useState(false);
  const [revealedCount, setRevealedCount] = useState(1);
  const bottomRef = useRef(null);
  const wakeLockRef = useRef(null);
  const prevRoundRef = useRef(-1);

  const t = T[lang];

  const changeLang = (newLang) => {
    setLang(newLang);
    localStorage.setItem("knick_lang", newLang);
  };

  const enterFullscreen = () => {
    const elem = document.documentElement;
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

  // 2. ALWAYS ON
  const toggleWakeLock = async (shouldBeOn) => {
    try {
      if (shouldBeOn && !wakeLockRef.current) {
        if ('wakeLock' in navigator) {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
          console.log("💡 Screen Wake Lock: AKTIV");
        }
      } else if (!shouldBeOn && wakeLockRef.current) {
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
    // WakeLock & Vibration 
    game.state === 'PLAYING' ? toggleWakeLock(true) : toggleWakeLock(false);

    if (game.state === 'PLAYING' && game.currentRound !== prevRoundRef.current) {
      prevRoundRef.current = game.currentRound;
      triggerVibrate(game.currentRound === 0 ? [300] : [100, 50, 100]);
    }

    if (game.state === 'RESULTS' && prevRoundRef.current !== 'RESULTS') {
      setRevealedCount(1);
      prevRoundRef.current = 'RESULTS';
    }
  }, [game]);

  // Automatisches Scrollen nach unten
  useEffect(() => {
    if (game && game.state === 'RESULTS' && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [revealedCount, game]);

  // User ID initialisieren
  useEffect(() => {
    const storedId = getUserId();
    setUserId(storedId);

    // Auto-Reconnect
    const storedName = localStorage.getItem("knick_username");
    if (storedName) {
      setName(storedName);
      socket.emit("join_game", { playerName: storedName, userId: storedId });
      setIsJoined(true);
    }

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
        setRevealedCount(1);
      }
    });

    socket.on("game_error", (msg) => {
      Swal.fire({
        icon: 'error',
        title: T[lang].errorTitle,
        text: msg, 
        background: '#1f1128',
        color: '#ffffff',
        confirmButtonColor: '#d8b4fe',
        confirmButtonText: T[lang].errorOk
      });
    });

    socket.on("kicked_notification", () => {
      setIsJoined(false);
      setGame(null);
      setName("");
      localStorage.removeItem("knick_username");
      Swal.fire({
        icon: 'warning',
        title: T[lang].kickedTitle,
        text: T[lang].kickedText,
        background: '#1f1128',
        color: '#ffffff',
        confirmButtonColor: '#ef4444',
        confirmButtonText: T[lang].kickedOk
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
  }, [lang]);

    // PWA Installations-Popup (mit 24h-Snooze & iOS-Erkennung)
  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;

    if (isStandalone) return;

    const dismissedUntil = localStorage.getItem('pwa_dismissed_until');
    if (dismissedUntil && Date.now() < Number(dismissedUntil)) return;

    const snoozeOneDay = () => {
      const oneDayMs = 24 * 60 * 60 * 1000;
      localStorage.setItem('pwa_dismissed_until', String(Date.now() + oneDayMs));
    };

    const currentLang = localStorage.getItem('knick_lang') || 'de';
    const texts = T[currentLang];

    // 1. iOS (Safari unterstützt kein beforeinstallprompt)
    const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    if (isIos) {
      const timer = setTimeout(() => {
        Swal.fire({
          title: texts.pwaTitle,
          html: `${texts.pwaText}<br /><br />${texts.pwaIosText}`,
          icon: 'info',
          showCancelButton: true,
          confirmButtonText: texts.pwaIosOk,
          cancelButtonText: texts.pwaLater,
          confirmButtonColor: '#6d28d9',
          cancelButtonColor: '#4b5563',
          background: '#1f1128',
          color: '#ffffff'
        }).then(() => {
          snoozeOneDay();
        });
      }, 1500);

      return () => clearTimeout(timer);
    }

    // 2. Android / Desktop (Chrome, Edge, etc.)
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      const deferredPrompt = e;

      Swal.fire({
        title: texts.pwaTitle,
        text: texts.pwaText,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: texts.pwaConfirm,
        cancelButtonText: texts.pwaLater,
        confirmButtonColor: '#6d28d9',
        cancelButtonColor: '#4b5563',
        background: '#1f1128',
        color: '#ffffff'
      }).then(async (result) => {
        if (result.isConfirmed) {
          deferredPrompt.prompt();
          const { outcome } = await deferredPrompt.userChoice;
          if (outcome !== 'accepted') {
            snoozeOneDay();
          }
        } else {
          snoozeOneDay();
        }
      });
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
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
    const confirmText = t.startConfirmText.replace('{count}', game.players.length);

    Swal.fire({
      title: t.startConfirmTitle,
      html: confirmText,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#6d28d9', 
      cancelButtonColor: '#3085d6', 
      confirmButtonText: t.startConfirmYes,
      cancelButtonText: t.startConfirmNo,
      background: '#1f1128',
      color: '#ffffff'
    }).then((result) => {
      if (result.isConfirmed) {
        enterFullscreen();
        socket.emit("start_game");
      }
    });
  };

  const submitInput = () => {
    if (input.trim() !== "") {
      socket.emit("submit_input", { text: input });
      setHasSubmitted(true);
    }
  };

  // ACTIONS
  const emergencyReset = () => {
    Swal.fire({
      title: t.resetTitle,
      text: t.resetText,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#3085d6',
      confirmButtonText: t.resetConfirm,
      cancelButtonText: t.resetCancel,
      background: '#1f1128',
      color: '#ffffff'
    }).then((result) => {
      if (result.isConfirmed) {
        socket.emit("reset_game");

        Swal.fire({
          title: 'Boom! 💥',
          text: t.resetBoom,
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
      title: t.kickTitle,
      text: t.kickText,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: t.kickConfirm,
      cancelButtonText: t.kickCancel,
      background: '#1f1128',
      color: '#ffffff'
    }).then((result) => {
      if (result.isConfirmed) {
        socket.emit("kick_player", socketId);
      }
    });
  };

  const generateShareText = () => {
    if (!game || !game.stories) return "";

    let fullText = `${t.shareResults}\n\n`;

    game.stories.forEach((story, index) => {
      fullText += `📖 ${t.storyHash}${index + 1}:\n`;
      story.parts.forEach((part, idx) => {
        fullText += ` ${t.shortPrompts[idx]}: ${part.text}\n`;
      });
      fullText += "\n😂😂😂😂😂\n\n";
    });

    return encodeURIComponent(fullText);
  };

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${generateShareText()}`, '_blank');
  };

  const shareTelegram = () => {
    window.open(`https://t.me/share/url?url=https://knick-spiel.onrender.com&text=${generateShareText()}`, '_blank');
  };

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

  const LangSwitcher = () => (
    <div className="lang-switcher">
      <button 
        className={`lang-btn ${lang === 'ru' ? 'active' : ''}`}
        onClick={() => changeLang('ru')} 
      >
        RU
      </button>
      <button 
        className={`lang-btn ${lang === 'de' ? 'active' : ''}`}
        onClick={() => changeLang('de')} 
      >
        DE
      </button>
    </div>
  );

  // LOGIN SCREEN
  if (!isJoined) {
    return (
      <div className="App">
        <div className="container center">
          <LangSwitcher />
          <h2 dangerouslySetInnerHTML={{ __html: t.title }}></h2>

          <div className="card">
            <input
              placeholder={t.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && joinGame()}
            />
            <button onClick={joinGame}>{t.joinBtn}</button>
          </div>
          <GameQR lang={lang} />
        </div>
        <ContactLink lang={lang} />
      </div>
    );
  }

  // LOBBY
  if (game && game.state === 'LOBBY') {
    return (
      <div className="App">
        <EmergencyButton />

        <div className="container center">
          <h2>{t.waitingLobby}</h2>

          <div className="player-list">
            <h3>{t.players} ({game.players.length}):</h3>
            {game.players.map((p, i) => (
              <div
                key={i}
                className={`badge ${p.connected ? '' : 'disconnected'}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between', 
                  gap: '10px',
                  minWidth: '150px' 
                }}
              >
                <span style={{ textAlign: 'left' }}>
                  {p.name} {p.connected ? '' : t.offline}
                </span>

                <span
                  onClick={() => kickPlayer(p.socketId)}
                  style={{
                    cursor: 'pointer',
                    color: '#ff4d4d',
                    fontWeight: 'bold',
                    marginLeft: 'auto' 
                  }}
                  title="Kicken"
                >
                  ✕
                </span>
              </div>
            ))}
          </div>

          {game.players.length >= 2 ? (
            <button className="btn-start" onClick={startGame}>{t.allHereBtn}</button>
          ) : (
            <p>{t.waitMinTwo}</p>
          )}
          <GameQR lang={lang} />
        </div>
        <ContactLink lang={lang} />
      </div>
    );
  }

  // GAME PLAYING
  if (game && game.state === 'PLAYING') {
    const currentPrompt = t.prompts[game.currentRound];

    return (
      <div className="App">
        <EmergencyButton />

        <div className="container center">
          <div className="progress-bar">
            {t.round} {game.currentRound + 1} {t.outOf} {t.prompts.length}
          </div>

          {!hasSubmitted ? (
            <div className="card">
              <h3>{t.question}</h3>
              <h2 className="highlight">{currentPrompt}</h2>

              <textarea
                rows="4"
                placeholder={t.inputPlaceholder}
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button className="btn-submit" onClick={submitInput}>{t.submitBtn}</button>
            </div>
          ) : (
            <div className="waiting-screen">
              <div className="spinner"></div>
              <h2>{t.waitingOthers}</h2>
              <p>{game.inputsReceived} / {game.players.length} {t.finished}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // RESULTS
  if (game && game.state === 'RESULTS') {
    const visibleStories = game.stories.slice(0, revealedCount);
    const allStoriesShown = revealedCount >= game.stories.length;
    return (
      <div className="App">
        <EmergencyButton />
        <div className="container">
          <h1 className='storish1'>{t.storiesTitle}</h1>

          <div className="stories-grid">
            {visibleStories.map((story, i) => (
              <div key={i} className="story-card fade-in-up"> 
                <h3>{t.storyHash}{i + 1}</h3>
                <div className="story-content">
                  {story.parts.map((part, idx) => (
                    <div key={idx} className="story-line">
                      <span className="story-label">{t.shortPrompts[idx]} </span>
                      <span className="story-text">{part.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div ref={bottomRef} style={{ height: '20px' }}></div>
          </div>

          <div className="controls-area">
            {!allStoriesShown ? (
              <button
                className="btn-next-story"
                onClick={() => setRevealedCount(prev => prev + 1)}
              >
                {t.nextStoryBtn}
              </button>
            ) : (
              <div className="final-actions fade-in-up">
                <h3>{t.shareTitle}</h3>
                <div className="share-buttons">
                  <button className="btn-share whatsapp" onClick={shareWhatsApp}>
                    WhatsApp
                  </button>
                  <button className="btn-share telegram" onClick={shareTelegram}>
                    Telegram
                  </button>
                </div>

                <div className="divider"></div>

                <button className="btn-restart" onClick={emergencyReset}>
                  {t.playAgainBtn}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return <div className="App"><div className="spinner"></div></div>;
}

export default App;