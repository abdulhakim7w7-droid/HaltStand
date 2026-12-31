# Halt stand!

![Halt stand!](cover.png)

Ein 3D-Physikspiel für den Browser: Baue den höchsten Turm und überstehe Erdbeben, Stürme, Meteore und fallende Kühe.

- Abenteuer mit 30 Levels und 5 Bossen
- Spiel gegen Bots oder mit bis zu 6 Personen an einem Gerät, auch als Turnier
- Online mit Freunden: Raum erstellen, Link verschicken, zusammen spielen
- 40 Materialien mit echten Dichten, Shop und Upgrades
- Deutsch, Englisch und Arabisch

## Lokal starten

`index.html` im Browser öffnen, oder im Ordner einen kleinen Server starten:

```
python -m http.server 8000
```

Danach http://localhost:8000 aufrufen.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `index.html` | Seitenstruktur: Menü, Anzeigen, Shop |
| `css/style.css` | Farben, Schriften und Layout |
| `js/game.js` | Das ganze Spiel, in nummerierte Abschnitte geteilt |
| `js/online.js` | Online-Räume, direkt von Browser zu Browser |
| `lib/` | Matter.js (Physik), Three.js (3D-Grafik) und PeerJS (Verbindung) |
| `fonts/` | Lalezar und Tajawal |

Zeiten, Preise, Materialien und Levels stehen in `js/game.js` als Tabellen und lassen sich dort leicht ändern.

## Hinweise

- Münzen und Fortschritt werden nur im Browser des Spielers gespeichert.
- Online-Räume verbinden die Browser der Spieler direkt (WebRTC). Dabei sehen die Geräte gegenseitig ihre IP-Adresse. Zum Finden wird der kostenlose öffentliche Server von PeerJS genutzt.
- Matter.js, Three.js und PeerJS stehen unter der MIT-Lizenz, die Schriften unter der SIL Open Font License.
