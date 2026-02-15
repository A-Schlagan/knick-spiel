import { useState } from "react";

export default function ContactLink() {
  const [showOptions, setShowOptions] = useState(false);

  function handleTelegram() {
    window.open("https://t.me/Schlag_anfall", "_blank");
  }
  function handleWhatsApp () {
    window.open(`https://wa.me/`, '_blank');
  };

  return (
    <div className="contact-link">
      {!showOptions ? (
        <button 
          className="contact-btn-main" 
          onClick={() => setShowOptions(true)}
        >
          фидбеки, дикпики — всё сюда!
        </button>
      ) : (
        <div className="contact-options-row">
          <button onClick={handleTelegram} className="contact-opt">
            Telegram
          </button>
          <button onClick={handleWhatsApp} className="contact-opt">
            WhatsApp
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