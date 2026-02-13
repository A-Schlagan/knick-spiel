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
                    style={{
                        background: "none",
                        border: "none",
                        color: "blue",
                        textDecoration: "underline",
                        cursor: "pointer",
                        padding: 0,
                        font: "inherit"
                    }}
                    onClick={() => setShowOptions(true)}
                >
                    Вопросы, фидбеки и дикпики — всё сюда!
                </button>
            ) : (
                <div style={{ display: "flex", gap: "10px" }}>
                    <button onClick={handleTelegram}>Telegram</button>
                    <button onClick={handleEmail}>Email</button>
                </div>
            )}
        </div>
    )}
