# Lern-App

## Duplex-Sortierer (`duplex/`)

Web-App für Scanner mit Einzug, die nur einseitig scannen können.

1. Stapel scannen → PDF „Vorderseiten“.
2. Stapel umdrehen, nochmal scannen → PDF „Rückseiten“.
3. Beide PDFs in der App auswählen → **PDF erstellen** → **Teilen / Sichern**.

Die App mischt die Seiten (Rückseiten werden automatisch umgekehrt), lässt leere
Seiten weg und kann Rückseiten um 180° drehen. Alles läuft lokal im Browser,
es wird nichts hochgeladen. Funktioniert nach dem ersten Öffnen auch offline.

### Veröffentlichen mit GitHub Pages

1. Repository auf **public** stellen (Settings → General → Danger Zone → Change visibility).
2. Settings → Pages → Source: „Deploy from a branch“, Branch auswählen, Ordner `/ (root)` → Save.
3. Nach 1–2 Minuten ist die App erreichbar unter
   `https://milanmanduch-sketch.github.io/Lern-App/duplex/`
4. Auf dem iPhone in Safari öffnen → Teilen → **Zum Home-Bildschirm**.

Bei Änderungen an Dateien in `duplex/` die Cache-Version in `duplex/sw.js` erhöhen.
