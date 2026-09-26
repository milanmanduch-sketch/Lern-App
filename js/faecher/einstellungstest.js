/* Einstellungstest Mechatronik – Vorbereitung auf Eignungstests für technische Ausbildungsberufe
   (z. B. bei BMW, MTU, TUM und anderen Betrieben). Die Aufgabentypen entsprechen den Bereichen,
   die in solchen Tests üblich sind: Rechnen ohne Taschenrechner, Logik, räumliches Denken,
   technisches Verständnis, Elektrotechnik/Physik, Konzentration und Wissen. */
(function () {
  "use strict";
  const { R, RNZ, pick, shuffle, round, num, eur, par, MINUS } = LernApp.u;
  const M = MINUS;
  const F = (s) => `<div class="formel">${s}</div>`;

  // Multiple Choice aus richtiger Antwort + Distraktoren, gemischt
  const mc = (right, wrong, extra = {}) => {
    const options = shuffle([right, ...wrong]);
    return { options, correct: options.indexOf(right), ...extra };
  };
  const bank = (items) => items[Math.floor(Math.random() * items.length)];

  const topics = [];
  const T = (t) => topics.push(t);

  /* ---------- Grafiken ---------- */
  const N = 4;
  const key = (cells) => cells.map(([r, c]) => r * N + c).sort((a, b) => a - b).join(",");
  const rot = (cells) => cells.map(([r, c]) => [c, N - 1 - r]); // 90° im Uhrzeigersinn
  const mirror = (cells) => cells.map(([r, c]) => [r, N - 1 - c]); // an senkrechter Achse
  const rotK = (cells, k) => { let x = cells; for (let i = 0; i < k; i++) x = rot(x); return x; };
  function figure() {
    for (;;) {
      const set = new Set();
      const n = R(5, 7);
      while (set.size < n) set.add(R(0, N * N - 1));
      const cells = [...set].map((v) => [Math.floor(v / N), v % N]);
      const all = [0, 1, 2, 3].flatMap((k) => [key(rotK(cells, k)), key(rotK(mirror(cells), k))]);
      if (new Set(all).size === 8) return cells;
    }
  }
  const grid = (cells, size = 96) => {
    const s = size / N;
    const on = new Set(cells.map(([r, c]) => r * N + c));
    let g = "";
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++)
        g += `<rect x="${c * s + 1}" y="${r * s + 1}" width="${s - 2}" height="${s - 2}" rx="2" class="${on.has(r * N + c) ? "fg-on" : "fg-off"}"/>`;
    return `<svg class="fig" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Figur">${g}</svg>`;
  };

  function gears(n, firstCw, mark) {
    const r = 26, gap = 50, w = 20 + gap * (n - 1) + 2 * r + 20;
    let g = "";
    for (let i = 0; i < n; i++) {
      const cx = 20 + r + i * gap, cy = 46;
      const cw = i % 2 === 0 ? firstCw : !firstCw;
      g += `<circle cx="${cx}" cy="${cy}" r="${r}" class="gear"/><circle cx="${cx}" cy="${cy}" r="4" class="gear-hub"/>`;
      g += `<text x="${cx}" y="${cy + r + 18}" class="gear-lab" text-anchor="middle">${i + 1}</text>`;
      if (i === 0) g += `<text x="${cx}" y="${cy - 8}" class="gear-dir" text-anchor="middle">${cw ? "↻" : "↺"}</text>`;
      if (i === mark) g += `<text x="${cx}" y="${cy - 8}" class="gear-q" text-anchor="middle">?</text>`;
    }
    return `<div class="plot wide"><svg viewBox="0 0 ${w} 100" role="img" aria-label="Zahnradkette">${g}</svg></div>`;
  }
  function belt(crossed) {
    const a = [60, 50], b = [220, 50], r = 32;
    const lines = crossed
      ? `<line x1="${a[0]}" y1="${a[1] - r}" x2="${b[0]}" y2="${b[1] + r}" class="belt"/><line x1="${a[0]}" y1="${a[1] + r}" x2="${b[0]}" y2="${b[1] - r}" class="belt"/>`
      : `<line x1="${a[0]}" y1="${a[1] - r}" x2="${b[0]}" y2="${b[1] - r}" class="belt"/><line x1="${a[0]}" y1="${a[1] + r}" x2="${b[0]}" y2="${b[1] + r}" class="belt"/>`;
    return `<div class="plot wide"><svg viewBox="0 0 280 100" role="img" aria-label="Riementrieb">
      <circle cx="${a[0]}" cy="${a[1]}" r="${r}" class="pulley"/><circle cx="${b[0]}" cy="${b[1]}" r="${r}" class="pulley"/>${lines}
      <text x="${a[0]}" y="${a[1] + 7}" class="gear-dir" text-anchor="middle">↻</text>
      <text x="${b[0]}" y="${b[1] + 7}" class="gear-q" text-anchor="middle">?</text></svg></div>`;
  }
  function lever(l1, l2) {
    const tot = l1 + l2, W = 300, x0 = 20, len = W - 40;
    const fx = x0 + (l1 / tot) * len;
    return `<div class="plot wide"><svg viewBox="0 0 ${W} 110" role="img" aria-label="Hebel">
      <line x1="${x0}" y1="50" x2="${x0 + len}" y2="50" class="beam"/>
      <polygon points="${fx},52 ${fx - 14},80 ${fx + 14},80" class="fulcrum"/>
      <line x1="${x0 + 4}" y1="14" x2="${x0 + 4}" y2="44" class="arrow"/><polygon points="${x0 - 1},40 ${x0 + 9},40 ${x0 + 4},48" class="arrowhead"/>
      <line x1="${x0 + len - 4}" y1="14" x2="${x0 + len - 4}" y2="44" class="arrow"/><polygon points="${x0 + len - 9},40 ${x0 + len + 1},40 ${x0 + len - 4},48" class="arrowhead"/>
      <text x="${x0 + 12}" y="22" class="tri-lab">F₁</text><text x="${x0 + len - 12}" y="22" class="tri-lab" text-anchor="end">F₂</text>
      <text x="${(x0 + fx) / 2}" y="100" class="tri-lab" text-anchor="middle">${num(l1)} cm</text>
      <text x="${(fx + x0 + len) / 2}" y="100" class="tri-lab" text-anchor="middle">${num(l2)} cm</text></svg></div>`;
  }

  /* =====================================================================
     1  Kopfrechnen
     ===================================================================== */
  T({
    id: "kopfrechnen",
    title: "Kopfrechnen",
    short: "Grundrechenarten, Brüche, Prozent – ohne Taschenrechner",
    formulas: [
      ["Punkt vor Strich", "Erst · und ÷, dann + und −"],
      ["Brüche addieren", "Auf gemeinsamen Nenner bringen, Zähler addieren"],
      ["Brüche multiplizieren", "Zähler · Zähler, Nenner · Nenner"],
      ["Prozent im Kopf", "10 % = ÷ 10, 5 % = Hälfte von 10 %, 25 % = ÷ 4"],
    ],
    theory: `
      <p>In fast allen Einstellungstests ist beim Rechenteil <b>kein Taschenrechner erlaubt</b> und die Zeit ist knapp. Übe deshalb hier ohne Rechner, nur mit Stift und Papier.</p>
      <h3>Tricks für schnelles Rechnen</h3>
      <ul>
        <li><b>Zerlegen:</b> 17 · 6 = 10 · 6 + 7 · 6 = 60 + 42 = 102</li>
        <li><b>Mal 5:</b> erst mal 10, dann halbieren: 48 · 5 = 480 ÷ 2 = 240</li>
        <li><b>Mal 25:</b> erst mal 100, dann durch 4: 36 · 25 = 3.600 ÷ 4 = 900</li>
        <li><b>Mal 9 / 11:</b> 34 · 9 = 340 − 34 = 306 &nbsp;|&nbsp; 34 · 11 = 340 + 34 = 374</li>
        <li><b>Prozent:</b> 15 % von 240 = 10 % (24) + 5 % (12) = 36</li>
      </ul>
      ${F("Punkt vor Strich: 8 + 4 · 3 = 8 + 12 = 20")}
      <h3>Brüche</h3>
      <div class="beispiel">1/3 + 1/4 = 4/12 + 3/12 = <b>7/12</b> &nbsp;&nbsp;|&nbsp;&nbsp; 2/3 · 3/5 = 6/15 = <b>2/5</b></div>
      <p>Brüche kannst du in der App als <b>7/12</b> eingeben.</p>
      <p class="muted">Tipp für den Test: Überspringe Aufgaben, bei denen du hängst, und komm am Ende zurück.</p>`,
    gens: [
      function () {
        const a = R(12, 99), b = R(3, 9);
        return {
          q: `Berechne ohne Taschenrechner: <span class="term">${a} · ${b}</span>`,
          fields: [{ label: "Ergebnis", ans: a * b }],
          hint: "Zerlege die größere Zahl in Zehner und Einer.",
          steps: [`${a} · ${b} = ${Math.floor(a / 10) * 10} · ${b} + ${a % 10} · ${b} = ${Math.floor(a / 10) * 10 * b} + ${(a % 10) * b} = <b>${a * b}</b>`],
        };
      },
      function () {
        const b = R(3, 12), q = R(12, 60);
        return {
          q: `Berechne ohne Taschenrechner: <span class="term">${num(b * q)} ÷ ${b}</span>`,
          fields: [{ label: "Ergebnis", ans: q }],
          hint: "Überlege: Welche Zahl mal " + b + " ergibt " + num(b * q) + "?",
          steps: [`${b} · ${q} = ${num(b * q)} → <b>${q}</b>`],
        };
      },
      function () {
        const a = R(2, 30), b = R(2, 9), c = R(2, 9), d = R(1, 20);
        const res = a + b * c - d;
        return {
          q: `Berechne: <span class="term">${a} + ${b} · ${c} ${M} ${d}</span>`,
          fields: [{ label: "Ergebnis", ans: res }],
          hint: "Punkt vor Strich!",
          steps: [`${b} · ${c} = ${b * c}`, `${a} + ${b * c} − ${d} = <b>${num(res)}</b>`],
        };
      },
      function () {
        const p = pick([5, 10, 15, 20, 25, 30, 50, 75]);
        const G = pick([40, 60, 80, 120, 160, 180, 240, 300, 360, 400, 480, 640, 800]);
        const W = (G * p) / 100;
        return {
          q: `Wie viel sind ${p} % von ${G}?`,
          fields: [{ label: "Ergebnis", ans: W, dp: 2 }],
          hint: "10 % = durch 10, 5 % = die Hälfte davon, 25 % = ein Viertel, 50 % = die Hälfte.",
          steps: [`${p} % von ${G} = ${G} · ${p} ÷ 100 = <b>${num(W)}</b>`],
        };
      },
      function () {
        const d1 = R(2, 6), d2 = R(2, 6), z1 = R(1, d1 - 1 || 1), z2 = R(1, d2 - 1 || 1);
        const plus = Math.random() < 0.6;
        const n = plus ? z1 * d2 + z2 * d1 : z1 * z2;
        const d = d1 * d2;
        const g = LernApp.u.gcd(n, d);
        const fr = d / g === 1 ? String(n / g) : `${n / g}/${d / g}`;
        return {
          q: `Berechne und gib das Ergebnis als gekürzten Bruch ein (z. B. 5/6): <span class="term">${z1}/${d1} ${plus ? "+" : "·"} ${z2}/${d2}</span>`,
          fields: [{ label: "Ergebnis", ans: n / d }],
          hint: plus ? "Gemeinsamer Nenner: " + d1 + " · " + d2 + " = " + d : "Zähler mal Zähler, Nenner mal Nenner.",
          steps: plus
            ? [`${z1 * d2}/${d} + ${z2 * d1}/${d} = ${n}/${d}`, g > 1 ? `gekürzt durch ${g}: <b>${fr}</b>` : `<b>${fr}</b>`]
            : [`${z1}·${z2} / ${d1}·${d2} = ${n}/${d}`, g > 1 ? `gekürzt durch ${g}: <b>${fr}</b>` : `<b>${fr}</b>`],
        };
      },
      function () {
        const a = pick([0.2, 0.25, 0.5, 0.75, 1.5, 2.5, 0.4]);
        const b = pick([8, 12, 16, 24, 36, 40, 48]);
        return {
          q: `Berechne: <span class="term">${num(a)} · ${b}</span>`,
          fields: [{ label: "Ergebnis", ans: round(a * b, 4), dp: 2 }],
          hint: "0,25 = ¼, 0,5 = ½, 0,75 = ¾, 0,2 = ⅕",
          steps: [`${num(a)} · ${b} = <b>${num(a * b)}</b>`],
        };
      },
    ],
  });

  /* =====================================================================
     2  Einheiten umrechnen
     ===================================================================== */
  const UNITS = [
    ["m", "mm", 1000, [0.35, 1.2, 2.05, 0.08, 3.4]],
    ["mm", "cm", 0.1, [45, 120, 8, 350, 72]],
    ["km", "m", 1000, [0.4, 2.5, 1.25, 0.05]],
    ["cm²", "mm²", 100, [3, 12.5, 0.4, 25]],
    ["m²", "cm²", 10000, [0.5, 1.2, 0.03, 2]],
    ["l", "ml", 1000, [0.25, 1.5, 0.75, 2.2]],
    ["cm³", "l", 0.001, [500, 250, 1500, 3000, 750]],
    ["m³", "l", 1000, [0.5, 1.2, 0.025, 3]],
    ["h", "min", 60, [0.25, 1.5, 0.75, 2.2, 0.1]],
    ["min", "s", 60, [0.5, 2.5, 12, 0.25]],
    ["t", "kg", 1000, [0.4, 2.5, 1.05]],
    ["g", "kg", 0.001, [250, 1500, 80, 4200]],
    ["kW", "W", 1000, [0.75, 2.2, 1.5, 11]],
    ["mA", "A", 0.001, [250, 20, 1500, 500]],
    ["kN", "N", 1000, [0.5, 2.4, 15]],
    ["bar", "kPa", 100, [1, 2.5, 6, 0.8]],
    ["km/h", "m/s", 1 / 3.6, [36, 54, 72, 90, 108, 18]],
  ];
  T({
    id: "einheiten",
    title: "Einheiten umrechnen",
    short: "Länge, Fläche, Volumen, Zeit, Leistung, Druck",
    formulas: [
      ["Vorsilben", "k = 1.000 · &nbsp; M = 1.000.000 · &nbsp; m = ÷ 1.000 · &nbsp; µ = ÷ 1.000.000"],
      ["Länge", "1 m = 10 dm = 100 cm = 1.000 mm"],
      ["Fläche", "1 m² = 100 dm² = 10.000 cm²; 1 cm² = 100 mm²"],
      ["Volumen", "1 m³ = 1.000 l; 1 l = 1 dm³ = 1.000 cm³"],
      ["Zeit", "1 h = 60 min = 3.600 s"],
      ["Geschwindigkeit", "km/h ÷ 3,6 = m/s"],
      ["Druck", "1 bar = 100 kPa = 100.000 Pa"],
    ],
    theory: `
      <p>Einheiten umrechnen gehört in jeden technischen Einstellungstest. Merke dir die <b>Vorsilben</b>:</p>
      <div class="tbl"><table><tr><th>Vorsilbe</th><td>M (Mega)</td><td>k (Kilo)</td><td>–</td><td>c (Zenti)</td><td>m (Milli)</td><td>µ (Mikro)</td></tr>
      <tr><th>Faktor</th><td>1.000.000</td><td>1.000</td><td>1</td><td>1/100</td><td>1/1.000</td><td>1/1.000.000</td></tr></table></div>
      <h3>Achtung bei Fläche und Volumen</h3>
      <p>Bei Flächen wird der Faktor quadriert, bei Volumen hoch drei genommen:</p>
      ${F("1 cm = 10 mm → 1 cm² = 100 mm² → 1 cm³ = 1.000 mm³")}
      <div class="beispiel"><b>Beispiele:</b><br>0,35 m = 350 mm<br>2.500 cm³ = 2,5 l<br>1,5 h = 90 min<br>72 km/h = 72 ÷ 3,6 = 20 m/s</div>
      <p><b>Kontrollfrage:</b> Wird die Einheit kleiner, wird die Zahl größer – und umgekehrt.</p>`,
    gens: [
      function () {
        const [a, b, f, vals] = pick(UNITS);
        const v = pick(vals);
        const ans = round(v * f, 6);
        return {
          q: `Rechne um: <span class="term">${num(v, 4)} ${a}</span> = ? ${b}`,
          fields: [{ label: b, ans, dp: 3 }],
          hint: a === "km/h" ? "km/h durch 3,6 = m/s" : `1 ${a} = ${num(f, 6)} ${b}`,
          steps: [a === "km/h" ? `${num(v)} ÷ 3,6 = <b>${num(ans, 3)} ${b}</b>` : `${num(v, 4)} · ${num(f, 6)} = <b>${num(ans, 4)} ${b}</b>`],
        };
      },
      function () {
        if (Math.random() < 0.5) {
          const hh = pick([0.25, 0.5, 0.75, 1.25, 1.5, 2.25, 2.75, 3.5]);
          return {
            q: `Wie viele Minuten sind ${num(hh)} Stunden?`,
            fields: [{ label: "Minuten", ans: hh * 60 }],
            hint: "1 h = 60 min",
            steps: [`${num(hh)} · 60 = <b>${num(hh * 60)} min</b>`],
          };
        }
        const min = R(3, 40) * 5;
        const h = round(min / 60, 2);
        return {
          q: `Eine Maschine läuft ${min} Minuten. Wie viele Stunden sind das? (Dezimalzahl, auf 2 Nachkommastellen)`,
          fields: [{ label: "Stunden", ans: h, dp: 2 }],
          hint: "Minuten ÷ 60 = Stunden",
          steps: [`${min} ÷ 60 = <b>${num(h, 2)} h</b> (${Math.floor(min / 60)} h ${min % 60} min)`],
        };
      },
    ],
  });

  /* =====================================================================
     3  Zahlenreihen
     ===================================================================== */
  T({
    id: "zahlenreihen",
    title: "Zahlenreihen",
    short: "Logisches Denken: Welche Zahl kommt als Nächstes?",
    formulas: [
      ["Schritt 1", "Differenzen zwischen den Zahlen bilden"],
      ["Schritt 2", "Wenn nicht gleich: Quotienten (· oder ÷) prüfen"],
      ["Schritt 3", "Zwei Rechenschritte im Wechsel? Jede zweite Zahl ansehen"],
      ["Schritt 4", "Differenzen der Differenzen / Summe der beiden Vorgänger"],
    ],
    theory: `
      <p>Zahlenreihen sind der Klassiker im Logikteil. Du musst die Regel finden, nach der die Reihe gebildet wird.</p>
      <h3>So gehst du vor</h3>
      <ol>
        <li><b>Differenzen</b> aufschreiben: 3, 7, 11, 15 → immer +4 → nächste Zahl 19</li>
        <li><b>Mal oder geteilt?</b> 2, 6, 18, 54 → immer ·3 → 162</li>
        <li><b>Abwechselnde Schritte:</b> 5, 8, 16, 19, 38 → +3, ·2, +3, ·2 → 41</li>
        <li><b>Wachsende Differenzen:</b> 1, 2, 4, 7, 11 → +1, +2, +3, +4 → 16</li>
        <li><b>Zwei Reihen ineinander:</b> 2, 10, 4, 9, 6, 8 → 2, 4, 6 und 10, 9, 8 → 8</li>
        <li><b>Summe der Vorgänger:</b> 1, 2, 3, 5, 8, 13 → 21</li>
        <li><b>Quadratzahlen:</b> 1, 4, 9, 16, 25 → 36</li>
      </ol>
      <div class="beispiel">Schreib die Rechenschritte klein <b>zwischen</b> die Zahlen – dann erkennst du das Muster meistens sofort.</div>`,
    gens: [
      function () {
        const type = R(0, 6);
        let seq = [], rule = [];
        if (type === 0) {
          const a = R(-10, 30), d = RNZ(-9, 12);
          for (let i = 0; i < 7; i++) seq.push(a + i * d);
          rule = [`Immer ${d > 0 ? "+" : M}${Math.abs(d)}`];
        } else if (type === 1) {
          const a = R(1, 5), q = pick([2, 3]);
          for (let i = 0; i < 7; i++) seq.push(a * Math.pow(q, i));
          rule = [`Immer ·${q}`];
        } else if (type === 2) {
          const a = R(1, 9), p = R(2, 6), m = pick([2, 3]);
          const ops = Math.random() < 0.5;
          seq.push(a);
          for (let i = 1; i < 7; i++) {
            const prev = seq[i - 1];
            if (ops) seq.push(i % 2 ? prev + p : prev * m);
            else seq.push(i % 2 ? prev * m : prev - p);
          }
          rule = [ops ? `Abwechselnd +${p} und ·${m}` : `Abwechselnd ·${m} und −${p}`];
        } else if (type === 3) {
          const a = R(1, 20), d0 = R(1, 5), k = R(1, 3);
          seq.push(a);
          for (let i = 1; i < 7; i++) seq.push(seq[i - 1] + d0 + (i - 1) * k);
          rule = [`Die Differenzen wachsen jeweils um ${k}: +${d0}, +${d0 + k}, +${d0 + 2 * k}, …`];
        } else if (type === 4) {
          const a = R(1, 10), d = RNZ(-4, 5), b = R(10, 40), e = RNZ(-5, 5);
          for (let i = 0; i < 7; i++) seq.push(i % 2 === 0 ? a + (i / 2) * d : b + ((i - 1) / 2) * e);
          rule = [`Zwei Reihen im Wechsel: ${seq.filter((_, i) => i % 2 === 0).slice(0, 3).join(", ")} … (${d > 0 ? "+" : M}${Math.abs(d)}) und ${seq.filter((_, i) => i % 2).slice(0, 3).join(", ")} … (${e > 0 ? "+" : M}${Math.abs(e)})`];
        } else if (type === 5) {
          seq = [R(1, 5), R(1, 6)];
          for (let i = 2; i < 7; i++) seq.push(seq[i - 1] + seq[i - 2]);
          rule = ["Jede Zahl ist die Summe der beiden vorherigen"];
        } else {
          const s = R(1, 6), c = R(-3, 5);
          for (let i = 0; i < 7; i++) seq.push((s + i) * (s + i) + c);
          rule = [`Quadratzahlen ${c === 0 ? "" : (c > 0 ? "+" : M) + Math.abs(c)}: ${s}², ${s + 1}², ${s + 2}², …${c === 0 ? "" : ` jeweils ${c > 0 ? "plus" : "minus"} ${Math.abs(c)}`}`];
        }
        const shown = seq.slice(0, 6);
        return {
          q: `Welche Zahl setzt die Reihe logisch fort?<div class="seq">${shown.map((v) => `<span>${num(v)}</span>`).join("")}<span class="q">?</span></div>`,
          fields: [{ label: "Nächste Zahl", ans: seq[6] }],
          hint: "Schreib die Differenzen zwischen die Zahlen. Sind sie nicht gleich, prüfe Multiplikation oder zwei Reihen im Wechsel.",
          steps: [`Differenzen: ${shown.slice(1).map((v, i) => (v - shown[i] >= 0 ? "+" : M) + num(Math.abs(v - shown[i]))).join(", ")}`, `Regel: ${rule[0]}`, `<b>${num(seq[6])}</b>`],
        };
      },
    ],
  });

  /* =====================================================================
     4  Sprachlogik
     ===================================================================== */
  const ANALOG = [
    ["Hammer", "Nagel", "Schraubendreher", "Schraube", ["Mutter", "Bohrer", "Zange"]],
    ["Thermometer", "Temperatur", "Waage", "Masse", ["Länge", "Zeit", "Druck"]],
    ["Buch", "Seite", "Kette", "Glied", ["Schloss", "Metall", "Fahrrad"]],
    ["Auge", "sehen", "Ohr", "hören", ["riechen", "sprechen", "fühlen"]],
    ["Kabel", "Strom", "Rohr", "Wasser", ["Metall", "Heizung", "Druck"]],
    ["Pilot", "Flugzeug", "Kapitän", "Schiff", ["Hafen", "Meer", "Mannschaft"]],
    ["warm", "heiß", "kühl", "kalt", ["lau", "Winter", "nass"]],
    ["Motor", "Auto", "Herz", "Körper", ["Blut", "Puls", "Arzt"]],
    ["Volt", "Spannung", "Ampere", "Stromstärke", ["Widerstand", "Leistung", "Energie"]],
    ["Minute", "Sekunde", "Kilometer", "Meter", ["Stunde", "Geschwindigkeit", "Strecke"]],
    ["Säge", "sägen", "Feile", "feilen", ["schleifen", "bohren", "Metall"]],
    ["Bäcker", "Brot", "Schreiner", "Möbel", ["Holz", "Hobel", "Werkstatt"]],
    ["Zahnrad", "Zahn", "Kette", "Glied", ["Rad", "Öl", "Fahrrad"]],
    ["Batterie", "Energie", "Tank", "Kraftstoff", ["Auto", "Motor", "Deckel"]],
    ["Lampe", "Licht", "Heizung", "Wärme", ["Strom", "Winter", "Heizkörper"]],
  ];
  const ODD = [
    [["Kupfer", "Aluminium", "Eisen"], "Holz", "Holz ist kein Metall."],
    [["Volt", "Ampere", "Ohm"], "Meter", "Meter ist keine elektrische Einheit."],
    [["Schraube", "Mutter", "Niete"], "Hammer", "Der Hammer ist ein Werkzeug, die anderen sind Verbindungselemente."],
    [["Zange", "Säge", "Feile"], "Messing", "Messing ist ein Werkstoff, die anderen sind Werkzeuge."],
    [["Diode", "Transistor", "Kondensator"], "Zahnrad", "Das Zahnrad ist ein mechanisches Bauteil, die anderen sind elektronische Bauteile."],
    [["Liter", "Kubikmeter", "Milliliter"], "Kilogramm", "Kilogramm ist eine Masseeinheit, die anderen sind Volumeneinheiten."],
    [["Dreieck", "Quadrat", "Kreis"], "Würfel", "Der Würfel ist ein Körper, die anderen sind Flächen."],
    [["Norden", "Süden", "Osten"], "Links", "Links ist keine Himmelsrichtung."],
    [["Bohren", "Fräsen", "Drehen"], "Lackieren", "Lackieren ist kein spanendes Fertigungsverfahren."],
    [["Newton", "Kilonewton", "Meganewton"], "Kilowatt", "Kilowatt ist eine Einheit der Leistung, die anderen sind Krafteinheiten."],
    [["Pumpe", "Ventil", "Zylinder"], "Transistor", "Pumpe, Ventil und Zylinder gehören zur Hydraulik/Pneumatik."],
    [["Gummi", "Glas", "Porzellan"], "Kupfer", "Kupfer leitet Strom, die anderen sind Isolatoren."],
  ];
  T({
    id: "sprachlogik",
    title: "Sprachlogik",
    short: "Analogien und „Welches Wort passt nicht?“",
    formulas: [
      ["Analogie A : B = C : ?", "Beziehung zwischen A und B benennen, auf C übertragen"],
      ["Typische Beziehungen", "Werkzeug–Werkstück, Gerät–Messgröße, Teil–Ganzes, Steigerung"],
      ["Passt nicht", "Oberbegriff für die Mehrheit suchen"],
    ],
    theory: `
      <h3>Analogien</h3>
      <p>Bei „Hammer verhält sich zu Nagel wie Schraubendreher zu …?“ benennst du zuerst die Beziehung: <b>Mit dem Hammer schlägt man einen Nagel ein.</b> Dann überträgst du sie: Mit dem Schraubendreher dreht man eine <b>Schraube</b> ein.</p>
      <p>Häufige Beziehungen: Werkzeug – Werkstück, Messgerät – Messgröße, Teil – Ganzes, Berufsperson – Produkt, Steigerung (warm – heiß).</p>
      <h3>Welches Wort passt nicht?</h3>
      <p>Suche einen <b>Oberbegriff</b>, der auf alle Wörter bis auf eines zutrifft: Kupfer, Aluminium, Eisen, Holz → Metalle → <b>Holz</b> passt nicht.</p>
      <div class="beispiel">Lies alle Antworten, bevor du dich entscheidest. Oft passen zwei auf den ersten Blick – nur eine passt genau.</div>`,
    gens: [
      function () {
        const [a, b, c, d, wrong] = bank(ANALOG);
        return {
          q: `<b>${a}</b> verhält sich zu <b>${b}</b> wie <b>${c}</b> zu …?`,
          mc: mc(d, wrong),
          hint: `Welche Beziehung besteht zwischen „${a}“ und „${b}“?`,
          steps: [`${a} → ${b} &nbsp;entspricht&nbsp; ${c} → <b>${d}</b>`],
        };
      },
      function () {
        const [group, odd, why] = bank(ODD);
        return {
          q: `Welches Wort passt nicht in die Reihe?`,
          mc: mc(odd, group),
          hint: "Suche einen Oberbegriff, der auf drei der vier Wörter passt.",
          steps: [`<b>${odd}</b>: ${why}`],
        };
      },
    ],
  });

  /* =====================================================================
     5  Räumliches Denken
     ===================================================================== */
  T({
    id: "raeumlich",
    title: "Räumliches Denken",
    short: "Figuren drehen und spiegeln",
    formulas: [
      ["Drehung 90° im Uhrzeigersinn", "Obere Zeile wird zur rechten Spalte"],
      ["Drehung 180°", "Oben ↔ unten und links ↔ rechts"],
      ["Spiegelung an senkrechter Achse", "Links ↔ rechts, oben bleibt oben"],
      ["Drehen ≠ Spiegeln", "Eine gespiegelte Figur kann man nicht durch Drehen erzeugen"],
    ],
    theory: `
      <p>Räumliches Vorstellungsvermögen ist für Mechatroniker wichtig (Technische Zeichnungen, Bauteile einbauen). In Tests musst du Figuren gedanklich <b>drehen</b> oder <b>spiegeln</b>.</p>
      <div class="figrow"><div>${grid([[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]], 80)}<span>Vorlage</span></div>
      <div>${grid(rot([[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]]), 80)}<span>90° gedreht ↻</span></div>
      <div>${grid(mirror([[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]]), 80)}<span>gespiegelt ↔</span></div></div>
      <h3>So gehst du vor</h3>
      <ol><li>Such dir ein <b>markantes Merkmal</b> (z. B. die lange Kante oder eine Ecke).</li>
      <li>Verfolge nur dieses Merkmal: Wo landet es nach der Drehung? Bei 90° im Uhrzeigersinn wandert „oben“ nach „rechts“.</li>
      <li>Schließe Antworten aus, bei denen das Merkmal falsch liegt.</li></ol>
      <div class="beispiel">Drehst du eine Figur, bleibt sie „dieselbe“ – du könntest sie auf dem Tisch drehen. Eine Spiegelung dagegen müsstest du umdrehen (wie ein Blatt Papier wenden).</div>`,
    gens: [
      function () {
        const f = figure();
        const right = grid(rot(f)), wrong = [grid(rotK(f, 3)), grid(mirror(f)), grid(rotK(f, 2))];
        return {
          q: `Welche Figur entsteht, wenn man die Vorlage um <b>90° im Uhrzeigersinn</b> dreht?<div class="figrow">${grid(f)}</div>`,
          mc: mc(right, wrong, { grid: true }),
          hint: "Die oberste Zeile der Vorlage wird nach der Drehung zur rechten Spalte.",
          steps: [`Richtige Figur:<div class="figrow">${right}</div>`, "Die obere Zeile der Vorlage steht jetzt rechts, von oben nach unten gelesen."],
        };
      },
      function () {
        const f = figure();
        const odd = grid(rotK(mirror(f), R(0, 3)));
        const opts = [grid(rot(f)), grid(rotK(f, 2)), grid(rotK(f, 3))];
        return {
          q: `Drei der vier Figuren sind <b>gedrehte</b> Versionen der Vorlage. Welche ist <b>gespiegelt</b> und passt nicht?<div class="figrow">${grid(f)}</div>`,
          mc: mc(odd, opts, { grid: true }),
          hint: "Such ein unsymmetrisches Merkmal (z. B. eine einzelne Ecke) und prüfe, ob es bei allen Figuren auf der gleichen Seite „im Uhrzeigersinn“ folgt.",
          steps: [`Die gespiegelte Figur:<div class="figrow">${odd}</div>`, "Sie lässt sich durch keine Drehung aus der Vorlage erzeugen."],
        };
      },
      function () {
        const f = figure();
        const right = grid(mirror(f));
        const wrong = [grid(rotK(mirror(f), 2)), grid(rot(f)), grid(rotK(f, 2))];
        return {
          q: `Welche Figur entsteht, wenn man die Vorlage an einer <b>senkrechten Achse spiegelt</b> (links ↔ rechts)?<div class="figrow">${grid(f)}</div>`,
          mc: mc(right, wrong, { grid: true }),
          hint: "Oben bleibt oben, unten bleibt unten – nur links und rechts werden vertauscht.",
          steps: [`Richtige Figur:<div class="figrow">${right}</div>`],
        };
      },
    ],
  });

  /* =====================================================================
     6  Technisches Verständnis
     ===================================================================== */
  T({
    id: "technik",
    title: "Technisches Verständnis",
    short: "Zahnräder, Riemen, Hebel, Flaschenzug",
    formulas: [
      ["Zahnräder", "Benachbarte Zahnräder drehen gegensinnig"],
      ["Übersetzung", "n₁ · z₁ = n₂ · z₂ &nbsp;(n = Drehzahl, z = Zähnezahl)"],
      ["Riementrieb", "Offener Riemen: gleiche Richtung; gekreuzter Riemen: Gegenrichtung"],
      ["Hebelgesetz", "F₁ · l₁ = F₂ · l₂"],
      ["Flaschenzug", "Zugkraft F = Last G ÷ Anzahl tragender Seile"],
    ],
    theory: `
      <h3>Zahnräder</h3>
      <p>Zwei Zahnräder, die ineinandergreifen, drehen sich <b>immer entgegengesetzt</b>. In einer Kette dreht also jedes zweite Rad gleich herum: Rad 1, 3, 5 … wie Rad 1, Rad 2, 4, 6 … andersherum.</p>
      ${gears(4, true, -1)}
      <p>Das <b>kleinere</b> Rad dreht sich <b>schneller</b>:</p>
      ${F("n₁ · z₁ = n₂ · z₂")}
      <div class="beispiel">Antrieb: 20 Zähne, 300 U/min. Abtrieb: 60 Zähne → n₂ = 300 · 20 ÷ 60 = <b>100 U/min</b></div>
      <h3>Riementrieb</h3>
      <p>Beim <b>offenen</b> Riemen drehen beide Scheiben in dieselbe Richtung, beim <b>gekreuzten</b> Riemen in entgegengesetzte Richtung.</p>
      <h3>Hebel</h3>
      ${F("Kraft · Kraftarm = Last · Lastarm")}
      <p>Je länger der Hebelarm, desto weniger Kraft brauchst du (Brechstange, Schraubenschlüssel).</p>
      <h3>Flaschenzug</h3>
      <p>Die Last verteilt sich auf alle <b>tragenden Seilstränge</b>. Bei 4 tragenden Seilen brauchst du nur ein Viertel der Kraft – musst aber viermal so viel Seil ziehen.</p>`,
    gens: [
      function () {
        const n = R(3, 7);
        const firstCw = Math.random() < 0.5;
        const k = R(1, n - 1);
        const cw = k % 2 === 0 ? firstCw : !firstCw;
        const dir = (b) => (b ? "im Uhrzeigersinn ↻" : "gegen den Uhrzeigersinn ↺");
        return {
          q: `Zahnrad 1 dreht sich ${dir(firstCw)}. In welche Richtung dreht sich Zahnrad ${k + 1}?`,
          fig: gears(n, firstCw, k),
          mc: { options: [dir(true), dir(false)], correct: cw ? 0 : 1 },
          hint: "Benachbarte Zahnräder drehen sich entgegengesetzt. Zähle mit!",
          steps: [`Rad ${k + 1} ist ${k % 2 === 0 ? "ungerade" : "gerade"} → es dreht ${k % 2 === 0 ? "wie" : "entgegen"} Rad 1`, `<b>${dir(cw)}</b>`],
        };
      },
      function () {
        const z1 = pick([12, 15, 20, 24, 30, 36, 40]);
        const z2 = pick([10, 12, 18, 20, 30, 45, 48, 60, 72, 80].filter((z) => z !== z1));
        const n1 = pick([60, 120, 180, 240, 300, 360, 600, 720, 1200]);
        const n2 = round((n1 * z1) / z2, 2);
        return {
          q: `Ein Antriebszahnrad mit ${z1} Zähnen dreht sich mit ${n1} U/min. Es treibt ein Zahnrad mit ${z2} Zähnen an. Wie schnell dreht sich das angetriebene Rad?`,
          fields: [{ label: "Drehzahl", ans: n2, dp: 2, unit: "U/min" }],
          hint: "n₁ · z₁ = n₂ · z₂. Das größere Rad dreht langsamer.",
          steps: [`n₂ = n₁ · z₁ ÷ z₂ = ${n1} · ${z1} ÷ ${z2} = <b>${num(n2)} U/min</b>`],
        };
      },
      function () {
        const crossed = Math.random() < 0.5;
        return {
          q: `Die linke Riemenscheibe dreht sich im Uhrzeigersinn. In welche Richtung dreht sich die rechte Scheibe?`,
          fig: belt(crossed),
          mc: { options: ["im Uhrzeigersinn ↻", "gegen den Uhrzeigersinn ↺"], correct: crossed ? 1 : 0 },
          hint: "Ist der Riemen offen oder gekreuzt?",
          steps: [crossed ? "Gekreuzter Riemen → Drehrichtung kehrt sich um" : "Offener Riemen → gleiche Drehrichtung", `<b>${crossed ? "gegen den Uhrzeigersinn" : "im Uhrzeigersinn"}</b>`],
        };
      },
      function () {
        const l1 = pick([10, 20, 30, 40, 50, 60, 80]);
        const l2 = pick([10, 20, 25, 40, 50, 100, 120].filter((x) => x !== l1));
        const F1 = pick([20, 40, 50, 60, 100, 150, 200, 300]);
        const F2 = round((F1 * l1) / l2, 2);
        return {
          q: `An einem Hebel wirkt links die Kraft F₁ = ${F1} N im Abstand ${l1} cm vom Drehpunkt. Welche Kraft F₂ muss rechts im Abstand ${l2} cm wirken, damit der Hebel im Gleichgewicht ist?`,
          fig: lever(l1, l2),
          fields: [{ label: "F₂", ans: F2, dp: 2, unit: "N" }],
          hint: "F₁ · l₁ = F₂ · l₂",
          steps: [`F₂ = F₁ · l₁ ÷ l₂ = ${F1} · ${l1} ÷ ${l2} = <b>${num(F2)} N</b>`],
        };
      },
      function () {
        const n = pick([2, 3, 4, 6]);
        const G = pick([120, 240, 360, 480, 600, 1200]);
        return {
          q: `Mit einem Flaschenzug soll eine Last von ${G} N gehoben werden. Die Last hängt an ${n} tragenden Seilsträngen. Welche Zugkraft ist nötig (Reibung vernachlässigt)?`,
          fields: [{ label: "Zugkraft", ans: G / n, dp: 2, unit: "N" }],
          hint: "Die Last verteilt sich gleichmäßig auf alle tragenden Seile.",
          steps: [`F = ${G} N ÷ ${n} = <b>${num(G / n)} N</b>`],
        };
      },
    ],
  });

  /* =====================================================================
     7  Elektrotechnik
     ===================================================================== */
  T({
    id: "elektro",
    title: "Elektrotechnik-Grundlagen",
    short: "Ohmsches Gesetz, Leistung, Schaltungen",
    formulas: [
      ["Ohmsches Gesetz", "U = R · I &nbsp;&nbsp; I = U ÷ R &nbsp;&nbsp; R = U ÷ I"],
      ["Elektrische Leistung", "P = U · I"],
      ["Elektrische Arbeit (Energie)", "W = P · t &nbsp;(kWh = kW · h)"],
      ["Reihenschaltung", "R<sub>ges</sub> = R₁ + R₂ + … ; gleicher Strom überall"],
      ["Parallelschaltung (2 Widerstände)", "R<sub>ges</sub> = R₁ · R₂ ÷ (R₁ + R₂) ; gleiche Spannung"],
    ],
    theory: `
      <p>Als Mechatroniker arbeitest du ständig mit Strom. Diese drei Größen musst du kennen:</p>
      <div class="tbl"><table><tr><th>Größe</th><th>Zeichen</th><th>Einheit</th></tr>
      <tr><td>Spannung</td><td>U</td><td>Volt (V)</td></tr><tr><td>Stromstärke</td><td>I</td><td>Ampere (A)</td></tr>
      <tr><td>Widerstand</td><td>R</td><td>Ohm (Ω)</td></tr><tr><td>Leistung</td><td>P</td><td>Watt (W)</td></tr></table></div>
      ${F("U = R · I &nbsp;&nbsp;(Merkhilfe: „URI“)")}
      <div class="beispiel">Eine Lampe mit 46 Ω liegt an 230 V → I = 230 ÷ 46 = <b>5 A</b></div>
      <h3>Leistung und Energiekosten</h3>
      ${F("P = U · I &nbsp;&nbsp;&nbsp; W = P · t")}
      <div class="beispiel">Ein 2 kW-Heizlüfter läuft 3 h → 6 kWh. Bei 0,35 € pro kWh kostet das <b>2,10 €</b>.</div>
      <h3>Reihen- und Parallelschaltung</h3>
      <p><b>Reihe:</b> Widerstände addieren sich, durch alle fließt derselbe Strom.<br>
      <b>Parallel:</b> Der Gesamtwiderstand ist <b>kleiner</b> als der kleinste Einzelwiderstand. Zwei gleiche Widerstände parallel ergeben die Hälfte.</p>
      <p><b>Messen:</b> Strommesser in <b>Reihe</b>, Spannungsmesser <b>parallel</b> zum Bauteil.</p>`,
    gens: [
      function () {
        const kind = R(0, 2);
        const I = pick([0.5, 1, 1.5, 2, 2.5, 4, 5, 0.2, 0.25]);
        const Rr = pick([4, 5, 10, 12, 20, 24, 46, 50, 100, 115]);
        const U = round(Rr * I, 4);
        if (kind === 0)
          return { q: `An einem Widerstand von ${Rr} Ω liegt eine Spannung von ${num(U)} V. Wie groß ist die Stromstärke?`, fields: [{ label: "I", ans: I, dp: 2, unit: "A" }], hint: "I = U ÷ R", steps: [`I = ${num(U)} V ÷ ${Rr} Ω = <b>${num(I)} A</b>`] };
        if (kind === 1)
          return { q: `Durch ein Bauteil fließen ${num(I)} A bei einer Spannung von ${num(U)} V. Wie groß ist sein Widerstand?`, fields: [{ label: "R", ans: Rr, dp: 2, unit: "Ω" }], hint: "R = U ÷ I", steps: [`R = ${num(U)} V ÷ ${num(I)} A = <b>${num(Rr)} Ω</b>`] };
        return { q: `Durch einen Widerstand von ${Rr} Ω fließt ein Strom von ${num(I)} A. Welche Spannung liegt an?`, fields: [{ label: "U", ans: U, dp: 2, unit: "V" }], hint: "U = R · I", steps: [`U = ${Rr} Ω · ${num(I)} A = <b>${num(U)} V</b>`] };
      },
      function () {
        const dev = pick([["Ein Wasserkocher", 2300], ["Ein Föhn", 1840], ["Eine Bohrmaschine", 690], ["Ein Heizlüfter", 2070], ["Eine Lötstation", 92]]);
        const I = round(dev[1] / 230, 2);
        return {
          q: `${dev[0]} hat eine Leistung von ${num(dev[1])} W und wird an 230 V betrieben. Wie groß ist die Stromstärke?`,
          fields: [{ label: "I", ans: I, dp: 2, unit: "A" }],
          hint: "P = U · I → I = P ÷ U",
          steps: [`I = ${num(dev[1])} W ÷ 230 V = <b>${num(I)} A</b>`],
        };
      },
      function () {
        const P = pick([0.5, 1, 1.5, 2, 2.5, 3]);
        const h = pick([2, 3, 4, 5, 6, 8, 10]);
        const price = pick([0.3, 0.32, 0.35, 0.4]);
        const cost = round(P * h * price, 2);
        return {
          q: `Eine Maschine mit ${num(P)} kW Leistung läuft ${h} Stunden. Eine Kilowattstunde kostet ${eur(price)}. Wie hoch sind die Stromkosten?`,
          fields: [{ label: "Kosten", ans: cost, dp: 2, unit: "€" }],
          hint: "Energie W = P · t in kWh, dann mal Preis.",
          steps: [`W = ${num(P)} kW · ${h} h = ${num(P * h)} kWh`, `${num(P * h)} kWh · ${eur(price)} = <b>${eur(cost)}</b>`],
        };
      },
      function () {
        const rs = Array.from({ length: R(2, 4) }, () => pick([10, 22, 33, 47, 56, 68, 100, 150, 220, 330, 470]));
        const sum = rs.reduce((a, b) => a + b, 0);
        return {
          q: `${rs.length} Widerstände (${rs.map((r) => r + " Ω").join(", ")}) sind in <b>Reihe</b> geschaltet. Wie groß ist der Gesamtwiderstand?`,
          fields: [{ label: "R_ges", ans: sum, unit: "Ω" }],
          hint: "In Reihe addieren sich die Widerstände.",
          steps: [`R<sub>ges</sub> = ${rs.join(" + ")} = <b>${sum} Ω</b>`],
        };
      },
      function () {
        const [r1, r2] = pick([[10, 10], [20, 20], [100, 100], [6, 3], [12, 6], [30, 60], [20, 30], [40, 60], [12, 4], [90, 180], [15, 10]]);
        const Rg = round((r1 * r2) / (r1 + r2), 2);
        return {
          q: `Zwei Widerstände R₁ = ${r1} Ω und R₂ = ${r2} Ω sind <b>parallel</b> geschaltet. Berechne den Gesamtwiderstand.`,
          fields: [{ label: "R_ges", ans: Rg, dp: 2, unit: "Ω" }],
          hint: "R_ges = R₁ · R₂ ÷ (R₁ + R₂)",
          steps: [`R<sub>ges</sub> = ${r1} · ${r2} ÷ (${r1} + ${r2}) = ${r1 * r2} ÷ ${r1 + r2} = <b>${num(Rg)} Ω</b>`],
        };
      },
    ],
  });

  /* =====================================================================
     8  Physik & Mechanik
     ===================================================================== */
  T({
    id: "physik",
    title: "Physik & Mechanik",
    short: "Geschwindigkeit, Kraft, Druck, Arbeit, Dichte",
    formulas: [
      ["Geschwindigkeit", "v = s ÷ t"],
      ["Gewichtskraft", "F<sub>G</sub> = m · g &nbsp;(g ≈ 9,81 m/s²)"],
      ["Druck", "p = F ÷ A &nbsp;(1 bar = 10 N/cm²)"],
      ["Hydraulische Presse", "F₁ ÷ A₁ = F₂ ÷ A₂"],
      ["Arbeit / Leistung", "W = F · s &nbsp;&nbsp; P = W ÷ t"],
      ["Dichte", "ρ = m ÷ V &nbsp;(Stahl ≈ 7,85 g/cm³)"],
    ],
    theory: `
      <h3>Geschwindigkeit</h3>
      ${F("v = s ÷ t")}
      <p>Beachte die Einheiten: 90 km/h = 90 ÷ 3,6 = 25 m/s.</p>
      <h3>Kraft und Gewichtskraft</h3>
      <p>Kraft wird in <b>Newton (N)</b> gemessen. Auf eine Masse von 1 kg wirkt eine Gewichtskraft von rund 9,81 N (in Tests oft gerundet auf 10 N).</p>
      <h3>Druck und Hydraulik</h3>
      ${F("p = F ÷ A")}
      <p>In der Hydraulik wirkt der gleiche Druck überall im Öl. Ein großer Kolben erzeugt daher eine große Kraft: F₂ = F₁ · A₂ ÷ A₁.</p>
      <div class="beispiel">Kleiner Kolben 5 cm², Kraft 200 N. Großer Kolben 100 cm² → F₂ = 200 · 100 ÷ 5 = <b>4.000 N</b></div>
      <h3>Arbeit, Leistung, Dichte</h3>
      <p>Arbeit = Kraft · Weg (Einheit Joule = Nm), Leistung = Arbeit pro Zeit (Watt = J/s). Die Dichte gibt an, wie schwer 1 cm³ eines Stoffes ist.</p>`,
    gens: [
      function () {
        const v = pick([36, 45, 54, 60, 72, 80, 90, 100, 120]);
        const t = pick([0.25, 0.5, 0.75, 1.5, 2, 2.5]);
        const s = v * t;
        const ask = R(0, 1);
        if (ask === 0)
          return { q: `Ein Lkw fährt mit ${v} km/h. Welche Strecke legt er in ${num(t)} Stunden zurück?`, fields: [{ label: "s", ans: s, dp: 2, unit: "km" }], hint: "s = v · t", steps: [`s = ${v} km/h · ${num(t)} h = <b>${num(s)} km</b>`] };
        return { q: `Ein Transporter fährt ${num(s)} km in ${num(t * 60)} Minuten. Wie hoch ist seine Durchschnittsgeschwindigkeit in km/h?`, fields: [{ label: "v", ans: v, dp: 2, unit: "km/h" }], hint: "Zeit in Stunden umrechnen, dann v = s ÷ t", steps: [`t = ${num(t * 60)} min = ${num(t)} h`, `v = ${num(s)} ÷ ${num(t)} = <b>${num(v)} km/h</b>`] };
      },
      function () {
        const m = pick([2, 5, 8, 12.5, 20, 50, 75, 120]);
        const F = round(m * 9.81, 2);
        return {
          q: `Welche Gewichtskraft wirkt auf ein Bauteil mit der Masse ${num(m)} kg? (g = 9,81 m/s²)`,
          fields: [{ label: "F_G", ans: F, dp: 2, unit: "N" }],
          hint: "F = m · g",
          steps: [`F = ${num(m)} kg · 9,81 m/s² = <b>${num(F)} N</b>`],
        };
      },
      function () {
        const A1 = pick([2, 4, 5, 10]);
        const A2 = pick([40, 50, 80, 100, 200]);
        const F1 = pick([50, 100, 150, 200, 250]);
        const F2 = (F1 * A2) / A1;
        return {
          q: `Bei einer hydraulischen Presse drückt man mit ${F1} N auf einen Kolben mit ${A1} cm² Fläche. Der Arbeitskolben hat ${A2} cm². Welche Kraft erzeugt er?`,
          fields: [{ label: "F₂", ans: F2, dp: 2, unit: "N" }],
          hint: "Gleicher Druck: F₁ ÷ A₁ = F₂ ÷ A₂",
          steps: [`p = ${F1} N ÷ ${A1} cm² = ${num(F1 / A1)} N/cm²`, `F₂ = ${num(F1 / A1)} N/cm² · ${A2} cm² = <b>${num(F2)} N</b>`],
        };
      },
      function () {
        const F = pick([200, 400, 500, 800, 1000, 1200]);
        const s = pick([1.5, 2, 3, 4, 5, 6]);
        const t = pick([2, 4, 5, 8, 10]);
        const W = F * s;
        const askP = Math.random() < 0.5;
        return {
          q: `Ein Motor hebt eine Last mit der Kraft ${num(F)} N um ${num(s)} m ${askP ? `in ${t} Sekunden` : ""} an. ${askP ? "Welche Leistung ist dafür nötig?" : "Welche Arbeit wird verrichtet?"}`,
          fields: [askP ? { label: "P", ans: round(W / t, 2), dp: 2, unit: "W" } : { label: "W", ans: W, dp: 2, unit: "J" }],
          hint: askP ? "Erst W = F · s, dann P = W ÷ t" : "W = F · s",
          steps: askP ? [`W = ${num(F)} · ${num(s)} = ${num(W)} J`, `P = ${num(W)} J ÷ ${t} s = <b>${num(W / t)} W</b>`] : [`W = ${num(F)} N · ${num(s)} m = <b>${num(W)} J</b>`],
        };
      },
      function () {
        const [mat, rho] = pick([["Stahl", 7.85], ["Aluminium", 2.7], ["Kupfer", 8.96]]);
        const a = pick([2, 4, 5, 10]), b = pick([2, 3, 5, 10]), c = pick([1, 2, 4, 5]);
        const V = a * b * c;
        const m = round(V * rho, 2);
        return {
          q: `Ein Quader aus ${mat} (Dichte ${num(rho)} g/cm³) ist ${a} cm × ${b} cm × ${c} cm groß. Wie schwer ist er in Gramm?`,
          fields: [{ label: "m", ans: m, dp: 2, unit: "g" }],
          hint: "Erst das Volumen, dann m = ρ · V",
          steps: [`V = ${a} · ${b} · ${c} = ${V} cm³`, `m = ${V} cm³ · ${num(rho)} g/cm³ = <b>${num(m)} g</b>`],
        };
      },
    ],
  });

  /* =====================================================================
     9  Konzentration
     ===================================================================== */
  T({
    id: "konzentration",
    title: "Konzentration",
    short: "Zeichen zählen, Zahlen vergleichen – unter Zeitdruck",
    formulas: [
      ["Zeichen zählen", "Zeile in Gruppen abarbeiten, Zwischenstände notieren"],
      ["Zahlen vergleichen", "Ziffer für Ziffer, am besten von hinten"],
    ],
    theory: `
      <p>Konzentrationstests prüfen, wie genau du unter Zeitdruck arbeitest. Typisch sind ähnliche Zeichen wie <span class="term">b d p q</span>, die leicht verwechselt werden.</p>
      <h3>Tipps</h3>
      <ul><li>Arbeite <b>gruppenweise</b> und merke dir Zwischenstände (z. B. nach jeder Gruppe).</li>
      <li>Fahre mit dem Finger oder Stift mit – im Test mit der Maus.</li>
      <li>Nicht hetzen: Ein Fehler kostet mehr als ein paar Sekunden.</li>
      <li>Bei Zahlenvergleichen von <b>hinten</b> lesen – das Auge „rät“ sonst den Rest.</li></ul>
      <div class="beispiel">Wie oft kommt <b>d</b> vor? <span class="term">bdqp dbbd pqdd</span> → 1 + 2 + 2 = <b>5</b></div>`,
    gens: [
      function () {
        const letters = pick([["b", "d", "p", "q"], ["m", "n", "u", "w"], ["6", "9", "8", "0"]]);
        const target = pick(letters);
        const groups = [];
        let count = 0;
        for (let g = 0; g < 8; g++) {
          let s = "";
          for (let i = 0; i < 6; i++) {
            const ch = pick(letters);
            if (ch === target) count++;
            s += ch;
          }
          groups.push(s);
        }
        return {
          q: `Wie oft kommt das Zeichen <b class="conc-t">${target}</b> in der folgenden Zeile vor?<div class="conc">${groups.join(" ")}</div>`,
          fields: [{ label: "Anzahl", ans: count }],
          hint: "Zähle gruppenweise und addiere.",
          steps: [groups.map((g) => [...g].filter((c) => c === target).length).join(" + ") + ` = <b>${count}</b>`],
        };
      },
      function () {
        const n = 8;
        let same = 0;
        const rows = [];
        for (let i = 0; i < n; i++) {
          const a = String(R(100000, 999999));
          let b = a;
          if (Math.random() < 0.5) {
            const pos = R(0, 5);
            let d;
            do d = String(R(0, 9)); while (d === a[pos]);
            b = a.slice(0, pos) + d + a.slice(pos + 1);
          } else same++;
          rows.push([a, b]);
        }
        return {
          q: `Wie viele Zahlenpaare sind <b>völlig identisch</b>?<div class="tbl"><table class="conc-tbl">${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</table></div>`,
          fields: [{ label: "identische Paare", ans: same }],
          hint: "Vergleiche Ziffer für Ziffer, am besten von hinten nach vorne.",
          steps: [rows.map(([a, b], i) => `${i + 1}: ${a === b ? "gleich" : "verschieden"}`).join(" · "), `<b>${same} Paare</b> sind identisch.`],
        };
      },
    ],
  });

  /* =====================================================================
     10 Technik- & Allgemeinwissen
     ===================================================================== */
  const WISSEN = [
    ["Welche Einheit hat die elektrische Spannung?", "Volt", ["Ampere", "Ohm", "Watt"], "Spannung U wird in Volt (V) gemessen."],
    ["Welche Einheit hat der elektrische Widerstand?", "Ohm", ["Volt", "Ampere", "Hertz"], "Widerstand R wird in Ohm (Ω) gemessen."],
    ["In welcher Einheit wird Kraft angegeben?", "Newton", ["Joule", "Pascal", "Watt"], "Kraft F wird in Newton (N) gemessen."],
    ["In welcher Einheit wird Druck angegeben?", "Pascal", ["Newton", "Joule", "Hertz"], "Druck p: Pascal (Pa); in der Technik oft bar (1 bar = 100.000 Pa)."],
    ["Was gibt die Einheit Hertz (Hz) an?", "Frequenz", ["Leistung", "Spannung", "Drehmoment"], "Hertz = Schwingungen pro Sekunde."],
    ["Welches Metall leitet elektrischen Strom am besten?", "Silber", ["Kupfer", "Aluminium", "Eisen"], "Silber leitet am besten, Kupfer knapp dahinter – Kupfer ist aber viel günstiger."],
    ["Welcher Werkstoff ist ein Halbleiter?", "Silizium", ["Kupfer", "Gummi", "Glas"], "Silizium ist das Grundmaterial für Dioden, Transistoren und Chips."],
    ["Welches Bauteil speichert elektrische Ladung?", "Kondensator", ["Widerstand", "Diode", "Spule"], "Der Kondensator speichert Ladung im elektrischen Feld."],
    ["Welches Bauteil lässt Strom nur in eine Richtung durch?", "Diode", ["Kondensator", "Widerstand", "Sicherung"], "Die Diode sperrt in eine Richtung (Ventilwirkung)."],
    ["Wofür steht die Abkürzung SPS?", "Speicherprogrammierbare Steuerung", ["Spannungs-Prüf-System", "Sensor-Positions-Schalter", "Standard-Pneumatik-System"], "Die SPS steuert Maschinen und Anlagen – Kernwerkzeug der Mechatronik."],
    ["Welche Fachgebiete verbindet die Mechatronik?", "Mechanik, Elektronik und Informatik", ["Chemie, Physik und Biologie", "Mechanik, Hydraulik und Chemie", "Elektronik, Medizin und Informatik"], "Mechatronik = Mechanik + Elektronik + Informatik."],
    ["Welcher Sensor erkennt Metallteile berührungslos?", "Induktiver Sensor", ["Thermoelement", "Dehnungsmessstreifen", "Mikrofon"], "Induktive Näherungsschalter reagieren auf Metall im Magnetfeld."],
    ["Wie wird ein Strommessgerät (Amperemeter) angeschlossen?", "In Reihe zum Verbraucher", ["Parallel zum Verbraucher", "Zwischen Schutzleiter und Erde", "Ohne Verbindung, berührungslos"], "Der Strom muss durch das Messgerät fließen."],
    ["Wie wird ein Spannungsmessgerät (Voltmeter) angeschlossen?", "Parallel zum Bauteil", ["In Reihe zum Bauteil", "Nur an den Schutzleiter", "Hinter der Sicherung in Reihe"], "Spannung ist ein Potenzialunterschied und wird parallel gemessen."],
    ["Wofür steht CNC?", "Computerized Numerical Control", ["Central Network Computer", "Controlled Nut Cutting", "Common Numeric Code"], "CNC-Maschinen werden über Programme gesteuert."],
    ["Was bedeutet die Angabe M8 bei einer Schraube?", "Metrisches Gewinde mit 8 mm Nenndurchmesser", ["8 mm lange Schraube", "Festigkeitsklasse 8", "Material Messing, 8 Gänge"], "M = metrisches ISO-Gewinde, 8 = Nenndurchmesser in mm."],
    ["Messing ist eine Legierung aus …", "Kupfer und Zink", ["Kupfer und Zinn", "Eisen und Kohlenstoff", "Aluminium und Magnesium"], "Kupfer + Zinn ergibt Bronze, Eisen + Kohlenstoff ergibt Stahl."],
    ["Stahl ist eine Legierung aus Eisen und …", "Kohlenstoff", ["Kupfer", "Zink", "Blei"], "Stahl enthält meist weniger als 2 % Kohlenstoff."],
    ["Mit welchem Messzeug misst man Außen-, Innen- und Tiefenmaße?", "Messschieber", ["Maßband", "Winkelmesser", "Wasserwaage"], "Der Messschieber misst typischerweise auf 0,1 mm oder 0,05 mm genau."],
    ["Womit arbeitet die Pneumatik?", "Druckluft", ["Hydrauliköl", "Wasserdampf", "Elektrischem Strom"], "Pneumatik = Druckluft, Hydraulik = Flüssigkeit (meist Öl)."],
    ["Welche Netzspannung hat eine normale Steckdose in Deutschland?", "230 V", ["110 V", "400 V", "12 V"], "230 V Wechselspannung mit 50 Hz; Drehstrom hat 400 V."],
    ["Welche Farbe hat der Schutzleiter?", "Grün-gelb", ["Blau", "Braun", "Schwarz"], "Blau ist der Neutralleiter, Braun/Schwarz/Grau sind Außenleiter."],
    ["Was wandelt ein Elektromotor um?", "Elektrische in mechanische Energie", ["Mechanische in elektrische Energie", "Wärme in elektrische Energie", "Wechselstrom in Gleichstrom"], "Der Generator macht es umgekehrt."],
    ["Wozu dient ein Transformator?", "Wechselspannung umwandeln", ["Gleichstrom speichern", "Strom messen", "Frequenz erhöhen"], "Ein Trafo setzt Wechselspannung herauf oder herab."],
    ["Welche Dezimalzahl entspricht der Binärzahl 1010?", "10", ["12", "8", "5"], "1·8 + 0·4 + 1·2 + 0·1 = 10"],
    ["Wo hat die BMW Group ihren Hauptsitz?", "München", ["Stuttgart", "Ingolstadt", "Wolfsburg"], "BMW = Bayerische Motoren Werke, Sitz in München."],
    ["Was stellt MTU Aero Engines vor allem her?", "Flugzeugtriebwerke", ["Lkw-Motoren", "Windkraftanlagen", "Schiffsschrauben"], "MTU Aero Engines in München entwickelt, fertigt und wartet Triebwerke."],
    ["Wofür steht die Abkürzung TUM?", "Technische Universität München", ["Technisches Unternehmen München", "Transport und Mechanik", "Technik-Union Mechatronik"], "Die TUM bildet auch selbst in technischen Berufen aus."],
    ["Was bedeutet das englische Wort „gear“?", "Zahnrad", ["Schraube", "Werkzeug", "Hebel"], "gear = Zahnrad, gearbox = Getriebe."],
    ["Was bedeutet das englische Wort „wrench“?", "Schraubenschlüssel", ["Hammer", "Zange", "Bohrer"], "wrench (US) bzw. spanner (UK) = Schraubenschlüssel."],
    ["Was bedeutet „screw“?", "Schraube", ["Mutter", "Draht", "Säge"], "nut = Mutter, bolt = Bolzen/Schraube mit Mutter."],
    ["Welcher Stoff ist ein guter elektrischer Isolator?", "Porzellan", ["Kupfer", "Graphit", "Salzwasser"], "Porzellan, Glas, Gummi und viele Kunststoffe isolieren."],
    ["Welches Gas ist der Hauptbestandteil der Luft?", "Stickstoff", ["Sauerstoff", "Kohlendioxid", "Wasserstoff"], "Luft besteht zu ca. 78 % aus Stickstoff und 21 % aus Sauerstoff."],
    ["Welche Aufgabe hat eine Sicherung im Stromkreis?", "Sie unterbricht bei zu hohem Strom", ["Sie erhöht die Spannung", "Sie speichert Energie", "Sie misst den Verbrauch"], "Sie schützt Leitungen vor Überlastung und Kurzschluss."],
  ];
  T({
    id: "wissen",
    title: "Technik- & Allgemeinwissen",
    short: "Einheiten, Bauteile, Werkstoffe, Unternehmen",
    formulas: [
      ["Einheiten", "Spannung V · Strom A · Widerstand Ω · Leistung W · Kraft N · Druck Pa/bar · Frequenz Hz"],
      ["Leiterfarben", "Schutzleiter grün-gelb · Neutralleiter blau · Außenleiter braun/schwarz/grau"],
      ["Legierungen", "Messing = Cu + Zn · Bronze = Cu + Sn · Stahl = Fe + C"],
    ],
    theory: `
      <p>Viele Tests enthalten einen Wissensteil mit Fragen zu Technik, Physik und manchmal zum Unternehmen selbst.</p>
      <h3>Das solltest du sicher können</h3>
      <ul><li>Die wichtigsten <b>Einheiten</b> (siehe Formelsammlung)</li>
      <li>Elektronische <b>Bauteile</b>: Widerstand, Kondensator, Diode, Transistor, Relais, Sicherung</li>
      <li><b>Werkstoffe</b>: Stahl, Aluminium, Kupfer, Messing, Kunststoffe – und welche leiten</li>
      <li><b>Sicherheit</b>: Leiterfarben, die 5 Sicherheitsregeln der Elektrotechnik</li>
      <li>Ein paar <b>englische Fachwörter</b> (gear, screw, wrench, drill, spring)</li></ul>
      <h3>Das Unternehmen kennen</h3>
      <p>Informiere dich vor dem Test und dem Vorstellungsgespräch über den Betrieb: Was stellt er her, wo sind die Standorte, wie viele Mitarbeiter? Beispiele: <b>BMW</b> (Autos, Sitz München), <b>MTU Aero Engines</b> (Flugzeugtriebwerke, München), <b>TUM</b> (Technische Universität München, bildet in eigenen Werkstätten aus).</p>
      <div class="beispiel"><b>5 Sicherheitsregeln:</b> 1. Freischalten · 2. Gegen Wiedereinschalten sichern · 3. Spannungsfreiheit feststellen · 4. Erden und kurzschließen · 5. Benachbarte, unter Spannung stehende Teile abdecken</div>`,
    gens: [
      function () {
        const [q, right, wrong, why] = bank(WISSEN);
        return { q, mc: mc(right, wrong), hint: "Schließe zuerst die Antworten aus, die sicher falsch sind.", steps: [`<b>${right}</b> – ${why}`] };
      },
    ],
  });

  LernApp.register({
    id: "einstellungstest",
    name: "Einstellungstest Mechatronik",
    tagline: "BMW, MTU, TUM & Co. · Logik, Technik, Rechnen",
    countdownLabel: "Einstellungstest",
    intro: `<p>Viele Betriebe lassen Bewerber für die Ausbildung zum Mechatroniker einen <b>Eignungs- oder Einstellungstest</b> machen – oft online, manchmal vor Ort. Aufbau und Aufgaben sind je nach Betrieb unterschiedlich. Die Bereiche hier kommen aber in fast allen technischen Tests vor.</p>
      <p><b>Wichtig:</b> Meistens ist <b>kein Taschenrechner</b> erlaubt und die Zeit ist knapp. Übe deshalb auch hier ohne Rechner und nutze die Testsimulation mit Zeitlimit.</p>`,
    exam: { counts: [15, 25, 40], secPerTask: 45, grade: false },
    topics,
  });
})();
