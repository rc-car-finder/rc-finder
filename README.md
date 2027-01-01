# RC-Finder

Lokale Website für Ersatzteile von RC-Autos, Flugzeugen und Hubschraubern: Modell eingeben, Teil in der Zeichnung antippen, Angebote finden.

**Dieses Projekt muss privat bleiben.** Die Zeichnungsbilder in `data/` gehören den Herstellern. Auch später gelöschte Bilder bleiben im Verlauf sichtbar. Für eine öffentliche Version ein neues Projekt ohne Bilder anlegen.

## Auf einem anderen PC weiterarbeiten (Windows)

1. [Git](https://git-scm.com), [Node.js](https://nodejs.org) ab Version 22 und Google Chrome installieren.
2. `git clone https://github.com/zigeunerich1/rc-finder.git` und mit dem eigenen GitHub-Konto anmelden.
3. `RC-Finder starten.cmd` doppelklicken. Die Seite öffnet sich unter `http://localhost:8710`.

Vor dem Arbeiten `git pull`, danach `git add -A`, `git commit -m "Was geändert wurde"` und `git push`.

Die Seite beendet sich einige Minuten nach dem Schließen selbst. Dann einfach neu starten.

## Was nicht dabei ist

- **Eigene Modelle und Merkliste:** liegen nur auf dem jeweiligen PC (`data/nutzer/`).
- **Shop-Daten:** lädt die Seite selbst neu, die ersten Suchen zeigen deshalb weniger.

## Aufbau

| Ordner | Inhalt |
| --- | --- |
| `server.mjs`, `*.mjs` | Server, Portale und Shops |
| `public/` | Oberfläche, Modelldatenbank (`modelle.js`, `katalog.js`), Teileerkennung (`rc.js`) |
| `data/<modell>/` | `plan.json` mit Teilen und Tippfeldern, dazu die Bilder |
| `test/` | Tests, z. B. `node test/zeichnungen.mjs` |
| `bau/`, `werkzeug/` | Hilfsskripte zum Erstellen von Katalog und Zeichnungen. Die PDF-Anleitungen fehlen, die Links stehen in `plan.json`. Gebraucht wird `pdfjs-dist`, entpackt nach `werkzeug/pdfjs/package` |
