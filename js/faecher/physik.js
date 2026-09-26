/* Physik von Anfang an – für alle, die in der Schule keine Physik hatten.
   Schwerpunkt auf dem, was in einer technischen Ausbildung (z. B. Mechatronik) gebraucht wird:
   Mechanik, Druck, Wärme, Elektrizität und Magnetismus. Die Themen bauen aufeinander auf. */
(function () {
  "use strict";
  const { mcq, R, pick, round, num, eur, plot } = LernApp.u;
  const F = (s) => `<div class="formel">${s}</div>`;
  const merke = (s) => `<div class="merke"><b>Merke:</b> ${s}</div>`;
  const alltag = (s) => `<div class="beispiel"><b>Aus dem Alltag:</b> ${s}</div>`;

  // Verständnisfragen: [Frage, richtige Antwort, [falsche Antworten], Erklärung]
  const concept = (items) =>
    function () {
      const [q, right, wrong, why] = pick(items);
      return { q, mc: mcq(right, wrong), hint: "Lies im Tab „Lernen“ nach, wenn du unsicher bist.", steps: [`<b>${right}</b> – ${why}`] };
    };

  /* ---------- Schaltpläne ---------- */
  const battery = (x, y1, y2) => {
    const m = (y1 + y2) / 2;
    return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${m - 6}" class="wire"/><line x1="${x}" y1="${m + 6}" x2="${x}" y2="${y2}" class="wire"/>
      <line x1="${x - 16}" y1="${m - 6}" x2="${x + 16}" y2="${m - 6}" class="cell-long"/><line x1="${x - 8}" y1="${m + 6}" x2="${x + 8}" y2="${m + 6}" class="cell-short"/>`;
  };
  function series(labels, u) {
    const x1 = 30, x2 = 290, y1 = 30, y2 = 120;
    let g = `<polyline points="${x1},${(y1 + y2) / 2 - 6} ${x1},${y1} ${x2},${y1} ${x2},${y2} ${x1},${y2} ${x1},${(y1 + y2) / 2 + 6}" class="wire" fill="none"/>${battery(x1, y1, y2)}`;
    g += `<text x="${x1 - 10}" y="${(y1 + y2) / 2 + 4}" class="c-lab" text-anchor="end">${u || ""}</text>`;
    labels.forEach((l, i) => {
      const cx = x1 + ((i + 1) * (x2 - x1)) / (labels.length + 1);
      g += `<rect x="${cx - 24}" y="${y1 - 9}" width="48" height="18" class="res"/><text x="${cx}" y="${y1 - 16}" class="c-lab" text-anchor="middle">${l}</text>`;
    });
    return `<div class="plot wide"><svg viewBox="-10 0 320 140" role="img" aria-label="Reihenschaltung">${g}</svg></div>`;
  }
  function parallel(labels, u) {
    const x1 = 30, y1 = 20, y2 = 130;
    const xs = labels.map((_, i) => 140 + i * 90);
    const xe = xs[xs.length - 1];
    let g = `<polyline points="${x1},${(y1 + y2) / 2 - 6} ${x1},${y1} ${xe},${y1}" class="wire" fill="none"/><polyline points="${x1},${(y1 + y2) / 2 + 6} ${x1},${y2} ${xe},${y2}" class="wire" fill="none"/>${battery(x1, y1, y2)}`;
    g += `<text x="${x1 - 10}" y="${(y1 + y2) / 2 + 4}" class="c-lab" text-anchor="end">${u || ""}</text>`;
    xs.forEach((x, i) => {
      g += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" class="wire"/><rect x="${x - 9}" y="${(y1 + y2) / 2 - 24}" width="18" height="48" class="res"/>
        <text x="${x + 16}" y="${(y1 + y2) / 2 + 4}" class="c-lab">${labels[i]}</text>`;
      g += `<circle cx="${x}" cy="${y1}" r="3" class="node"/><circle cx="${x}" cy="${y2}" r="3" class="node"/>`;
    });
    return `<div class="plot wide"><svg viewBox="-10 0 ${xe + 80} 150" role="img" aria-label="Parallelschaltung">${g}</svg></div>`;
  }
  // Kraftpfeile an einem Punkt: gleiche Richtung, Gegenrichtung oder rechtwinklig
  const arrows = (a, b, mode) => {
    const L = (v) => Math.min(120, 24 + v * 1.6);
    const arr = (x1, y1, x2, y2, lab, cls, lx, ly) => {
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      const hx = x2 - ux * 11, hy = y2 - uy * 11;
      return `<line x1="${x1}" y1="${y1}" x2="${hx}" y2="${hy}" class="${cls}"/><polygon points="${x2},${y2} ${hx - uy * 6},${hy + ux * 6} ${hx + uy * 6},${hy - ux * 6}" class="${cls}-h"/>
        <text x="${lx}" y="${ly}" class="c-lab" text-anchor="middle">${lab}</text>`;
    };
    let g = "";
    if (mode === "gleich") {
      g += `<rect x="60" y="62" width="36" height="36" rx="3" class="res"/>`;
      g += arr(96, 72, 96 + L(a), 72, `F₁ = ${a} N`, "fa", 96 + L(a) / 2, 56);
      g += arr(96, 88, 96 + L(b), 88, `F₂ = ${b} N`, "fb", 96 + L(b) / 2, 108);
    } else if (mode === "gegen") {
      g += `<rect x="142" y="62" width="36" height="36" rx="3" class="res"/>`;
      g += arr(178, 80, 178 + L(a), 80, `F₁ = ${a} N`, "fa", 178 + L(a) / 2, 56);
      g += arr(142, 80, 142 - L(b), 80, `F₂ = ${b} N`, "fb", 142 - L(b) / 2, 56);
    } else {
      g += `<circle cx="100" cy="120" r="6" class="node"/>`;
      g += arr(100, 120, 100 + L(a), 120, `F₁ = ${a} N`, "fa", 100 + L(a) / 2, 140);
      g += arr(100, 120, 100, 120 - Math.min(100, L(b)), `F₂ = ${b} N`, "fb", 60, 120 - Math.min(100, L(b)) / 2);
    }
    const vb = mode === "rechtwinklig" ? "0 0 320 150" : "0 38 320 80";
    return `<div class="plot wide"><svg viewBox="${vb}" role="img" aria-label="Kraftpfeile">${g}</svg></div>`;
  };

  const topics = [];
  const T = (t) => topics.push(t);

  /* =====================================================================
     1  Größen, Einheiten, Formeln
     ===================================================================== */
  T({
    id: "groessen",
    title: "Größen, Einheiten & Formeln",
    short: "Die Sprache der Physik – hier fängst du an",
    formulas: [
      ["Physikalische Größe", "Größe = Zahlenwert · Einheit (z. B. 5 m)"],
      ["Basiseinheiten (SI)", "Meter m · Kilogramm kg · Sekunde s · Ampere A · Kelvin K"],
      ["Vorsilben", "k = 1.000 · M = 1.000.000 · m = 1/1.000 · µ = 1/1.000.000"],
      ["Formel umstellen (a = b · c)", "b = a ÷ c &nbsp;&nbsp; c = a ÷ b"],
    ],
    theory: `
      <p>Physik beschreibt, wie Dinge in der Natur und in der Technik funktionieren: Warum dreht sich ein Motor? Wie viel Kraft braucht ein Hydraulikzylinder? Dafür misst man <b>physikalische Größen</b>.</p>
      ${F("Größe = Zahlenwert · Einheit &nbsp;&nbsp; Beispiel: l = 2,5 m")}
      <p>Jede Größe hat ein <b>Formelzeichen</b> (ein Buchstabe) und eine <b>Einheit</b>:</p>
      <div class="tbl"><table>
        <tr><th>Größe</th><th>Formelzeichen</th><th>Einheit</th></tr>
        <tr><td>Länge / Weg</td><td>l, s</td><td>Meter (m)</td></tr>
        <tr><td>Masse</td><td>m</td><td>Kilogramm (kg)</td></tr>
        <tr><td>Zeit</td><td>t</td><td>Sekunde (s)</td></tr>
        <tr><td>Geschwindigkeit</td><td>v</td><td>Meter pro Sekunde (m/s)</td></tr>
        <tr><td>Kraft</td><td>F</td><td>Newton (N)</td></tr>
        <tr><td>Stromstärke</td><td>I</td><td>Ampere (A)</td></tr>
        <tr><td>Spannung</td><td>U</td><td>Volt (V)</td></tr>
        <tr><td>Temperatur</td><td>T bzw. ϑ</td><td>Kelvin (K) bzw. °C</td></tr>
      </table></div>
      <p>Die Buchstaben kommen oft aus dem Englischen oder Lateinischen: <b>v</b> wie <i>velocity</i>, <b>t</b> wie <i>time</i>, <b>F</b> wie <i>force</i>.</p>
      <h3>Formeln umstellen</h3>
      <p>Fast alle Formeln am Anfang haben die Form <b>a = b · c</b>. Wenn du a und b kennst und c suchst, teilst du:</p>
      ${F("s = v · t &nbsp;→&nbsp; v = s ÷ t &nbsp;→&nbsp; t = s ÷ v")}
      <div class="dreieck">
        <svg viewBox="0 0 160 120" role="img" aria-label="Formeldreieck"><polygon points="80,8 152,112 8,112" class="tri-shape"/><line x1="36" y1="72" x2="124" y2="72" class="wire"/><line x1="80" y1="72" x2="80" y2="112" class="wire"/>
        <text x="80" y="58" class="tri-lab" text-anchor="middle">s</text><text x="56" y="100" class="tri-lab" text-anchor="middle">v</text><text x="104" y="100" class="tri-lab" text-anchor="middle">t</text></svg>
        <p><b>Formeldreieck:</b> Halte die gesuchte Größe zu. Was übrig bleibt, ist die Formel: s zuhalten → v · t. t zuhalten → s ÷ v.</p>
      </div>
      ${merke("Rechne die Einheiten immer mit. Wenn am Ende die falsche Einheit herauskommt, hast du dich verrechnet.")}`,
    gens: [
      function () {
        const [a, b, c, na, nb, nc] = pick([
          ["s", "v", "t", "Weg", "Geschwindigkeit", "Zeit"],
          ["F", "m", "a", "Kraft", "Masse", "Beschleunigung"],
          ["U", "R", "I", "Spannung", "Widerstand", "Stromstärke"],
          ["W", "F", "s", "Arbeit", "Kraft", "Weg"],
          ["P", "U", "I", "Leistung", "Spannung", "Stromstärke"],
          ["M", "F", "r", "Drehmoment", "Kraft", "Hebelarm"],
        ]);
        const want = Math.random() < 0.5 ? b : c;
        const other = want === b ? c : b;
        const right = `${want} = ${a} ÷ ${other}`;
        return {
          q: `Die Formel lautet <span class="term">${a} = ${b} · ${c}</span> (${na} = ${nb} · ${nc}). Wie berechnest du <b>${want}</b>?`,
          mc: mcq(right, [`${want} = ${a} · ${other}`, `${want} = ${other} ÷ ${a}`, `${want} = ${a} − ${other}`]),
          hint: "Formeldreieck: Die gesuchte Größe zuhalten.",
          steps: [`${a} = ${b} · ${c} &nbsp;| ÷ ${other}`, `<b>${right}</b>`],
        };
      },
      function () {
        const [v, from, to, f] = pick([
          [2.5, "km", "m", 1000], [350, "mm", "m", 0.001], [1.5, "kN", "N", 1000], [4500, "g", "kg", 0.001],
          [0.25, "h", "min", 60], [2, "min", "s", 60], [750, "mA", "A", 0.001], [3.3, "kV", "V", 1000], [0.4, "MW", "kW", 1000], [80, "cm", "m", 0.01],
        ]);
        return {
          q: `Rechne um: <span class="term">${num(v)} ${from}</span> = ? ${to}`,
          fields: [{ label: to, ans: round(v * f, 6), dp: 3 }],
          hint: `1 ${from} = ${num(f, 6)} ${to}`,
          steps: [`${num(v)} · ${num(f, 6)} = <b>${num(v * f, 4)} ${to}</b>`],
        };
      },
      concept([
        ["Welche Größe ist eine Basisgröße?", "Länge", ["Kraft", "Geschwindigkeit", "Druck"], "Länge, Masse, Zeit, Stromstärke und Temperatur sind Basisgrößen. Die anderen werden daraus zusammengesetzt."],
        ["Welches Formelzeichen steht für die Masse?", "m", ["M", "g", "F"], "m = Masse (in kg). Achtung: M ist das Drehmoment."],
        ["In welcher Einheit wird die Kraft gemessen?", "Newton (N)", ["Kilogramm (kg)", "Joule (J)", "Watt (W)"], "Nach Isaac Newton. Kilogramm ist die Einheit der Masse, nicht der Kraft."],
        ["Was bedeutet die Vorsilbe „Milli“ (m)?", "ein Tausendstel", ["tausend", "ein Hundertstel", "eine Million"], "1 mm = 1/1.000 m, 1 mA = 1/1.000 A."],
        ["Was bedeutet die Vorsilbe „Kilo“ (k)?", "tausend", ["hundert", "ein Tausendstel", "eine Million"], "1 km = 1.000 m, 1 kW = 1.000 W."],
        ["Welche Einheit hat die Geschwindigkeit im SI-System?", "m/s", ["km/h", "m/s²", "s/m"], "Meter pro Sekunde. km/h ist im Alltag üblich, in Physik-Formeln rechnet man meist in m/s."],
      ]),
    ],
  });

  /* =====================================================================
     2  Bewegung
     ===================================================================== */
  T({
    id: "bewegung",
    title: "Bewegung",
    short: "Geschwindigkeit, Beschleunigung, freier Fall",
    formulas: [
      ["Geschwindigkeit", "v = s ÷ t"],
      ["Umrechnung", "km/h ÷ 3,6 = m/s &nbsp;&nbsp; m/s · 3,6 = km/h"],
      ["Beschleunigung", "a = Δv ÷ Δt &nbsp;(Einheit m/s²)"],
      ["Beschleunigung aus dem Stand", "v = a · t &nbsp;&nbsp; s = ½ · a · t²"],
      ["Freier Fall", "g ≈ 9,81 m/s² &nbsp;&nbsp; v = g · t &nbsp;&nbsp; h = ½ · g · t²"],
    ],
    theory: `
      <h3>Gleichförmige Bewegung</h3>
      <p>Ein Körper bewegt sich <b>gleichförmig</b>, wenn er in gleichen Zeiten gleiche Wege zurücklegt – also mit konstanter Geschwindigkeit.</p>
      ${F("v = s ÷ t &nbsp;&nbsp;(Geschwindigkeit = Weg ÷ Zeit)")}
      ${alltag("Ein Förderband bewegt Pakete 12 m weit in 8 s → v = 12 m ÷ 8 s = 1,5 m/s.")}
      <p>Im <b>Weg-Zeit-Diagramm</b> ist das eine Gerade. Je steiler, desto schneller:</p>
      ${plot({ fns: [{ f: (x) => 1.5 * x, label: "schnell", lx: 5.2 }, { f: (x) => 0.6 * x, label: "langsam", lx: 8.2 }], xr: [0, 10], yr: [0, 10], w: 300, h: 240, xl: "t", yl: "s" })}
      <p><b>Umrechnen:</b> 1 m/s = 3,6 km/h. Also: km/h ÷ 3,6 = m/s. Beispiel: 72 km/h = 20 m/s.</p>
      <h3>Beschleunigte Bewegung</h3>
      <p>Wird ein Körper schneller, ist er <b>beschleunigt</b>. Die Beschleunigung a sagt, um wie viel m/s die Geschwindigkeit <b>pro Sekunde</b> zunimmt.</p>
      ${F("a = Δv ÷ Δt &nbsp;&nbsp;&nbsp;(Δ heißt „Änderung von“)")}
      ${alltag("Ein Auto beschleunigt in 10 s von 0 auf 100 km/h (= 27,8 m/s): a = 27,8 ÷ 10 ≈ 2,8 m/s².")}
      <p>Startet ein Körper aus dem Stand, gilt: v = a · t und s = ½ · a · t².</p>
      <h3>Freier Fall</h3>
      <p>Alles, was fällt, wird von der Erde mit <b>g ≈ 9,81 m/s²</b> beschleunigt. Ohne Luftwiderstand fallen ein Hammer und eine Feder gleich schnell.</p>
      ${merke("Für Formeln immer in m, s und m/s rechnen – nicht in km/h!")}`,
    gens: [
      function () {
        const v = pick([0.5, 0.8, 1.2, 1.5, 2, 2.5, 4]), t = pick([4, 5, 8, 10, 12, 20, 30]);
        const s = round(v * t, 2);
        return {
          q: `Ein Förderband transportiert ein Werkstück ${num(s)} m weit. Das dauert ${t} s. Wie groß ist die Geschwindigkeit des Bandes?`,
          fields: [{ label: "v", ans: v, dp: 2, unit: "m/s" }],
          hint: "v = s ÷ t",
          steps: [`v = ${num(s)} m ÷ ${t} s = <b>${num(v)} m/s</b>`],
        };
      },
      function () {
        const kmh = pick([18, 36, 54, 72, 90, 108, 126]);
        const toMs = Math.random() < 0.6;
        return toMs
          ? { q: `Rechne ${kmh} km/h in m/s um.`, fields: [{ label: "v", ans: kmh / 3.6, dp: 2, unit: "m/s" }], hint: "km/h ÷ 3,6 = m/s", steps: [`${kmh} ÷ 3,6 = <b>${num(kmh / 3.6)} m/s</b>`] }
          : { q: `Rechne ${num(kmh / 3.6)} m/s in km/h um.`, fields: [{ label: "v", ans: kmh, dp: 2, unit: "km/h" }], hint: "m/s · 3,6 = km/h", steps: [`${num(kmh / 3.6)} · 3,6 = <b>${kmh} km/h</b>`] };
      },
      function () {
        const v = pick([18, 36, 54, 72, 90, 108]);
        const t = pick([4, 5, 6, 8, 10, 12]);
        const a = round(v / 3.6 / t, 2);
        return {
          q: `Ein Fahrzeug beschleunigt aus dem Stand in ${t} s auf ${v} km/h. Wie groß ist die Beschleunigung?`,
          fields: [{ label: "a", ans: a, dp: 2, unit: "m/s²" }],
          hint: "Erst km/h in m/s umrechnen, dann a = Δv ÷ Δt",
          steps: [`${v} km/h ÷ 3,6 = ${num(v / 3.6)} m/s`, `a = ${num(v / 3.6)} m/s ÷ ${t} s = <b>${num(a)} m/s²</b>`],
        };
      },
      function () {
        const a = pick([0.5, 1, 1.5, 2, 2.5, 3, 4]);
        const t = pick([2, 3, 4, 5, 6, 8, 10]);
        const s = round(0.5 * a * t * t, 2);
        return {
          q: `Ein Wagen startet aus dem Stand und beschleunigt ${t} s lang gleichmäßig mit ${num(a)} m/s². Welchen Weg legt er dabei zurück?`,
          fields: [{ label: "s", ans: s, dp: 2, unit: "m" }],
          hint: "s = ½ · a · t²",
          steps: [`s = 0,5 · ${num(a)} · ${t}² = 0,5 · ${num(a)} · ${t * t} = <b>${num(s)} m</b>`],
        };
      },
      function () {
        const t = pick([0.5, 1, 1.5, 2, 2.5, 3]);
        const askV = Math.random() < 0.5;
        const v = round(9.81 * t, 2), h = round(0.5 * 9.81 * t * t, 2);
        return askV
          ? { q: `Ein Schraubenschlüssel fällt vom Gerüst. Welche Geschwindigkeit hat er nach ${num(t)} s? (Luftwiderstand vernachlässigen, g = 9,81 m/s²)`, fields: [{ label: "v", ans: v, dp: 2, unit: "m/s" }], hint: "v = g · t", steps: [`v = 9,81 · ${num(t)} = <b>${num(v)} m/s</b> (≈ ${num(v * 3.6, 0)} km/h)`] }
          : { q: `Ein Stein fällt ${num(t)} s lang frei nach unten. Wie tief ist er gefallen? (g = 9,81 m/s²)`, fields: [{ label: "h", ans: h, dp: 2, unit: "m" }], hint: "h = ½ · g · t²", steps: [`h = 0,5 · 9,81 · ${num(t)}² = <b>${num(h)} m</b>`] };
      },
      concept([
        ["Was bedeutet eine Beschleunigung von 2 m/s²?", "Die Geschwindigkeit nimmt jede Sekunde um 2 m/s zu.", ["Der Körper fährt 2 m pro Sekunde.", "Der Körper legt 2 m in 2 s zurück.", "Der Körper bremst mit 2 km/h."], "Beschleunigung = Geschwindigkeitsänderung pro Sekunde."],
        ["Wie sieht eine gleichförmige Bewegung im Weg-Zeit-Diagramm aus?", "als Gerade", ["als Parabel", "als waagrechte Linie", "als Kreis"], "Gleiche Zeit → gleicher Weg dazu. Eine waagrechte Linie hieße: Der Körper steht still."],
        ["Eine Feder und ein Hammer fallen im luftleeren Raum. Was passiert?", "Beide kommen gleichzeitig unten an.", ["Der Hammer ist zuerst unten.", "Die Feder ist zuerst unten.", "Die Feder fällt gar nicht."], "Ohne Luftwiderstand werden alle Körper gleich stark beschleunigt (g ≈ 9,81 m/s²)."],
        ["Was ist schneller: 20 m/s oder 60 km/h?", "20 m/s", ["60 km/h", "beide gleich schnell", "kann man nicht vergleichen"], "20 m/s · 3,6 = 72 km/h, also schneller als 60 km/h."],
      ]),
    ],
  });

  /* =====================================================================
     3  Kräfte
     ===================================================================== */
  T({
    id: "kraefte",
    title: "Kräfte",
    short: "Newton, Gewichtskraft, Reibung, Federn",
    formulas: [
      ["Grundgesetz der Mechanik", "F = m · a"],
      ["Gewichtskraft", "F<sub>G</sub> = m · g &nbsp;(g = 9,81 N/kg)"],
      ["Kräfte in gleicher Richtung", "F<sub>R</sub> = F₁ + F₂"],
      ["Kräfte in Gegenrichtung", "F<sub>R</sub> = F₁ − F₂"],
      ["Rechtwinklige Kräfte", "F<sub>R</sub> = √(F₁² + F₂²)"],
      ["Reibungskraft", "F<sub>R</sub> = μ · F<sub>N</sub>"],
      ["Federkraft (Hookesches Gesetz)", "F = D · s"],
    ],
    theory: `
      <p>Eine <b>Kraft</b> kann einen Körper <b>verformen</b> oder seine <b>Bewegung ändern</b> (schneller, langsamer, andere Richtung). Man misst sie in <b>Newton (N)</b>.</p>
      <p>Kräfte zeichnet man als <b>Pfeil</b>: Der Pfeil zeigt die Richtung, seine Länge den Betrag und sein Anfang den Angriffspunkt.</p>
      <h3>Masse und Gewichtskraft</h3>
      <p>Die <b>Masse</b> (kg) ist überall gleich. Die <b>Gewichtskraft</b> (N) ist die Kraft, mit der die Erde an einem Körper zieht:</p>
      ${F("F<sub>G</sub> = m · g &nbsp;&nbsp; g = 9,81 N/kg")}
      ${alltag("Ein 1-kg-Paket drückt mit rund 10 N auf deine Hand. Auf dem Mond wären es nur etwa 1,6 N – die Masse bleibt trotzdem 1 kg.")}
      <h3>Kraft und Beschleunigung</h3>
      ${F("F = m · a &nbsp;&nbsp; 1 N = 1 kg · m/s²")}
      <p>Je schwerer ein Körper, desto mehr Kraft braucht man, um ihn gleich stark zu beschleunigen.</p>
      <h3>Kräfte zusammensetzen</h3>
      ${arrows(40, 25, "gegen")}
      <ul><li><b>Gleiche Richtung:</b> addieren (zwei Leute ziehen gemeinsam)</li>
      <li><b>Entgegengesetzt:</b> subtrahieren (Tauziehen) – der Stärkere gewinnt</li>
      <li><b>Rechtwinklig:</b> Satz des Pythagoras</li></ul>
      <p><b>Wechselwirkung:</b> Übt ein Körper eine Kraft auf einen anderen aus, wirkt eine gleich große Gegenkraft zurück („actio = reactio“).</p>
      <h3>Reibung und Federn</h3>
      <p>Die <b>Reibungskraft</b> hängt davon ab, wie stark der Körper auf die Unterlage drückt (Normalkraft F<sub>N</sub>) und von der Reibungszahl μ (Stahl auf Stahl ≈ 0,15, Gummi auf Asphalt ≈ 0,8).</p>
      <p>Eine <b>Feder</b> dehnt sich proportional zur Kraft: F = D · s. D ist die Federkonstante (z. B. in N/cm).</p>`,
    gens: [
      function () {
        const m = pick([0.5, 2, 5, 12, 25, 40, 75, 150]);
        return {
          q: `Ein Motor hat eine Masse von ${num(m)} kg. Wie groß ist seine Gewichtskraft? (g = 9,81 N/kg)`,
          fields: [{ label: "F_G", ans: round(m * 9.81, 2), dp: 2, unit: "N" }],
          hint: "F_G = m · g",
          steps: [`F<sub>G</sub> = ${num(m)} kg · 9,81 N/kg = <b>${num(m * 9.81)} N</b>`],
        };
      },
      function () {
        const m = pick([2, 5, 10, 20, 50, 80, 200, 1200]);
        const a = pick([0.5, 1, 1.5, 2, 3, 4]);
        const askF = Math.random() < 0.6;
        return askF
          ? { q: `Ein Wagen mit ${num(m)} kg soll mit ${num(a)} m/s² beschleunigt werden. Welche Kraft ist nötig (ohne Reibung)?`, fields: [{ label: "F", ans: m * a, dp: 2, unit: "N" }], hint: "F = m · a", steps: [`F = ${num(m)} kg · ${num(a)} m/s² = <b>${num(m * a)} N</b>`] }
          : { q: `Auf einen Körper mit ${num(m)} kg wirkt eine Kraft von ${num(m * a)} N. Wie stark wird er beschleunigt?`, fields: [{ label: "a", ans: a, dp: 2, unit: "m/s²" }], hint: "a = F ÷ m", steps: [`a = ${num(m * a)} N ÷ ${num(m)} kg = <b>${num(a)} m/s²</b>`] };
      },
      function () {
        const mode = pick(["gleich", "gegen", "rechtwinklig"]);
        let a, b;
        if (mode === "rechtwinklig") [a, b] = pick([[30, 40], [60, 80], [9, 12], [50, 120], [20, 30], [35, 25]]);
        else { a = R(2, 12) * 5; b = R(1, 10) * 5; if (mode === "gegen" && b >= a) [a, b] = [b + 5, a]; }
        const res = mode === "gleich" ? a + b : mode === "gegen" ? a - b : round(Math.hypot(a, b), 2);
        const txt = { gleich: "in die gleiche Richtung", gegen: "in entgegengesetzte Richtungen", rechtwinklig: "im rechten Winkel zueinander" }[mode];
        return {
          q: `Zwei Kräfte F₁ = ${a} N und F₂ = ${b} N greifen am selben Punkt an und wirken ${txt}. Wie groß ist die resultierende Kraft?`,
          fig: arrows(a, b, mode),
          fields: [{ label: "F_R", ans: res, dp: 2, unit: "N" }],
          hint: mode === "gleich" ? "Gleiche Richtung: addieren" : mode === "gegen" ? "Gegenrichtung: subtrahieren" : "Rechtwinklig: Satz des Pythagoras",
          steps: [mode === "gleich" ? `F<sub>R</sub> = ${a} + ${b} = <b>${res} N</b>` : mode === "gegen" ? `F<sub>R</sub> = ${a} − ${b} = <b>${res} N</b> (in Richtung von F₁)` : `F<sub>R</sub> = √(${a}² + ${b}²) = √${a * a + b * b} ≈ <b>${num(res)} N</b>`],
        };
      },
      function () {
        const [mat, mu] = pick([["Stahl auf Stahl (geschmiert)", 0.1], ["Stahl auf Stahl", 0.15], ["Holz auf Holz", 0.4], ["Gummi auf Beton", 0.8]]);
        const FN = pick([100, 200, 500, 800, 1000, 1500]);
        return {
          q: `Eine Kiste drückt mit ${num(FN)} N auf den Boden. Die Reibungszahl beträgt μ = ${num(mu)} (${mat}). Wie groß ist die Reibungskraft?`,
          fields: [{ label: "F_R", ans: round(mu * FN, 2), dp: 2, unit: "N" }],
          hint: "F_R = μ · F_N",
          steps: [`F<sub>R</sub> = ${num(mu)} · ${num(FN)} N = <b>${num(mu * FN)} N</b>`],
        };
      },
      function () {
        const D = pick([2, 4, 5, 8, 10, 20]);
        const s = pick([1.5, 2, 3, 4, 5, 6]);
        const askS = Math.random() < 0.5;
        return askS
          ? { q: `Eine Feder hat die Federkonstante D = ${D} N/cm. Um wie viel cm dehnt sie sich bei einer Kraft von ${num(D * s)} N?`, fields: [{ label: "s", ans: s, dp: 2, unit: "cm" }], hint: "F = D · s → s = F ÷ D", steps: [`s = ${num(D * s)} N ÷ ${D} N/cm = <b>${num(s)} cm</b>`] }
          : { q: `Eine Feder mit D = ${D} N/cm wird um ${num(s)} cm gedehnt. Welche Kraft wirkt?`, fields: [{ label: "F", ans: D * s, dp: 2, unit: "N" }], hint: "F = D · s", steps: [`F = ${D} N/cm · ${num(s)} cm = <b>${num(D * s)} N</b>`] };
      },
      concept([
        ["Was ist der Unterschied zwischen Masse und Gewichtskraft?", "Die Masse ist überall gleich, die Gewichtskraft hängt vom Ort ab.", ["Es gibt keinen Unterschied.", "Die Gewichtskraft ist überall gleich, die Masse hängt vom Ort ab.", "Beide werden in Kilogramm gemessen."], "Masse in kg, Gewichtskraft in N. Auf dem Mond wiegt man weniger, hat aber dieselbe Masse."],
        ["Was kann eine Kraft bewirken?", "Einen Körper verformen oder seine Bewegung ändern", ["Nur einen Körper erwärmen", "Nur die Masse eines Körpers ändern", "Nur einen Körper anhalten"], "Verformung oder Bewegungsänderung sind die beiden Wirkungen einer Kraft."],
        ["Du drückst mit 50 N gegen eine Wand. Mit welcher Kraft drückt die Wand zurück?", "50 N", ["0 N", "25 N", "100 N"], "Wechselwirkungsprinzip: Kraft und Gegenkraft sind gleich groß und entgegengesetzt."],
        ["Warum schmiert man Lager und Führungen?", "Um die Reibung zu verringern", ["Um die Masse zu erhöhen", "Um die Gewichtskraft zu verringern", "Damit das Metall leitet"], "Schmierstoffe senken die Reibungszahl μ – weniger Verschleiß und Wärme."],
      ]),
    ],
  });

  /* =====================================================================
     4  Drehmoment & Hebel
     ===================================================================== */
  T({
    id: "drehmoment",
    title: "Drehmoment & Hebel",
    short: "Schraubenschlüssel, Hebelgesetz, Gleichgewicht",
    formulas: [
      ["Drehmoment", "M = F · r &nbsp;(Einheit Nm)"],
      ["Hebelgesetz", "F₁ · r₁ = F₂ · r₂"],
      ["Gleichgewicht", "Summe linksdrehend = Summe rechtsdrehend"],
    ],
    theory: `
      <p>Wenn eine Kraft etwas <b>drehen</b> soll – eine Schraube, ein Rad, eine Welle – kommt es nicht nur auf die Kraft an, sondern auch auf den <b>Abstand</b> zum Drehpunkt, den <b>Hebelarm r</b>.</p>
      ${F("M = F · r &nbsp;&nbsp;(Drehmoment = Kraft · Hebelarm, Einheit Newtonmeter Nm)")}
      ${alltag("Eine Radmutter soll mit 120 Nm angezogen werden. Mit einem 0,4 m langen Schlüssel brauchst du 120 ÷ 0,4 = 300 N. Mit einer 0,6 m langen Verlängerung nur noch 200 N.")}
      <p>In der Werkstatt benutzt du dafür einen <b>Drehmomentschlüssel</b>: Er „klickt“, wenn das eingestellte Drehmoment erreicht ist.</p>
      <h3>Hebelgesetz</h3>
      <p>Ein Hebel ist im <b>Gleichgewicht</b>, wenn die Drehmomente links und rechts gleich sind:</p>
      ${F("F₁ · r₁ = F₂ · r₂")}
      <ul><li><b>Zweiseitiger Hebel:</b> Drehpunkt in der Mitte (Wippe, Zange, Brechstange)</li>
      <li><b>Einseitiger Hebel:</b> Drehpunkt am Ende (Schubkarre, Nussknacker)</li></ul>
      ${merke("Langer Hebelarm → wenig Kraft nötig. Dafür bewegst du das Ende weiter.")}`,
    gens: [
      function () {
        const Fk = pick([50, 80, 100, 150, 200, 250]);
        const r = pick([0.15, 0.2, 0.25, 0.3, 0.4, 0.5]);
        return {
          q: `Du drückst mit ${Fk} N am Ende eines ${num(r * 100)} cm langen Schraubenschlüssels. Wie groß ist das Drehmoment?`,
          fields: [{ label: "M", ans: round(Fk * r, 2), dp: 2, unit: "Nm" }],
          hint: "M = F · r – den Hebelarm in Meter umrechnen!",
          steps: [`r = ${num(r * 100)} cm = ${num(r)} m`, `M = ${Fk} N · ${num(r)} m = <b>${num(Fk * r)} Nm</b>`],
        };
      },
      function () {
        const M = pick([20, 25, 40, 60, 90, 120, 150]);
        const r = pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6]);
        return {
          q: `Eine Schraube soll mit ${M} Nm angezogen werden. Der Schlüssel ist ${num(r * 100)} cm lang. Welche Kraft musst du am Ende aufbringen?`,
          fields: [{ label: "F", ans: round(M / r, 2), dp: 2, unit: "N" }],
          hint: "F = M ÷ r",
          steps: [`F = ${M} Nm ÷ ${num(r)} m = <b>${num(M / r)} N</b>`],
        };
      },
      function () {
        const r1 = pick([0.2, 0.3, 0.5, 0.8, 1, 1.2]);
        const r2 = pick([0.1, 0.2, 0.25, 0.4, 0.6].filter((x) => x !== r1));
        const F1 = pick([100, 200, 300, 400, 600]);
        const F2 = round((F1 * r1) / r2, 2);
        return {
          q: `An einer Wippe sitzt links ein Gewicht von ${F1} N im Abstand ${num(r1)} m vom Drehpunkt. Welche Kraft muss rechts im Abstand ${num(r2)} m wirken, damit Gleichgewicht herrscht?`,
          fields: [{ label: "F₂", ans: F2, dp: 2, unit: "N" }],
          hint: "F₁ · r₁ = F₂ · r₂",
          steps: [`${F1} · ${num(r1)} = F₂ · ${num(r2)}`, `F₂ = ${num(F1 * r1)} ÷ ${num(r2)} = <b>${num(F2)} N</b>`],
        };
      },
      concept([
        ["Eine Schraube sitzt fest. Was hilft am meisten?", "Einen längeren Schlüssel verwenden", ["Einen kürzeren Schlüssel verwenden", "Näher an der Schraube anfassen", "Schneller drehen"], "Längerer Hebelarm → größeres Drehmoment bei gleicher Kraft."],
        ["In welcher Einheit wird das Drehmoment angegeben?", "Newtonmeter (Nm)", ["Newton (N)", "Joule pro Sekunde", "Kilogramm (kg)"], "M = F · r → N · m = Nm."],
        ["Welches Werkzeug ist ein einseitiger Hebel?", "Schubkarre", ["Wippe", "Schere", "Zange"], "Bei der Schubkarre liegt der Drehpunkt (Rad) am Ende, Last und Kraft auf derselben Seite."],
        ["Wozu dient ein Drehmomentschlüssel?", "Schrauben mit einem genau festgelegten Drehmoment anziehen", ["Schrauben möglichst fest anziehen", "Die Drehzahl messen", "Gewinde schneiden"], "Zu fest kann das Gewinde oder Bauteil beschädigen, zu locker kann sich lösen."],
      ]),
    ],
  });

  /* =====================================================================
     5  Einfache Maschinen & Getriebe
     ===================================================================== */
  T({
    id: "maschinen",
    title: "Einfache Maschinen & Getriebe",
    short: "Rollen, Flaschenzug, schiefe Ebene, Übersetzung",
    formulas: [
      ["Goldene Regel der Mechanik", "Kraft · Weg bleibt gleich: Was man an Kraft spart, muss man an Weg zusetzen"],
      ["Flaschenzug (n tragende Seile)", "F = G ÷ n &nbsp;&nbsp; Zugweg s = n · h"],
      ["Schiefe Ebene", "F = G · h ÷ l"],
      ["Übersetzung", "i = z₂ ÷ z₁ = n₁ ÷ n₂"],
      ["Drehmoment am Abtrieb", "M₂ = M₁ · i (ohne Verluste)"],
    ],
    theory: `
      <p>Maschinen helfen, Kräfte umzuformen. Dabei gilt immer die <b>goldene Regel der Mechanik</b>:</p>
      ${merke("Was man an Kraft spart, muss man an Weg zusetzen. Arbeit kann man nicht sparen.")}
      <h3>Rollen und Flaschenzug</h3>
      <ul><li><b>Feste Rolle:</b> ändert nur die Richtung der Kraft</li>
      <li><b>Lose Rolle:</b> halbiert die Kraft, der Seilweg verdoppelt sich</li>
      <li><b>Flaschenzug:</b> Die Last verteilt sich auf n tragende Seilstücke</li></ul>
      ${F("F = G ÷ n &nbsp;&nbsp;&nbsp; s = n · h")}
      ${alltag("Ein Motorblock (2.000 N) hängt an 4 tragenden Seilen: Du ziehst mit 500 N. Um ihn 1 m anzuheben, ziehst du 4 m Seil.")}
      <h3>Schiefe Ebene</h3>
      <p>Eine Rampe der Länge l zur Höhe h verringert die Kraft: F = G · h ÷ l.</p>
      <h3>Zahnradgetriebe</h3>
      <p>Treibt ein kleines Zahnrad (z₁ Zähne) ein großes (z₂ Zähne) an, dreht das große <b>langsamer</b>, aber mit <b>mehr Drehmoment</b>. Das Verhältnis heißt <b>Übersetzung i</b>:</p>
      ${F("i = z₂ ÷ z₁ &nbsp;&nbsp; n₂ = n₁ ÷ i &nbsp;&nbsp; M₂ = M₁ · i")}
      ${alltag("Beim Fahrrad: Vorne großes Kettenblatt, hinten kleines Ritzel → schnell, aber schwer zu treten. Im ersten Gang ist es umgekehrt.")}`,
    gens: [
      function () {
        const n = pick([2, 3, 4, 6]);
        const G = pick([600, 900, 1200, 1800, 2400]);
        const h = pick([0.5, 1, 1.5, 2]);
        const askS = Math.random() < 0.4;
        return askS
          ? { q: `Mit einem Flaschenzug mit ${n} tragenden Seilstücken wird eine Last ${num(h)} m hoch gehoben. Wie viel Seil musst du ziehen?`, fields: [{ label: "s", ans: n * h, dp: 2, unit: "m" }], hint: "s = n · h", steps: [`s = ${n} · ${num(h)} m = <b>${num(n * h)} m</b>`] }
          : { q: `Eine Last von ${num(G)} N hängt an einem Flaschenzug mit ${n} tragenden Seilstücken. Mit welcher Kraft musst du ziehen (ohne Reibung)?`, fields: [{ label: "F", ans: G / n, dp: 2, unit: "N" }], hint: "F = G ÷ n", steps: [`F = ${num(G)} N ÷ ${n} = <b>${num(G / n)} N</b>`] };
      },
      function () {
        const G = pick([400, 600, 800, 1000, 1500]);
        const h = pick([0.5, 0.8, 1, 1.2]);
        const l = pick([2, 3, 4, 5, 6]);
        return {
          q: `Ein Fass (Gewichtskraft ${num(G)} N) wird über eine ${l} m lange Rampe auf eine ${num(h)} m hohe Ladefläche gerollt. Welche Kraft ist nötig (ohne Reibung)?`,
          fields: [{ label: "F", ans: round((G * h) / l, 2), dp: 2, unit: "N" }],
          hint: "F = G · h ÷ l",
          steps: [`F = ${num(G)} · ${num(h)} ÷ ${l} = <b>${num((G * h) / l)} N</b>`],
        };
      },
      function () {
        const z1 = pick([10, 12, 15, 20, 24]);
        const i = pick([2, 2.5, 3, 4]);
        const z2 = z1 * i;
        const n1 = pick([600, 900, 1200, 1500, 3000]);
        const M1 = pick([5, 8, 10, 12, 20]);
        const ask = R(0, 2);
        if (ask === 0) return { q: `Ein Antriebsrad hat ${z1} Zähne, das Abtriebsrad ${z2} Zähne. Wie groß ist die Übersetzung i?`, fields: [{ label: "i", ans: i, dp: 2 }], hint: "i = z₂ ÷ z₁", steps: [`i = ${z2} ÷ ${z1} = <b>${num(i)}</b>`] };
        if (ask === 1) return { q: `Ein Motor dreht mit ${n1} U/min. Das Getriebe hat die Übersetzung i = ${num(i)}. Wie schnell dreht die Abtriebswelle?`, fields: [{ label: "n₂", ans: n1 / i, dp: 2, unit: "U/min" }], hint: "n₂ = n₁ ÷ i", steps: [`n₂ = ${n1} ÷ ${num(i)} = <b>${num(n1 / i)} U/min</b>`] };
        return { q: `Ein Motor liefert ein Drehmoment von ${M1} Nm. Das Getriebe hat die Übersetzung i = ${num(i)}. Welches Drehmoment steht am Abtrieb zur Verfügung (ohne Verluste)?`, fields: [{ label: "M₂", ans: M1 * i, dp: 2, unit: "Nm" }], hint: "M₂ = M₁ · i", steps: [`M₂ = ${M1} Nm · ${num(i)} = <b>${num(M1 * i)} Nm</b>`] };
      },
      concept([
        ["Was bewirkt eine feste Rolle?", "Sie ändert nur die Richtung der Kraft.", ["Sie halbiert die Kraft.", "Sie verdoppelt die Kraft.", "Sie verkürzt den Seilweg."], "Mit einer festen Rolle kannst du nach unten ziehen, um nach oben zu heben – die Kraft bleibt gleich."],
        ["Ein Getriebe verringert die Drehzahl. Was passiert mit dem Drehmoment?", "Es wird größer.", ["Es wird kleiner.", "Es bleibt gleich.", "Es wird null."], "Langsamer, aber kräftiger – deshalb haben Akkuschrauber einen „Gang 1“ für feste Schrauben."],
        ["Was sagt die goldene Regel der Mechanik?", "Was man an Kraft spart, muss man an Weg zusetzen.", ["Mit Maschinen kann man Arbeit sparen.", "Jede Maschine verdoppelt die Kraft.", "Kraft und Weg werden immer kleiner."], "Die Arbeit W = F · s bleibt gleich (ohne Reibung)."],
      ]),
    ],
  });

  /* =====================================================================
     6  Arbeit, Energie, Leistung
     ===================================================================== */
  T({
    id: "energie",
    title: "Arbeit, Energie & Leistung",
    short: "Joule, Watt, Energieumwandlung, Wirkungsgrad",
    formulas: [
      ["Mechanische Arbeit", "W = F · s &nbsp;(1 J = 1 Nm)"],
      ["Hubarbeit / Lageenergie", "W = E<sub>pot</sub> = m · g · h"],
      ["Bewegungsenergie", "E<sub>kin</sub> = ½ · m · v²"],
      ["Leistung", "P = W ÷ t &nbsp;(1 W = 1 J/s)"],
      ["Wirkungsgrad", "η = P<sub>ab</sub> ÷ P<sub>zu</sub> &nbsp;(immer &lt; 100 %)"],
    ],
    theory: `
      <h3>Arbeit</h3>
      <p>In der Physik wird <b>Arbeit</b> verrichtet, wenn eine Kraft einen Körper entlang eines Weges bewegt:</p>
      ${F("W = F · s &nbsp;&nbsp;(Einheit Joule J = Nm)")}
      ${alltag("Du hebst eine 20-kg-Kiste (≈ 196 N) 1,5 m hoch auf ein Regal: W = 196 N · 1,5 m ≈ 294 J.")}
      <h3>Energie</h3>
      <p><b>Energie</b> ist gespeicherte Arbeit – die Fähigkeit, Arbeit zu verrichten. Sie geht nie verloren, sondern wird nur <b>umgewandelt</b> (Energieerhaltung).</p>
      <ul><li><b>Lageenergie:</b> E<sub>pot</sub> = m · g · h (eine hochgehobene Last)</li>
      <li><b>Bewegungsenergie:</b> E<sub>kin</sub> = ½ · m · v² (ein fahrendes Auto) – doppelte Geschwindigkeit bedeutet <b>vierfache</b> Energie!</li>
      <li>Außerdem: elektrische Energie, Wärme, chemische Energie (Akku, Benzin), Spannenergie (Feder)</li></ul>
      <h3>Leistung</h3>
      <p>Die <b>Leistung</b> gibt an, wie schnell Arbeit verrichtet wird:</p>
      ${F("P = W ÷ t &nbsp;&nbsp;(Einheit Watt W = J/s)")}
      <h3>Wirkungsgrad</h3>
      <p>Keine Maschine wandelt Energie vollständig in Nutzenergie um – ein Teil wird zu Wärme (Reibung). Der <b>Wirkungsgrad η</b> (sprich „eta“) gibt den nutzbaren Anteil an:</p>
      ${F("η = P<sub>ab</sub> ÷ P<sub>zu</sub>")}
      ${alltag("Ein Elektromotor nimmt 2.000 W auf und gibt 1.700 W mechanisch ab: η = 1.700 ÷ 2.000 = 0,85 = 85 %. Die restlichen 300 W werden zu Wärme.")}`,
    gens: [
      function () {
        const Fk = pick([50, 120, 200, 350, 500, 800]);
        const s = pick([1.5, 2, 3, 4, 5, 10]);
        return { q: `Ein Werkstück wird mit einer Kraft von ${Fk} N ${num(s)} m weit geschoben. Wie viel Arbeit wird verrichtet?`, fields: [{ label: "W", ans: Fk * s, dp: 2, unit: "J" }], hint: "W = F · s", steps: [`W = ${Fk} N · ${num(s)} m = <b>${num(Fk * s)} J</b>`] };
      },
      function () {
        const m = pick([5, 10, 20, 25, 50, 80, 200]);
        const h = pick([0.8, 1.2, 1.5, 2, 3, 5, 10]);
        const E = round(m * 9.81 * h, 2);
        return { q: `Ein Kran hebt eine Last von ${m} kg um ${num(h)} m an. Wie viel Lageenergie gewinnt die Last? (g = 9,81 N/kg)`, fields: [{ label: "E_pot", ans: E, dp: 2, unit: "J" }], hint: "E_pot = m · g · h", steps: [`E = ${m} · 9,81 · ${num(h)} = <b>${num(E)} J</b>`] };
      },
      function () {
        const m = pick([2, 10, 50, 80, 1000, 1500]);
        const v = pick([2, 3, 5, 10, 15, 20]);
        const E = 0.5 * m * v * v;
        return { q: `Ein Körper mit ${num(m)} kg bewegt sich mit ${v} m/s. Wie groß ist seine Bewegungsenergie?`, fields: [{ label: "E_kin", ans: E, dp: 2, unit: "J" }], hint: "E_kin = ½ · m · v²", steps: [`E = 0,5 · ${num(m)} · ${v}² = 0,5 · ${num(m)} · ${v * v} = <b>${num(E)} J</b>`] };
      },
      function () {
        const W = pick([600, 1200, 3000, 4500, 9000, 12000]);
        const t = pick([2, 3, 5, 6, 10, 20, 30]);
        return { q: `Ein Motor verrichtet in ${t} s eine Arbeit von ${num(W)} J. Wie groß ist seine Leistung?`, fields: [{ label: "P", ans: round(W / t, 2), dp: 2, unit: "W" }], hint: "P = W ÷ t", steps: [`P = ${num(W)} J ÷ ${t} s = <b>${num(W / t)} W</b>`] };
      },
      function () {
        const Pzu = pick([500, 800, 1000, 1500, 2000, 4000]);
        const eta = pick([0.6, 0.7, 0.75, 0.8, 0.85, 0.9]);
        const Pab = Pzu * eta;
        const askEta = Math.random() < 0.5;
        return askEta
          ? { q: `Ein Motor nimmt ${num(Pzu)} W elektrische Leistung auf und gibt ${num(Pab)} W mechanische Leistung ab. Wie groß ist der Wirkungsgrad in Prozent?`, fields: [{ label: "η", ans: eta * 100, dp: 2, unit: "%" }], hint: "η = P_ab ÷ P_zu", steps: [`η = ${num(Pab)} ÷ ${num(Pzu)} = ${num(eta)} = <b>${num(eta * 100)} %</b>`] }
          : { q: `Ein Motor hat einen Wirkungsgrad von ${num(eta * 100)} % und nimmt ${num(Pzu)} W auf. Wie viel Leistung gibt er mechanisch ab?`, fields: [{ label: "P_ab", ans: Pab, dp: 2, unit: "W" }], hint: "P_ab = η · P_zu", steps: [`P<sub>ab</sub> = ${num(eta)} · ${num(Pzu)} W = <b>${num(Pab)} W</b>`] };
      },
      concept([
        ["Welche Energieumwandlung findet in einem Elektromotor statt?", "elektrische Energie → Bewegungsenergie (+ Wärme)", ["Bewegungsenergie → elektrische Energie", "Wärme → elektrische Energie", "chemische Energie → Lageenergie"], "Der Generator macht es umgekehrt: Bewegung → Strom."],
        ["Ein Auto fährt doppelt so schnell. Wie ändert sich seine Bewegungsenergie?", "Sie wird viermal so groß.", ["Sie verdoppelt sich.", "Sie bleibt gleich.", "Sie halbiert sich."], "E = ½ · m · v²: Die Geschwindigkeit geht im Quadrat ein. Deshalb ist der Bremsweg bei hohem Tempo so lang."],
        ["Kann ein Wirkungsgrad über 100 % liegen?", "Nein, es geht immer Energie als Wärme verloren.", ["Ja, bei sehr guten Motoren.", "Ja, wenn man Öl verwendet.", "Nur bei Elektromotoren."], "Energie kann nicht aus dem Nichts entstehen. Es gibt immer Verluste."],
        ["Was ist 1 Watt?", "1 Joule pro Sekunde", ["1 Newton pro Meter", "1 Joule mal Sekunde", "1 Volt pro Ampere"], "Leistung = Energie pro Zeit."],
      ]),
    ],
  });

  /* =====================================================================
     7  Drehbewegung
     ===================================================================== */
  T({
    id: "drehung",
    title: "Drehbewegung",
    short: "Drehzahl, Frequenz, Umfangsgeschwindigkeit",
    formulas: [
      ["Drehzahl", "n in 1/min (U/min) &nbsp;&nbsp; n in 1/s = n in 1/min ÷ 60"],
      ["Frequenz und Periodendauer", "f = 1 ÷ T &nbsp;&nbsp; T = 1 ÷ f &nbsp;(Hz = 1/s)"],
      ["Umfangsgeschwindigkeit", "v = π · d · n"],
    ],
    theory: `
      <p>Motoren, Wellen, Bohrer und Räder <b>drehen</b> sich. Wie schnell, gibt die <b>Drehzahl n</b> an: Umdrehungen pro Minute (U/min oder 1/min).</p>
      <h3>Frequenz und Periodendauer</h3>
      <p>Die <b>Periodendauer T</b> ist die Zeit für eine Umdrehung (oder Schwingung). Die <b>Frequenz f</b> sagt, wie viele davon pro Sekunde stattfinden:</p>
      ${F("f = 1 ÷ T &nbsp;&nbsp;(Einheit Hertz, 1 Hz = 1 pro Sekunde)")}
      ${alltag("Unser Netzstrom hat 50 Hz – er wechselt 50-mal pro Sekunde die Richtung. Eine Periode dauert 1/50 s = 0,02 s.")}
      <p>Umrechnen: 3.000 U/min ÷ 60 = 50 U/s = 50 Hz.</p>
      <h3>Umfangsgeschwindigkeit</h3>
      <p>Ein Punkt am Rand einer drehenden Scheibe legt bei jeder Umdrehung den Umfang π · d zurück:</p>
      ${F("v = π · d · n")}
      <p>Beim Drehen, Fräsen und Bohren heißt das <b>Schnittgeschwindigkeit</b> – sie muss zum Werkstoff passen, sonst wird das Werkzeug zu heiß oder stumpf.</p>
      ${alltag("Ein Bohrer mit 10 mm Durchmesser bei 800 U/min: v = π · 0,01 m · 800/min ≈ 25 m/min.")}
      ${merke("Durchmesser in Meter einsetzen. Mit n in 1/min kommt v in m/min heraus.")}`,
    gens: [
      function () {
        const d = pick([6, 8, 10, 12, 16, 20, 25, 32]);
        const n = pick([400, 500, 630, 800, 1000, 1250, 1600]);
        const v = round(Math.PI * (d / 1000) * n, 2);
        return { q: `Ein Bohrer mit ${d} mm Durchmesser dreht mit ${n} U/min. Wie groß ist die Schnittgeschwindigkeit in m/min?`, fields: [{ label: "v", ans: v, dp: 2, unit: "m/min" }], hint: "v = π · d · n, d in Meter", steps: [`d = ${d} mm = ${num(d / 1000, 3)} m`, `v = π · ${num(d / 1000, 3)} · ${n} ≈ <b>${num(v)} m/min</b>`] };
      },
      function () {
        const d = pick([20, 40, 50, 80, 100]);
        const v = pick([60, 80, 100, 120, 150, 200]);
        const n = round(v / (Math.PI * d / 1000), 0);
        return { q: `Eine Welle mit ${d} mm Durchmesser soll mit einer Schnittgeschwindigkeit von ${v} m/min gedreht werden. Welche Drehzahl musst du einstellen? (auf ganze U/min runden)`, fields: [{ label: "n", ans: n, dp: 0, unit: "U/min" }], hint: "n = v ÷ (π · d)", steps: [`n = ${v} ÷ (π · ${num(d / 1000, 3)}) ≈ <b>${num(n, 0)} U/min</b>`] };
      },
      function () {
        const ask = R(0, 2);
        if (ask === 0) {
          const f = pick([2, 4, 5, 10, 20, 25, 50, 100]);
          return { q: `Eine Schwingung hat die Frequenz ${f} Hz. Wie lange dauert eine Periode in Sekunden?`, fields: [{ label: "T", ans: 1 / f, dp: 3, unit: "s" }], hint: "T = 1 ÷ f", steps: [`T = 1 ÷ ${f} = <b>${num(1 / f, 3)} s</b>`] };
        }
        if (ask === 1) {
          const T = pick([0.5, 0.25, 0.2, 0.1, 0.02, 2]);
          return { q: `Ein Pendel braucht für eine Schwingung ${num(T)} s. Wie groß ist die Frequenz?`, fields: [{ label: "f", ans: round(1 / T, 3), dp: 2, unit: "Hz" }], hint: "f = 1 ÷ T", steps: [`f = 1 ÷ ${num(T)} = <b>${num(1 / T)} Hz</b>`] };
        }
        const n = pick([600, 900, 1200, 1500, 3000, 6000]);
        return { q: `Ein Motor dreht mit ${num(n)} U/min. Wie viele Umdrehungen macht er pro Sekunde?`, fields: [{ label: "n", ans: n / 60, dp: 2, unit: "1/s" }], hint: "Pro Minute ÷ 60 = pro Sekunde", steps: [`${num(n)} ÷ 60 = <b>${num(n / 60)} Umdrehungen pro Sekunde</b>`] };
      },
      concept([
        ["Was gibt die Frequenz an?", "Wie viele Schwingungen/Umdrehungen pro Sekunde stattfinden", ["Wie lange eine Schwingung dauert", "Wie groß der Durchmesser ist", "Wie stark ein Motor ist"], "Frequenz f in Hertz = Anzahl pro Sekunde. Die Dauer einer Schwingung ist die Periodendauer T."],
        ["Zwei Scheiben drehen gleich schnell (gleiche Drehzahl). Welche hat am Rand die größere Geschwindigkeit?", "die mit dem größeren Durchmesser", ["die mit dem kleineren Durchmesser", "beide gleich", "das hängt vom Material ab"], "v = π · d · n: Größerer Umfang → mehr Weg pro Umdrehung."],
        ["Welche Frequenz hat das Stromnetz in Deutschland?", "50 Hz", ["60 Hz", "230 Hz", "400 Hz"], "In Europa 50 Hz, in den USA 60 Hz."],
      ]),
    ],
  });

  /* =====================================================================
     8  Dichte & Druck
     ===================================================================== */
  T({
    id: "druck",
    title: "Dichte & Druck",
    short: "Dichte, Druck, Hydraulik, Pneumatik",
    formulas: [
      ["Dichte", "ρ = m ÷ V &nbsp;(g/cm³ oder kg/dm³)"],
      ["Druck", "p = F ÷ A"],
      ["Einheiten", "1 bar = 100.000 Pa = 10 N/cm² &nbsp;&nbsp; 1 Pa = 1 N/m²"],
      ["Hydraulik", "F₁ ÷ A₁ = F₂ ÷ A₂"],
      ["Schweredruck in Flüssigkeiten", "p = ρ · g · h &nbsp;(10 m Wasser ≈ 1 bar)"],
    ],
    theory: `
      <h3>Dichte</h3>
      <p>Warum ist ein Würfel aus Stahl schwerer als ein gleich großer aus Aluminium? Weil Stahl eine größere <b>Dichte</b> hat:</p>
      ${F("ρ = m ÷ V &nbsp;&nbsp;(Dichte = Masse ÷ Volumen)")}
      <div class="tbl"><table><tr><th>Stoff</th><td>Wasser</td><td>Aluminium</td><td>Stahl</td><td>Kupfer</td><td>Blei</td></tr>
      <tr><th>ρ in g/cm³</th><td>1,0</td><td>2,7</td><td>7,85</td><td>8,96</td><td>11,3</td></tr></table></div>
      <p>Körper mit einer kleineren Dichte als Wasser schwimmen (Holz, Öl).</p>
      <h3>Druck</h3>
      <p>Druck entsteht, wenn eine Kraft auf eine Fläche wirkt:</p>
      ${F("p = F ÷ A")}
      ${alltag("Ein Messer schneidet gut, weil die Kraft auf eine winzige Fläche wirkt → großer Druck. Schneeschuhe verteilen die Kraft auf eine große Fläche → kleiner Druck.")}
      <p>Einheiten: <b>Pascal</b> (1 Pa = 1 N/m²) ist sehr klein. In der Technik nimmt man <b>bar</b>: 1 bar = 10 N/cm². Der Luftdruck beträgt etwa 1 bar, ein Autoreifen hat ca. 2,5 bar Überdruck.</p>
      <h3>Hydraulik und Pneumatik</h3>
      <p>In einer eingeschlossenen Flüssigkeit breitet sich der Druck <b>in alle Richtungen gleich</b> aus. Mit einem kleinen Kolben kann man so einen großen Kolben mit großer Kraft bewegen (Hebebühne, Bagger, Presse):</p>
      ${F("F₂ = F₁ · A₂ ÷ A₁")}
      <p><b>Hydraulik</b> arbeitet mit Öl (große Kräfte), <b>Pneumatik</b> mit Druckluft (schnell, sauber, meist 6 bar).</p>
      <h3>Schweredruck</h3>
      <p>In einer Flüssigkeit steigt der Druck mit der Tiefe: p = ρ · g · h. In 10 m Wassertiefe herrscht etwa 1 bar zusätzlicher Druck.</p>`,
    gens: [
      function () {
        const [mat, rho] = pick([["Aluminium", 2.7], ["Stahl", 7.85], ["Kupfer", 8.96], ["Blei", 11.3]]);
        const V = pick([10, 20, 25, 40, 50, 100, 125]);
        const m = round(rho * V, 2);
        const askRho = Math.random() < 0.5;
        return askRho
          ? { q: `Ein Metallstück hat ein Volumen von ${V} cm³ und eine Masse von ${num(m)} g. Welche Dichte hat es? (Welches Metall könnte es sein?)`, fields: [{ label: "ρ", ans: rho, dp: 2, unit: "g/cm³" }], hint: "ρ = m ÷ V", steps: [`ρ = ${num(m)} g ÷ ${V} cm³ = <b>${num(rho)} g/cm³</b> → ${mat}`] }
          : { q: `Wie schwer ist ein Werkstück aus ${mat} (ρ = ${num(rho)} g/cm³) mit einem Volumen von ${V} cm³?`, fields: [{ label: "m", ans: m, dp: 2, unit: "g" }], hint: "m = ρ · V", steps: [`m = ${num(rho)} g/cm³ · ${V} cm³ = <b>${num(m)} g</b>`] };
      },
      function () {
        const A = pick([5, 10, 20, 25, 50, 100]);
        const p = pick([2, 4, 5, 6, 8, 10, 20]);
        const Fk = p * 10 * A;
        const askP = Math.random() < 0.5;
        return askP
          ? { q: `Ein Kolben mit ${A} cm² Fläche drückt mit ${num(Fk)} N auf ein Öl. Wie groß ist der Druck in bar? (1 bar = 10 N/cm²)`, fields: [{ label: "p", ans: p, dp: 2, unit: "bar" }], hint: "p = F ÷ A in N/cm², dann ÷ 10", steps: [`p = ${num(Fk)} N ÷ ${A} cm² = ${num(Fk / A)} N/cm²`, `${num(Fk / A)} ÷ 10 = <b>${num(p)} bar</b>`] }
          : { q: `Ein Pneumatikzylinder hat eine Kolbenfläche von ${A} cm² und wird mit ${p} bar betrieben. Welche Kraft erzeugt er? (1 bar = 10 N/cm²)`, fields: [{ label: "F", ans: Fk, dp: 2, unit: "N" }], hint: "F = p · A (p in N/cm²)", steps: [`${p} bar = ${p * 10} N/cm²`, `F = ${p * 10} N/cm² · ${A} cm² = <b>${num(Fk)} N</b>`] };
      },
      function () {
        const A1 = pick([2, 4, 5, 10]);
        const A2 = pick([50, 100, 200, 400]);
        const F1 = pick([100, 150, 200, 300]);
        return { q: `Bei einer hydraulischen Hebebühne drückt der Pumpenkolben (${A1} cm²) mit ${F1} N. Der Hubkolben hat ${A2} cm². Welche Kraft kann er erzeugen?`, fields: [{ label: "F₂", ans: (F1 * A2) / A1, dp: 2, unit: "N" }], hint: "F₂ = F₁ · A₂ ÷ A₁", steps: [`F₂ = ${F1} · ${A2} ÷ ${A1} = <b>${num((F1 * A2) / A1)} N</b>`] };
      },
      function () {
        const h = pick([2, 5, 10, 15, 20, 30, 50]);
        const p = round((1000 * 9.81 * h) / 100000, 3);
        return { q: `Wie groß ist der Wasserdruck in ${h} m Tiefe (ohne Luftdruck)? Gib das Ergebnis in bar an. (ρ = 1.000 kg/m³, g = 9,81 N/kg)`, fields: [{ label: "p", ans: round(p, 2), dp: 2, unit: "bar" }], hint: "p = ρ · g · h in Pa, dann ÷ 100.000", steps: [`p = 1.000 · 9,81 · ${h} = ${num(1000 * 9.81 * h, 0)} Pa`, `÷ 100.000 = <b>${num(p, 2)} bar</b>`] };
      },
      concept([
        ["Warum schneidet ein scharfes Messer besser als ein stumpfes?", "Die Kraft wirkt auf eine kleinere Fläche → größerer Druck.", ["Das scharfe Messer ist schwerer.", "Das stumpfe Messer hat mehr Reibung.", "Scharfe Messer sind aus härterem Stahl."], "p = F ÷ A: Kleine Fläche → großer Druck."],
        ["Womit arbeitet die Pneumatik?", "Druckluft", ["Hydrauliköl", "Wasser", "Strom"], "Pneumatik = Luft (griech. pneuma), Hydraulik = Flüssigkeit (meist Öl)."],
        ["Was passiert mit einem Stück Stahl in Wasser?", "Es geht unter.", ["Es schwimmt.", "Es schwebt in der Mitte.", "Es löst sich auf."], "Stahl (7,85 g/cm³) hat eine größere Dichte als Wasser (1 g/cm³). Ein Schiff schwimmt nur wegen der eingeschlossenen Luft."],
        ["Wie breitet sich Druck in einer eingeschlossenen Flüssigkeit aus?", "In alle Richtungen gleich", ["Nur nach unten", "Nur in Richtung des Kolbens", "Gar nicht"], "Das ist das Prinzip jeder Hydraulik."],
      ]),
    ],
  });

  /* =====================================================================
     9  Wärme
     ===================================================================== */
  T({
    id: "waerme",
    title: "Wärme & Temperatur",
    short: "Kelvin, Wärmeausdehnung, Wärmeenergie",
    formulas: [
      ["Kelvin und Celsius", "T in K = ϑ in °C + 273"],
      ["Längenausdehnung", "Δl = α · l₀ · ΔT &nbsp;(Stahl: α = 0,000012 1/K)"],
      ["Wärmemenge", "Q = c · m · ΔT &nbsp;(Wasser: c = 4,19 kJ/(kg·K))"],
      ["Wärmetransport", "Wärmeleitung · Wärmeströmung · Wärmestrahlung"],
    ],
    theory: `
      <p><b>Temperatur</b> zeigt, wie stark sich die kleinsten Teilchen eines Stoffes bewegen. Je wärmer, desto schneller zittern sie.</p>
      ${F("T (in Kelvin) = ϑ (in °C) + 273")}
      <p>0 K (−273 °C) ist die tiefste mögliche Temperatur: Dort bewegen sich die Teilchen nicht mehr. Temperatur<b>unterschiede</b> sind in K und °C gleich groß: 20 °C → 30 °C ist ein Unterschied von 10 K.</p>
      <h3>Wärmeausdehnung</h3>
      <p>Fast alle Stoffe dehnen sich beim Erwärmen aus, weil die Teilchen mehr Platz brauchen:</p>
      ${F("Δl = α · l₀ · ΔT")}
      <p>α ist der Ausdehnungskoeffizient: Stahl 0,000012 1/K, Aluminium 0,000024 1/K (doppelt so viel!).</p>
      ${alltag("Brücken und Bahnschienen haben Dehnfugen. In der Werkstatt misst man Präzisionsteile bei 20 °C, weil ein warmes Teil größer ist. Beim Aufschrumpfen erwärmt man ein Zahnrad, damit es über die Welle passt.")}
      <h3>Wärmeenergie</h3>
      <p>Um einen Stoff zu erwärmen, braucht man Energie. Wie viel, hängt von der Masse, der Temperaturerhöhung und dem Stoff ab (spezifische Wärmekapazität c):</p>
      ${F("Q = c · m · ΔT")}
      <h3>Wie Wärme transportiert wird</h3>
      <ul><li><b>Wärmeleitung:</b> durch einen Stoff hindurch (Metalle leiten gut, Luft und Kunststoff schlecht)</li>
      <li><b>Wärmeströmung (Konvektion):</b> warme Luft oder Flüssigkeit strömt (Heizkörper, Kühlwasser)</li>
      <li><b>Wärmestrahlung:</b> ohne Stoff, z. B. Sonne, Infrarotstrahler</li></ul>`,
    gens: [
      function () {
        const c = R(-40, 120);
        const toK = Math.random() < 0.6;
        return toK
          ? { q: `Rechne ${num(c)} °C in Kelvin um.`, fields: [{ label: "T", ans: c + 273, unit: "K" }], hint: "T = ϑ + 273", steps: [`T = ${num(c)} + 273 = <b>${c + 273} K</b>`] }
          : { q: `Rechne ${c + 273} K in °C um.`, fields: [{ label: "ϑ", ans: c, unit: "°C" }], hint: "ϑ = T − 273", steps: [`ϑ = ${c + 273} − 273 = <b>${num(c)} °C</b>`] };
      },
      function () {
        const [mat, a] = pick([["Stahl", 0.000012], ["Aluminium", 0.000024], ["Kupfer", 0.000017]]);
        const l0 = pick([0.5, 1, 2, 5, 10, 20]);
        const dT = pick([20, 30, 40, 50, 80, 100]);
        const dl = round(a * l0 * dT * 1000, 3);
        return { q: `Ein ${num(l0)} m langes ${mat}rohr wird um ${dT} K erwärmt (α = ${num(a * 1e6)} · 10⁻⁶ 1/K). Um wie viele Millimeter wird es länger?`, fields: [{ label: "Δl", ans: dl, dp: 2, unit: "mm" }], hint: "Δl = α · l₀ · ΔT, dann m in mm umrechnen", steps: [`Δl = ${num(a, 6)} · ${num(l0)} m · ${dT} K = ${num(dl / 1000, 6)} m`, `= <b>${num(dl, 3)} mm</b>`] };
      },
      function () {
        const m = pick([0.5, 1, 1.5, 2, 5, 10]);
        const dT = pick([10, 20, 30, 50, 80]);
        const Q = round(4.19 * m * dT, 2);
        return { q: `Wie viel Wärmeenergie braucht man, um ${num(m)} kg Wasser um ${dT} K zu erwärmen? (c = 4,19 kJ/(kg·K))`, fields: [{ label: "Q", ans: Q, dp: 2, unit: "kJ" }], hint: "Q = c · m · ΔT", steps: [`Q = 4,19 · ${num(m)} · ${dT} = <b>${num(Q)} kJ</b>`] };
      },
      concept([
        ["Warum haben Brücken Dehnfugen?", "Weil sich das Material bei Wärme ausdehnt", ["Damit Regenwasser abläuft", "Damit sie leichter sind", "Weil es billiger ist"], "Ohne Fugen würde sich die Brücke im Sommer verbiegen oder Risse bekommen."],
        ["Welche Temperatur entspricht 0 Kelvin?", "−273 °C", ["0 °C", "−100 °C", "273 °C"], "Der absolute Nullpunkt – kälter geht es nicht."],
        ["Wie kommt die Wärme der Sonne zur Erde?", "Durch Wärmestrahlung", ["Durch Wärmeleitung", "Durch Wärmeströmung", "Gar nicht"], "Im Weltall gibt es keinen Stoff, der Wärme leiten oder transportieren könnte – nur Strahlung geht."],
        ["Welcher Stoff leitet Wärme am besten?", "Kupfer", ["Holz", "Luft", "Kunststoff"], "Metalle leiten Wärme gut – darum sind Kühlkörper aus Kupfer oder Aluminium."],
        ["Ein Zahnrad soll auf eine Welle aufgeschrumpft werden. Was machst du?", "Das Zahnrad erwärmen", ["Das Zahnrad kühlen", "Die Welle erwärmen", "Beides erwärmen"], "Das warme Zahnrad dehnt sich aus, passt über die Welle und sitzt nach dem Abkühlen fest."],
      ]),
    ],
  });

  /* =====================================================================
     10 Elektrischer Strom
     ===================================================================== */
  T({
    id: "strom",
    title: "Elektrischer Strom",
    short: "Stromkreis, Spannung, Stromstärke, Widerstand",
    formulas: [
      ["Ohmsches Gesetz", "U = R · I &nbsp;&nbsp; I = U ÷ R &nbsp;&nbsp; R = U ÷ I"],
      ["Ladung", "Q = I · t &nbsp;(Einheit As bzw. Coulomb)"],
      ["Wasser-Vergleich", "Spannung = Druck · Strom = Durchfluss · Widerstand = Engstelle"],
    ],
    theory: `
      <p>Elektrischer Strom ist das <b>Fließen von elektrischen Ladungen</b> – in Metallen sind das winzige Teilchen, die <b>Elektronen</b>. Strom fließt nur in einem <b>geschlossenen Stromkreis</b>: von der Quelle durch den Verbraucher wieder zurück.</p>
      ${series(["Lampe"], "Batterie")}
      <h3>Der Wasser-Vergleich</h3>
      <div class="tbl"><table><tr><th>Elektrik</th><th>Zeichen</th><th>Einheit</th><th>Wie beim Wasser …</th></tr>
      <tr><td>Spannung</td><td>U</td><td>Volt (V)</td><td>der Druck, der das Wasser antreibt</td></tr>
      <tr><td>Stromstärke</td><td>I</td><td>Ampere (A)</td><td>wie viel Wasser pro Sekunde fließt</td></tr>
      <tr><td>Widerstand</td><td>R</td><td>Ohm (Ω)</td><td>eine Engstelle im Rohr</td></tr></table></div>
      <p>Mehr Spannung → mehr Strom. Mehr Widerstand → weniger Strom. Das ist das <b>Ohmsche Gesetz</b>:</p>
      ${F("U = R · I &nbsp;&nbsp;(Merkhilfe: „URI“)")}
      ${alltag("Eine Autolampe hat 3 Ω und hängt an 12 V: I = 12 V ÷ 3 Ω = 4 A.")}
      <h3>Leiter und Isolatoren</h3>
      <p><b>Leiter</b> lassen Strom gut durch (Metalle, besonders Kupfer, Silber). <b>Isolatoren</b> fast gar nicht (Kunststoff, Gummi, Glas, Keramik). Kabel bestehen deshalb aus Kupfer mit Kunststoffmantel.</p>
      <h3>Gleich- und Wechselstrom</h3>
      <p><b>Gleichstrom</b> (DC) fließt immer in dieselbe Richtung (Batterie, Akku). <b>Wechselstrom</b> (AC) wechselt ständig die Richtung – in der Steckdose 50-mal pro Sekunde (230 V, 50 Hz).</p>
      <h3>Messen</h3>
      <p>Strommessgerät in <b>Reihe</b> (der Strom muss hindurch), Spannungsmessgerät <b>parallel</b> zum Bauteil.</p>
      ${merke("Schon ab etwa 50 V Wechselspannung kann Strom lebensgefährlich sein. An Anlagen arbeiten nur Fachkräfte – nach den 5 Sicherheitsregeln.")}`,
    gens: [
      function () {
        const kind = R(0, 2);
        const I = pick([0.1, 0.2, 0.5, 1, 2, 2.5, 4, 5]);
        const Rr = pick([2, 3, 4, 6, 10, 12, 24, 47, 100, 230]);
        const U = round(Rr * I, 4);
        if (kind === 0) return { q: `Eine Lampe mit ${Rr} Ω wird an ${num(U)} V angeschlossen. Welcher Strom fließt?`, fig: series([`${Rr} Ω`], `${num(U)} V`), fields: [{ label: "I", ans: I, dp: 2, unit: "A" }], hint: "I = U ÷ R", steps: [`I = ${num(U)} V ÷ ${Rr} Ω = <b>${num(I)} A</b>`] };
        if (kind === 1) return { q: `Durch ein Heizelement fließen ${num(I)} A, wenn ${num(U)} V anliegen. Wie groß ist sein Widerstand?`, fields: [{ label: "R", ans: Rr, dp: 2, unit: "Ω" }], hint: "R = U ÷ I", steps: [`R = ${num(U)} V ÷ ${num(I)} A = <b>${num(Rr)} Ω</b>`] };
        return { q: `Durch einen Widerstand von ${Rr} Ω fließen ${num(I)} A. Welche Spannung liegt an ihm an?`, fields: [{ label: "U", ans: U, dp: 2, unit: "V" }], hint: "U = R · I", steps: [`U = ${Rr} Ω · ${num(I)} A = <b>${num(U)} V</b>`] };
      },
      function () {
        const I = pick([0.5, 1, 2, 5, 10]);
        const t = pick([10, 30, 60, 120, 3600]);
        return { q: `Ein Strom von ${num(I)} A fließt ${t} s lang. Wie viel Ladung ist geflossen?`, fields: [{ label: "Q", ans: I * t, dp: 2, unit: "As" }], hint: "Q = I · t", steps: [`Q = ${num(I)} A · ${t} s = <b>${num(I * t)} As</b>`] };
      },
      concept([
        ["Welcher Stoff ist ein Isolator?", "Gummi", ["Kupfer", "Aluminium", "Eisen"], "Isolatoren lassen praktisch keinen Strom durch – deshalb Gummihandschuhe und Kunststoffgriffe."],
        ["Wann fließt in einem Stromkreis Strom?", "Nur wenn der Stromkreis geschlossen ist", ["Immer, sobald eine Batterie da ist", "Nur bei Wechselstrom", "Nur wenn eine Lampe eingebaut ist"], "Ein Schalter öffnet oder schließt den Stromkreis."],
        ["Was passiert mit der Stromstärke, wenn der Widerstand größer wird (Spannung bleibt gleich)?", "Sie wird kleiner.", ["Sie wird größer.", "Sie bleibt gleich.", "Sie wird null."], "I = U ÷ R: Größerer Nenner → kleinerer Strom."],
        ["Wie schließt man ein Spannungsmessgerät an?", "Parallel zum Bauteil", ["In Reihe zum Bauteil", "Nur an den Pluspol", "Gar nicht, man misst berührungslos"], "Spannung ist der „Druckunterschied“ zwischen zwei Punkten – man misst an beiden Enden."],
        ["Was liefert eine Batterie?", "Gleichstrom", ["Wechselstrom", "Drehstrom", "gar keinen Strom"], "Batterien und Akkus haben einen festen Plus- und Minuspol."],
        ["Welche Aufgabe hat die Spannung im Stromkreis?", "Sie treibt den Strom an.", ["Sie bremst den Strom.", "Sie misst den Strom.", "Sie speichert Strom."], "Wie der Druck in einer Wasserleitung."],
      ]),
    ],
  });

  /* =====================================================================
     11 Schaltungen
     ===================================================================== */
  T({
    id: "schaltungen",
    title: "Reihen- & Parallelschaltung",
    short: "Widerstände kombinieren, Ströme und Spannungen",
    formulas: [
      ["Reihenschaltung", "R<sub>ges</sub> = R₁ + R₂ + … &nbsp;|&nbsp; I überall gleich &nbsp;|&nbsp; U<sub>ges</sub> = U₁ + U₂ + …"],
      ["Parallelschaltung", "1/R<sub>ges</sub> = 1/R₁ + 1/R₂ + … &nbsp;|&nbsp; U überall gleich &nbsp;|&nbsp; I<sub>ges</sub> = I₁ + I₂ + …"],
      ["Zwei parallele Widerstände", "R<sub>ges</sub> = R₁ · R₂ ÷ (R₁ + R₂)"],
      ["Spannungsteiler", "U₁ ÷ U<sub>ges</sub> = R₁ ÷ R<sub>ges</sub>"],
    ],
    theory: `
      <h3>Reihenschaltung</h3>
      ${series(["R₁", "R₂", "R₃"], "U")}
      <p>Alle Bauteile hängen <b>hintereinander</b> in einem einzigen Weg.</p>
      <ul><li>Der <b>Strom</b> ist überall gleich.</li>
      <li>Die <b>Spannung teilt sich</b> auf – am größten Widerstand liegt die größte Spannung.</li>
      <li>Die Widerstände <b>addieren sich</b>: R<sub>ges</sub> = R₁ + R₂ + R₃</li></ul>
      ${alltag("Alte Lichterketten: Geht eine Lampe kaputt, ist der Stromkreis unterbrochen und alle gehen aus.")}
      <h3>Parallelschaltung</h3>
      ${parallel(["R₁", "R₂"], "U")}
      <p>Die Bauteile liegen <b>nebeneinander</b>, jedes hat seinen eigenen Weg.</p>
      <ul><li>An allen liegt <b>dieselbe Spannung</b>.</li>
      <li>Der <b>Strom teilt sich</b> auf – durch den kleinsten Widerstand fließt am meisten.</li>
      <li>Der Gesamtwiderstand ist <b>kleiner</b> als der kleinste Einzelwiderstand.</li></ul>
      ${F("R<sub>ges</sub> = R₁ · R₂ ÷ (R₁ + R₂)")}
      ${alltag("Alle Steckdosen im Haus sind parallel geschaltet: Jedes Gerät bekommt 230 V, und du kannst eines ausschalten, ohne dass die anderen ausgehen.")}
      ${merke("Reihe: Strom gleich, Spannung teilt sich. Parallel: Spannung gleich, Strom teilt sich.")}`,
    gens: [
      function () {
        const rs = [pick([10, 20, 30, 40, 50]), pick([10, 20, 60, 80, 100])];
        if (Math.random() < 0.5) rs.push(pick([10, 30, 50, 70]));
        const Rg = rs.reduce((a, b) => a + b, 0);
        const I = pick([0.1, 0.2, 0.25, 0.5]);
        const U = round(Rg * I, 3);
        return {
          q: `${rs.length} Widerstände (${rs.map((r) => r + " Ω").join(", ")}) sind in Reihe an ${num(U)} V angeschlossen. Wie groß ist der Strom?`,
          fig: series(rs.map((r) => r + " Ω"), num(U) + " V"),
          fields: [{ label: "I", ans: I, dp: 3, unit: "A" }],
          hint: "Erst R_ges = Summe, dann I = U ÷ R_ges",
          steps: [`R<sub>ges</sub> = ${rs.join(" + ")} = ${Rg} Ω`, `I = ${num(U)} V ÷ ${Rg} Ω = <b>${num(I, 3)} A</b>`],
        };
      },
      function () {
        const [r1, r2] = pick([[10, 10], [20, 30], [30, 60], [40, 60], [12, 6], [100, 100], [60, 120], [15, 30]]);
        const Rg = round((r1 * r2) / (r1 + r2), 2);
        return {
          q: `R₁ = ${r1} Ω und R₂ = ${r2} Ω sind parallel geschaltet. Wie groß ist der Gesamtwiderstand?`,
          fig: parallel([`${r1} Ω`, `${r2} Ω`], ""),
          fields: [{ label: "R_ges", ans: Rg, dp: 2, unit: "Ω" }],
          hint: "R_ges = R₁ · R₂ ÷ (R₁ + R₂)",
          steps: [`R<sub>ges</sub> = ${r1} · ${r2} ÷ (${r1} + ${r2}) = ${r1 * r2} ÷ ${r1 + r2} = <b>${num(Rg)} Ω</b>`],
        };
      },
      function () {
        const r1 = pick([10, 20, 30, 40, 60]), r2 = pick([20, 40, 60, 80, 100]);
        const U = pick([6, 9, 12, 24]);
        const U1 = round((U * r1) / (r1 + r2), 2);
        return {
          q: `Zwei Widerstände R₁ = ${r1} Ω und R₂ = ${r2} Ω sind in Reihe an ${U} V angeschlossen. Welche Spannung liegt an R₁?`,
          fig: series([`R₁ = ${r1} Ω`, `R₂ = ${r2} Ω`], U + " V"),
          fields: [{ label: "U₁", ans: U1, dp: 2, unit: "V" }],
          hint: "Erst den Strom berechnen, dann U₁ = R₁ · I",
          steps: [`R<sub>ges</sub> = ${r1 + r2} Ω → I = ${U} ÷ ${r1 + r2} = ${num(U / (r1 + r2), 4)} A`, `U₁ = ${r1} Ω · ${num(U / (r1 + r2), 4)} A = <b>${num(U1)} V</b>`],
        };
      },
      function () {
        const U = pick([12, 24, 230]);
        const r1 = pick([10, 20, 40, 100]), r2 = pick([20, 50, 60, 200]);
        const I1 = round(U / r1, 3), I2 = round(U / r2, 3);
        return {
          q: `Zwei Verbraucher mit ${r1} Ω und ${r2} Ω sind parallel an ${U} V angeschlossen. Wie groß ist der Gesamtstrom?`,
          fig: parallel([`${r1} Ω`, `${r2} Ω`], U + " V"),
          fields: [{ label: "I_ges", ans: round(I1 + I2, 2), dp: 2, unit: "A" }],
          hint: "An beiden liegen " + U + " V. Teilströme berechnen und addieren.",
          steps: [`I₁ = ${U} ÷ ${r1} = ${num(I1, 3)} A`, `I₂ = ${U} ÷ ${r2} = ${num(I2, 3)} A`, `I<sub>ges</sub> = <b>${num(I1 + I2)} A</b>`],
        };
      },
      concept([
        ["Wie sind die Steckdosen in einem Haus geschaltet?", "parallel", ["in Reihe", "abwechselnd", "gar nicht verbunden"], "So bekommt jedes Gerät die volle Spannung von 230 V."],
        ["Was ist in einer Reihenschaltung überall gleich?", "die Stromstärke", ["die Spannung", "der Widerstand", "die Leistung"], "Es gibt nur einen Weg – der gleiche Strom fließt durch alle Bauteile."],
        ["Was ist in einer Parallelschaltung überall gleich?", "die Spannung", ["die Stromstärke", "der Widerstand", "nichts"], "Alle Zweige hängen an denselben zwei Punkten."],
        ["Zwei gleiche Widerstände (je 100 Ω) werden parallel geschaltet. Wie groß ist R_ges?", "50 Ω", ["200 Ω", "100 Ω", "10.000 Ω"], "Zwei gleiche parallel → die Hälfte."],
        ["Bei einer Reihenschaltung fällt eine Lampe aus. Was passiert?", "Alle Lampen gehen aus.", ["Nur diese Lampe geht aus.", "Die anderen leuchten heller.", "Nichts."], "Der einzige Stromweg ist unterbrochen."],
      ]),
    ],
  });

  /* =====================================================================
     12 Elektrische Leistung & Energie
     ===================================================================== */
  T({
    id: "eleistung",
    title: "Elektrische Leistung & Energie",
    short: "Watt, Kilowattstunden, Stromkosten, Sicherungen",
    formulas: [
      ["Elektrische Leistung", "P = U · I"],
      ["Mit Widerstand", "P = I² · R &nbsp;&nbsp; P = U² ÷ R"],
      ["Elektrische Energie", "W = P · t &nbsp;(1 kWh = 1 kW · 1 h)"],
      ["Kosten", "Kosten = Energie in kWh · Preis pro kWh"],
    ],
    theory: `
      <p>Die <b>elektrische Leistung</b> gibt an, wie viel Energie ein Gerät pro Sekunde umsetzt:</p>
      ${F("P = U · I &nbsp;&nbsp;(Watt = Volt · Ampere)")}
      ${alltag("Ein Wasserkocher an 230 V zieht 10 A → P = 2.300 W = 2,3 kW.")}
      <p>Daraus kannst du auch berechnen, welcher Strom fließt: I = P ÷ U. Das brauchst du, um die richtige <b>Sicherung</b> zu wählen (im Haus meist 16 A).</p>
      <h3>Energie und Stromrechnung</h3>
      <p>Die <b>Energie</b> hängt davon ab, wie lange das Gerät läuft:</p>
      ${F("W = P · t")}
      <p>Der Stromzähler misst in <b>Kilowattstunden (kWh)</b>: 1 kWh = ein Gerät mit 1 kW läuft 1 Stunde.</p>
      ${alltag("Ein 2-kW-Heizlüfter läuft 5 Stunden → 10 kWh. Bei 0,35 €/kWh kostet das 3,50 €.")}
      ${merke("Bei der Energie-Rechnung: Leistung in kW und Zeit in Stunden einsetzen – dann kommt kWh heraus.")}`,
    gens: [
      function () {
        const U = pick([12, 24, 230]);
        const I = pick([0.5, 1, 2, 2.5, 4, 5, 8, 10]);
        const askP = Math.random() < 0.5;
        return askP
          ? { q: `Ein Gerät wird an ${U} V betrieben und nimmt ${num(I)} A auf. Wie groß ist seine Leistung?`, fields: [{ label: "P", ans: U * I, dp: 2, unit: "W" }], hint: "P = U · I", steps: [`P = ${U} V · ${num(I)} A = <b>${num(U * I)} W</b>`] }
          : { q: `Ein Gerät mit ${num(U * I)} W wird an ${U} V betrieben. Welcher Strom fließt?`, fields: [{ label: "I", ans: I, dp: 2, unit: "A" }], hint: "I = P ÷ U", steps: [`I = ${num(U * I)} W ÷ ${U} V = <b>${num(I)} A</b>`] };
      },
      function () {
        const P = pick([60, 100, 500, 800, 1200, 2000, 3000]);
        const h = pick([2, 3, 4, 5, 8, 10, 24]);
        const price = pick([0.3, 0.32, 0.35, 0.4]);
        const kWh = (P / 1000) * h;
        return {
          q: `Ein Gerät mit ${num(P)} W läuft ${h} Stunden. Eine kWh kostet ${eur(price)}. Wie hoch sind die Kosten?`,
          fields: [{ label: "Kosten", ans: round(kWh * price, 2), dp: 2, unit: "€" }],
          hint: "W in kWh (P in kW · t in h), dann mal Preis",
          steps: [`${num(P)} W = ${num(P / 1000, 3)} kW`, `W = ${num(P / 1000, 3)} kW · ${h} h = ${num(kWh, 3)} kWh`, `${num(kWh, 3)} kWh · ${eur(price)} = <b>${eur(kWh * price)}</b>`],
        };
      },
      function () {
        const I = pick([0.5, 1, 2, 3, 5]);
        const Rr = pick([2, 4, 5, 10, 20, 50]);
        return { q: `Durch einen Widerstand von ${Rr} Ω fließen ${num(I)} A. Welche Leistung wird in Wärme umgesetzt?`, fields: [{ label: "P", ans: I * I * Rr, dp: 2, unit: "W" }], hint: "P = I² · R", steps: [`P = ${num(I)}² · ${Rr} = ${num(I * I)} · ${Rr} = <b>${num(I * I * Rr)} W</b>`] };
      },
      function () {
        const devs = [["Wasserkocher", 2000], ["Toaster", 900], ["Föhn", 1800], ["Mikrowelle", 1200], ["Heizlüfter", 2000], ["Staubsauger", 700]];
        const a = pick(devs), b = pick(devs.filter((d) => d !== a));
        const I = round((a[1] + b[1]) / 230, 2);
        const ok = I <= 16;
        return {
          q: `An einer Steckdose (230 V, Sicherung 16 A) laufen gleichzeitig ein ${a[0]} (${num(a[1])} W) und ein ${b[0]} (${num(b[1])} W). Löst die Sicherung aus?`,
          mc: { options: ["Nein, der Strom liegt unter 16 A.", "Ja, der Strom liegt über 16 A."], correct: ok ? 0 : 1 },
          hint: "Leistungen addieren, dann I = P ÷ U",
          steps: [`P = ${num(a[1])} + ${num(b[1])} = ${num(a[1] + b[1])} W`, `I = ${num(a[1] + b[1])} ÷ 230 ≈ ${num(I)} A`, `<b>${ok ? "Unter 16 A – die Sicherung hält." : "Über 16 A – die Sicherung löst aus."}</b>`],
        };
      },
      concept([
        ["Was misst der Stromzähler im Haus?", "Die verbrauchte Energie in kWh", ["Die Spannung in Volt", "Die Leistung in Watt", "Den Widerstand in Ohm"], "Bezahlt wird die Energie: Leistung mal Zeit."],
        ["Wofür steht die Einheit kWh?", "Kilowattstunde – eine Energieeinheit", ["Kilowatt pro Stunde – eine Leistungseinheit", "Kilovolt mal Stunde", "Kilowatt-Höchstwert"], "1 kWh = 1.000 W · 3.600 s = 3.600.000 J."],
        ["Warum gibt es Sicherungen?", "Damit Leitungen bei zu hohem Strom nicht überhitzen", ["Damit die Spannung steigt", "Damit man Strom spart", "Damit Geräte schneller laufen"], "Zu hoher Strom → Leitung wird heiß → Brandgefahr."],
      ]),
    ],
  });

  /* =====================================================================
     13 Magnetismus & Elektromagnetismus
     ===================================================================== */
  T({
    id: "magnetismus",
    title: "Magnetismus & Elektromotor",
    short: "Magnetfeld, Elektromagnet, Motor, Generator, Trafo",
    formulas: [
      ["Magnetpole", "Gleiche Pole stoßen sich ab, ungleiche ziehen sich an"],
      ["Elektromagnet", "Stromdurchflossene Spule erzeugt ein Magnetfeld"],
      ["Transformator (Spannung)", "U₁ ÷ U₂ = N₁ ÷ N₂"],
      ["Transformator (Strom)", "I₁ ÷ I₂ = N₂ ÷ N₁"],
    ],
    theory: `
      <h3>Magnete</h3>
      <p>Jeder Magnet hat einen <b>Nordpol</b> und einen <b>Südpol</b>. Gleiche Pole stoßen sich ab, ungleiche ziehen sich an. Magnete ziehen Eisen, Nickel und Kobalt an – aber kein Aluminium oder Kupfer.</p>
      <p>Um einen Magneten herum ist ein <b>Magnetfeld</b>. Man stellt es mit Feldlinien dar (vom Nord- zum Südpol).</p>
      <h3>Strom erzeugt Magnetismus</h3>
      <p>Jeder Strom erzeugt ein Magnetfeld. Wickelt man einen Draht zu einer <b>Spule</b> und steckt einen <b>Eisenkern</b> hinein, entsteht ein starker <b>Elektromagnet</b>, den man ein- und ausschalten kann.</p>
      ${alltag("Relais und Schütze schalten mit einem kleinen Steuerstrom über einen Elektromagneten große Lasten. Magnetventile in der Pneumatik funktionieren genauso.")}
      <h3>Elektromotor</h3>
      <p>Ein stromdurchflossener Leiter im Magnetfeld erfährt eine <b>Kraft</b>. Im Motor dreht sich so eine Spule (Läufer) im Feld eines Magneten (Ständer). Elektrische Energie → Bewegung.</p>
      <h3>Generator und Induktion</h3>
      <p>Umgekehrt: Bewegt man einen Magneten in einer Spule, entsteht eine Spannung – das heißt <b>Induktion</b>. So erzeugen Generatoren in Kraftwerken, Windrädern und die Lichtmaschine im Auto Strom.</p>
      <h3>Transformator</h3>
      <p>Ein Trafo hat zwei Spulen auf einem Eisenkern. Er ändert <b>Wechselspannungen</b> im Verhältnis der Windungszahlen N:</p>
      ${F("U₁ ÷ U₂ = N₁ ÷ N₂")}
      ${alltag("Ein Netzteil macht aus 230 V die 12 V für eine LED-Leiste. Primärspule 1.150 Windungen, Sekundärspule 60 Windungen.")}
      ${merke("Ein Trafo funktioniert nur mit Wechselspannung. Wird die Spannung kleiner, wird der Strom größer (und umgekehrt).")}`,
    gens: [
      function () {
        const [N1, N2, U1] = pick([[1150, 60, 230], [1000, 100, 230], [500, 1000, 230], [2300, 120, 230], [460, 24, 230], [1000, 50, 400], [200, 1000, 12]]);
        const U2 = round((U1 * N2) / N1, 2);
        return { q: `Ein Transformator hat primär ${num(N1)} Windungen und sekundär ${num(N2)} Windungen. An der Primärseite liegen ${U1} V. Welche Spannung liefert die Sekundärseite?`, fields: [{ label: "U₂", ans: U2, dp: 2, unit: "V" }], hint: "U₂ = U₁ · N₂ ÷ N₁", steps: [`U₂ = ${U1} · ${num(N2)} ÷ ${num(N1)} = <b>${num(U2)} V</b>`] };
      },
      function () {
        const [U1, U2] = pick([[230, 12], [230, 24], [230, 6], [230, 46]]);
        const N1 = pick([460, 920, 1150, 2300]);
        const N2 = round((N1 * U2) / U1, 2);
        return { q: `Ein Trafo soll ${U1} V in ${U2} V umwandeln. Die Primärspule hat ${num(N1)} Windungen. Wie viele Windungen braucht die Sekundärspule?`, fields: [{ label: "N₂", ans: N2, dp: 0 }], hint: "N₂ = N₁ · U₂ ÷ U₁", steps: [`N₂ = ${num(N1)} · ${U2} ÷ ${U1} = <b>${num(N2)}</b>`] };
      },
      function () {
        const ratio = pick([2, 4, 5, 10, 20]);
        const I1 = pick([0.1, 0.2, 0.5, 1]);
        return { q: `Ein Trafo setzt die Spannung im Verhältnis ${ratio} : 1 herunter. Auf der Primärseite fließen ${num(I1)} A. Wie groß ist der Strom auf der Sekundärseite (verlustfrei)?`, fields: [{ label: "I₂", ans: I1 * ratio, dp: 2, unit: "A" }], hint: "Spannung kleiner → Strom im gleichen Verhältnis größer", steps: [`I₂ = ${num(I1)} A · ${ratio} = <b>${num(I1 * ratio)} A</b>`] };
      },
      concept([
        ["Zwei Nordpole werden aneinandergehalten. Was passiert?", "Sie stoßen sich ab.", ["Sie ziehen sich an.", "Nichts.", "Sie werden heiß."], "Gleiche Pole stoßen sich ab."],
        ["Welches Metall wird von einem Magneten angezogen?", "Eisen", ["Aluminium", "Kupfer", "Messing"], "Magnetisch sind vor allem Eisen, Nickel und Kobalt."],
        ["Wie kann man einen Elektromagneten stärker machen?", "Mehr Windungen oder mehr Strom, Eisenkern verwenden", ["Weniger Windungen", "Kupferkern statt Eisenkern", "Den Strom abschalten"], "Das Magnetfeld wächst mit Stromstärke und Windungszahl, der Eisenkern verstärkt es stark."],
        ["Was ist Induktion?", "Durch Bewegung eines Magneten in einer Spule entsteht eine Spannung.", ["Ein Magnet zieht Eisen an.", "Strom fließt durch einen Widerstand.", "Wärme wird zu Strom."], "Prinzip jedes Generators."],
        ["Wozu dient ein Relais?", "Mit einem kleinen Steuerstrom einen großen Laststrom schalten", ["Spannung messen", "Strom speichern", "Wechselstrom in Gleichstrom umwandeln"], "Der Elektromagnet im Relais zieht einen Schaltkontakt an."],
        ["Funktioniert ein Transformator mit Gleichspannung?", "Nein, nur mit Wechselspannung.", ["Ja, genauso gut.", "Nur mit Gleichspannung.", "Nur bei 12 V."], "Nur ein sich änderndes Magnetfeld induziert eine Spannung in der zweiten Spule."],
        ["Was wandelt ein Generator um?", "Bewegungsenergie in elektrische Energie", ["Elektrische Energie in Bewegung", "Wärme in Licht", "Gleichstrom in Wechselstrom"], "Der Motor macht es umgekehrt."],
      ]),
    ],
  });

  LernApp.register({
    id: "physik",
    name: "Physik",
    tagline: "Von null an · 13 Themen für die technische Ausbildung",
    countdownLabel: "Ausbildungsbeginn",
    intro: `<p>Du hattest keine Physik in der Schule? Kein Problem – hier fängst du bei null an. Die Themen bauen aufeinander auf. Geh sie am besten <b>der Reihe nach</b> durch: erst im Tab <b>„Lernen“</b> lesen, dann im Tab <b>„Üben“</b> Aufgaben rechnen, bis das Thema auf „sicher“ steht.</p>
      <p>Neben Rechenaufgaben gibt es in jedem Thema <b>Verständnisfragen</b>. Hier darfst du einen Taschenrechner benutzen.</p>`,
    exam: { counts: [10, 15, 25], secPerTask: 150, grade: false, timed: false },
    examText: "Gemischte Aufgaben aus allen Physik-Themen – Rechenaufgaben und Verständnisfragen. Taschenrechner erlaubt. Am Ende siehst du, welche Themen du noch wiederholen solltest.",
    topics,
  });
})();
