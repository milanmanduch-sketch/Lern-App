# Prüfungstrainer Wirtschaftsschule

Lern-App zur Vorbereitung auf die **Abschlussprüfung an der Wirtschaftsschule in Bayern** (Mathematik)
auf **Einstellungstests für die Mechatronik-Ausbildung** (z. B. BMW, MTU, TUM) und ein
**Physik-Kurs von null an** für die technische Ausbildung.
Weitere Fächer (Deutsch, Englisch, BSK) lassen sich später ergänzen.

## Was die App kann

- **13 Mathe-Themen**, jedes mit kurzer Erklärung, Beispielen und Grafiken:
  Dreisatz & Verteilungsrechnung · Prozentrechnung (Rabatt, Skonto, USt) · Zinsrechnung ·
  Terme & Gleichungen · Lineare Funktionen · Lineare Gleichungssysteme ·
  Kosten, Erlös & Gewinn (Break-even) · Quadratische Funktionen · Wachstum & Abnahme ·
  Pythagoras & Trigonometrie · Flächen & Körper · Statistik · Wahrscheinlichkeit
- **Einstellungstest Mechatronik** mit 10 Bereichen:
  Kopfrechnen (ohne Taschenrechner) · Einheiten umrechnen · Zahlenreihen · Sprachlogik (Analogien, „passt nicht“) ·
  Räumliches Denken (Figuren drehen/spiegeln) · Technisches Verständnis (Zahnräder, Riemen, Hebel, Flaschenzug) ·
  Elektrotechnik (Ohmsches Gesetz, Leistung, Schaltungen) · Physik & Mechanik · Konzentration · Technik- & Allgemeinwissen.
  Die Testsimulation läuft mit Zeitlimit (45 Sekunden pro Aufgabe) und gibt automatisch ab, wenn die Zeit um ist.
- **Physik von Anfang an** mit 13 aufeinander aufbauenden Themen:
  Größen & Formeln · Bewegung · Kräfte · Drehmoment & Hebel · Einfache Maschinen & Getriebe ·
  Arbeit, Energie & Leistung · Drehbewegung · Dichte & Druck (Hydraulik, Pneumatik) · Wärme ·
  Elektrischer Strom · Reihen- & Parallelschaltung · Elektrische Leistung · Magnetismus, Motor & Trafo.
  Mit Alltagsbeispielen, Schaltplänen, Rechenaufgaben und Verständnisfragen.
- **Unbegrenzt neue Übungsaufgaben**: Die Zahlen werden jedes Mal neu erzeugt, mit Tipp und vollständigem Lösungsweg.
- **Prüfungssimulation** mit 8, 12 oder 20 gemischten Aufgaben, Stoppuhr, Note (Richtwert) und Auswertung pro Thema.
- **Schwächen trainieren**: Themen mit vielen Fehlern kommen häufiger dran.
- **Formelsammlung**, Fortschritt pro Thema, Lernserie (Tage in Folge) und Countdown bis zur Prüfung.
- Funktioniert am Handy und am PC, hell und dunkel. Der Fortschritt wird im Browser gespeichert (`localStorage`).

Eingaben dürfen mit Komma oder Punkt gemacht werden (`12,5`, `12.5`, `1.234,50`, `3/4`).

## Benutzen

- Einfach `index.html` im Browser öffnen, oder
- `dist/pruefungstrainer.html` verwenden: eine einzige Datei mit allem drin, die man z. B. aufs Handy schicken kann.

## Aufbau

```
index.html                 Grundgerüst
css/style.css              Gestaltung
js/core.js                 Fächer-Register, Zahlenformat, Eingabe-Auswertung, Grafiken (SVG)
js/faecher/mathematik.js   Mathe: Themen, Erklärungen, Formeln und Aufgaben-Generatoren
js/faecher/einstellungstest.js  Einstellungstest Mechatronik
js/faecher/physik.js       Physik von null an
js/app.js                  Oberfläche: Üben, Prüfung, Formelsammlung, Fortschritt
tools/check-generators.js  Test: erzeugt 400 Aufgaben pro Generator und prüft sie
tools/build.js             Baut dist/pruefungstrainer.html
```

### Ein neues Fach hinzufügen

Neue Datei `js/faecher/<fach>.js` anlegen, die `LernApp.register({ id, name, tagline, topics })` aufruft,
und sie in `index.html` vor `js/app.js` einbinden. Ein Thema besteht aus `theory` (HTML), `formulas` und
`gens` – Funktionen, die eine Aufgabe zurückgeben:

```js
{ q: "Frage (HTML)", fields: [{ label: "x", ans: 4, dp: 2, unit: "€" }],
  hint: "Tipp", steps: ["Schritt 1", "Schritt 2"] }
// oder Multiple Choice:
{ q: "…", mc: { options: ["A", "B"], correct: 0 }, hint: "…", steps: ["…"] }
```

Optional pro Fach: `countdownLabel`, `intro` (HTML), `note`, `examText` und `exam: { counts: [15, 25, 40], secPerTask: 45, grade: false, timed: true }`
(ohne Note; `timed` legt fest, ob das Zeitlimit vorausgewählt ist).

`dp` ist die verlangte Anzahl Nachkommastellen; die Antwort darf um eine Einheit in der letzten Stelle abweichen.

### Prüfen und bauen

```
node tools/check-generators.js
node tools/build.js
```
