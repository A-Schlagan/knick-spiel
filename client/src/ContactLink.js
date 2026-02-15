import { useState } from "react";

export default function ContactLink() {
  const [showOptions, setShowOptions] = useState(false);

  return (
    <div className="contact-container">
      {!showOptions ? (
        <button 
          className="contact-trigger-btn" 
          onClick={() => setShowOptions(true)}
          type="button"
        >
          {/* Dein Originaltext */}
          фидбеки, дикпики — всё сюда!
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