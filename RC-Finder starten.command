#!/bin/bash
# Startdatei fuer den Mac: doppelklicken. Fenster schliessen beendet RC-Finder.
cd "$(dirname "$0")" || exit 1
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"
if ! command -v node >/dev/null; then
  echo "Node.js fehlt. Bitte von https://nodejs.org installieren und danach noch einmal starten."
  read -r -p "Eingabetaste zum Schliessen"; exit 1
fi
exec node server.mjs
