import { useState } from "react";

export default function ContactLink() {
  const [showOptions, setShowOptions] = useState(false);

  function handleTelegram() {
    window.open("https://t.me/Schlag_anfall", "_blank");
  }

  function handleEmail() {
    const subject = encodeURIComponent("Feedback zum Spiel");
    window.location.href = `mailto:Alexander.schlagan@gmail.com?subject=${subject}`;
  }

  return (
    <div className="contact-link">
      {!showOptions ? (
        <button 
          className="contact-btn-main" 
          onClick={() => setShowOptions(true)}
        >
          Вопросы, фидбеки и дикпики — всё сюда!
        </button>
      ) : (
        <div className="contact-options-row">
          <button onClick={handleTelegram} className="contact-opt">
            ✈️ Telegram
          </button>
          <button onClick={handleEmail} className="contact-opt">
            ✉️ Email
          </button>
          <button 
            onClick={() => setShowOptions(false)} 
            className="contact-close"
            title="Schließen"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}