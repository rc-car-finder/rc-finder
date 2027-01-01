# RC-Finder

Lokale Website für Ersatzteile von RC-Autos, Flugzeugen und Hubschraubern: Modell eingeben, Teil in der Zeichnung antippen, Angebote finden.

**Dieses Projekt muss privat bleiben.** Die Zeichnungsbilder in `data/` gehören den Herstellern. Auch später gelöschte Bilder bleiben im Verlauf sichtbar. Für eine öffentliche Version ein neues Projekt ohne Bilder anlegen. Huhu

## Auf dem Mac weiterarbeiten

1. [Node.js](https://nodejs.org) ab Version 22, [Google Chrome](https://www.google.com/chrome/) und [GitHub Desktop](https://desktop.github.com) installieren.
2. In GitHub Desktop anmelden, dann **File > Clone Repository > rc-finder**.
3. Im Ordner `RC-Finder starten.command` doppelklicken. Die Seite öffnet sich unter `http://localhost:8710`.

Falls der Mac die Datei blockiert: **Systemeinstellungen > Datenschutz & Sicherheit > Trotzdem öffnen**. Oder im Terminal in den Ordner wechseln und `node server.mjs` eingeben.

Vor dem Arbeiten in GitHub Desktop **Fetch/Pull origin**, danach **Commit to main** und **Push origin**.

Auf dem Mac liest `ocr-mac.js` die Nummern in den Auto-Zeichnungen, die erst bei Bedarf geladen werden. Klappt das nicht, erscheinen Bild und Teileliste ohne Tippfelder. Die `.ps1`-Skripte in `werkzeug/` laufen nur unter Windows.

## Auf einem anderen Windows-PC

[Git](https://git-scm.com), Node.js und Chrome installieren, `git clone https://github.com/zigeunerich1/rc-finder.git`, dann `RC-Finder starten.cmd` doppelklicken.

Die Seite beendet sich einige Minuten nach dem Schließen selbst. Dann einfach neu starten.

## Was nicht dabei ist

- **Eigene Modelle und Merkliste:** liegen nur auf dem jeweiligen Rechner. Zum Mitnehmen `data/nutzer/daten.json` vor dem ersten Start an dieselbe Stelle kopieren.
- **Shop-Daten:** lädt die Seite selbst neu, die ersten Suchen zeigen deshalb weniger.

## Aufbau

| Ordner | Inhalt |
| --- | --- |
| `server.mjs`, `*.mjs` | Server, Portale und Shops |
| `public/` | Oberfläche, Modelldatenbank (`modelle.js`, `katalog.js`), Teileerkennung (`rc.js`) |
| `data/<modell>/` | `plan.json` mit Teilen und Tippfeldern, dazu die Bilder |
| `test/` | Tests, z. B. `node test/zeichnungen.mjs` |
| `bau/`, `werkzeug/` | Hilfsskripte zum Erstellen von Katalog und Zeichnungen. Die PDF-Anleitungen fehlen, die Links stehen in `plan.json`. Gebraucht wird `pdfjs-dist`, entpackt nach `werkzeug/pdfjs/package` |
