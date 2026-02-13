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
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault(); 
            setShowOptions(true);
          }}
        >
          Вопросы, фидбеки и дикпики — всё сюда!
        </a>
      ) : (
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={handleTelegram}>Telegram</button>
          <button onClick={handleEmail}>Email</button>
        </div>
      )}
    </div>
  );
}
