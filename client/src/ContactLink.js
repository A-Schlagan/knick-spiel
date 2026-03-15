// ContactLink.js
import { useState } from "react";

export default function ContactLink({ lang = 'ru' }) {
  const [showOptions, setShowOptions] = useState(false);

  const t = {
    ru: "фидбеки, дикпики - всё сюда!",
    de: "Feedback, Ideen - alles hier rein!"
  };

  return (
    <div className="contact-container">
      {!showOptions ? (
        <button
          className="contact-trigger-btn"
          onClick={() => setShowOptions(true)}
          type="button"
        >
          {t[lang]}
        </button>
      ) : (
        <div className="contact-options-row">
          <a
            href="https://t.me/Schlag_anfall"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-opt telegram"
          >
            Telegram
          </a>

          <a
            href="https://wa.me/491725888081"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-opt whatsapp"
          >
            WhatsApp
          </a>

          <button
            onClick={() => setShowOptions(false)}
            className="contact-close"
            title="Schließen"
            type="button"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}