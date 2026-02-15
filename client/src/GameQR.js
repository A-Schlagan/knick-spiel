// GameQR.js
import React from "react";
import QRCode from 'react-qr-code';

export default function GameQR() {
  return (
    <div className="qr-box">
      <QRCode
        value={window.location.href}
        size={90}
        bgColor="#1f1128"
        fgColor="#d8b4fe"
      />
      <p style={{ color: '#fff', margin: '5px 0 0 0' }}>Донат! 😁</p>
      <p style={{ color: '#fff', margin: '2px 0 0 0' }}>Шучу… ссылка на игру.</p>
    </div>
  );
}