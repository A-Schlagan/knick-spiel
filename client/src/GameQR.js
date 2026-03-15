// GameQR.js
import QRCode from 'react-qr-code';

export default function GameQR({ lang = 'ru' }) {
  const t = {
    ru: { line1: "Донат! 😁", line2: "Шучу… ссылка на игру." },
    de: { line1: "Spenden! 😁", line2: "Spass… Link zum Spiel." }
  };

  return (
    <div className="qr-box">
      <QRCode
        value={window.location.href}
        size={90}
        bgColor="#1f1128"
        fgColor="#d8b4fe"
      />
      <p style={{ color: '#fff', margin: '5px 0 0 0' }}>{t[lang].line1}</p>
      <p style={{ color: '#fff', margin: '2px 0 0 0' }}>{t[lang].line2}</p>
    </div>
  );
}