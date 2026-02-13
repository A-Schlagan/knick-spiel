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
  );