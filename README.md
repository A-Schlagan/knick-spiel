# Knick-Spiel:  Real-Time Multiplayer Game

Ein interaktives, browserbasiertes Echtzeit-Partyspiel, basierend auf dem klassischen Papier-Spiel "Knick-Spiel". Spieler beantworten reihum Fragen, ohne die vorherigen Antworten zu sehen, was am Ende zu absurden und witzigen Kurzgeschichten führt.[  ](https://knick-spiel.onrender.com)


[        ![](https://img.shields.io/badge/Live_Demo-Play_Now-8b5cf6?style=for-the-badge)](https://knick-spiel.vercel.app/)

*(Hinweis: Da das Backend auf einem kostenlosen Render-Tier läuft, kann der erste Start einige Sekunden dauern.)*


<p align="center">

<img src="./assets/startscreen.jpg" width="220" alt="Startscreen" />

<img src="./assets/lobby.jpg" width="220" alt="Lobby Ansicht" />

<img src="./assets/lobby_ready.jpg" width="220" alt="Bereit zu Start" />

<img src="./assets/story.jpg" width="220" alt="Spielergebnis" />

<img src="./assets/share_btn.jpg" width="220" alt="Buttons zum Teilen" />

</p>


## Tech Stack

Dieses Projekt wurde komplett in JavaScript/Node.js umgesetzt:

* **Frontend:** React.js, CSS3 (Mobile-First, Custom Animations)
* **Backend:** Node.js, Express.js
* **Echtzeit-Kommunikation:** Socket.io
* **Zusätzliche Tools:** SweetAlert2, React-QR-Code
* **Deployment:** Render (Backend) / <https://knick-spiel.vercel.app/>

## Features

* **Echtzeit-Synchronisation:** Nahtlose Kommunikation zwischen mehreren Clients und dem Server via WebSockets.
* **Auto-Reconnect & State Management:** Spieler können bei Verbindungsabbrüchen (z. B. durch Handy-Standby) nahtlos in die laufende Session zurückkehren (via `localStorage` & Socket-ID Handling).
* **Screen Wake Lock API:** Verhindert automatisch, dass das Smartphone-Display während des aktiven Spiels in den Standby-Modus wechselt.
* **Zweisprachigkeit (i18n):** Vollständig spielbar auf Deutsch und Russisch mit dynamischem UI-Switching.
* Responsives Design mit integriertem QR-Code-Generator für schnelles Beitreten lokaler Mitspieler.

## Technische Herausforderungen & Learnings

Während der Entwicklung habe ich mich nicht nur auf sauberen Code konzentriert, sondern auch stark auf UX und Edge-Cases geachtet:






1. **Grammatik & UX-Design im Deutschen:** Die deutsche Satzstruktur (Subjekt-Prädikat-Objekt) macht Fließtexte bei unvollständigen Informationen schwierig. Ich habe das UI so strukturiert, dass die Prompts als "Interview-Labels" angezeigt werden und die Spieler über UX-Hinweise sanft grammatikalisch gesteuert werden.
2. **Socket Disconnects:** Mobile Browser drosseln WebSockets extrem aggressiv, sobald die App in den Hintergrund geht. Gelöst durch die Implementierung eines robusten Reconnect-Mechanismus.
3. **DOM-Manipulation für UX:** Automatisches `scrollIntoView` bei neuen Ergebnissen und Feedback (Vibration API) bei Rundenwechseln.

   \


