/* Kern: Fächer-Register und Hilfsfunktionen für Aufgaben-Generatoren.
   Neue Fächer registrieren sich mit LernApp.register({...}) – siehe js/faecher/mathematik.js. */
(function () {
  "use strict";

  const LernApp = (window.LernApp = {
    subjects: [],
    register(subject) {
      this.subjects.push(subject);
    },
  });

  /* ---------- Zufall ---------- */
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const RNZ = (a, b) => {
    let v = 0;
    while (v === 0) v = R(a, b);
    return v;
  };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* ---------- Zahlen ---------- */
  const round = (n, d = 2) => {
    const f = Math.pow(10, d);
    return Math.round((n + Number.EPSILON * Math.sign(n)) * f) / f;
  };
  const MINUS = "−";
  // Deutsche Schreibweise, bis zu d Nachkommastellen, ohne überflüssige Nullen
  const num = (n, d = 2) => {
    const s = round(n, d).toLocaleString("de-DE", { maximumFractionDigits: d });
    return s.replace(/^-/, MINUS);
  };
  // Feste Nachkommastellen (z. B. Geldbeträge)
  const fix = (n, d = 2) =>
    round(n, d)
      .toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d })
      .replace(/^-/, MINUS);
  const eur = (n) => fix(n, 2) + " €";
  const pct = (n, d = 2) => num(n, d) + " %";
  // Zahl in Klammern, wenn negativ: 3 · (−2)
  const par = (n, d = 2) => (n < 0 ? "(" + num(n, d) + ")" : num(n, d));

  // Vorzeichen-Term: coef(3,'x',true) -> "3x", coef(-1,'x',false) -> " − x"
  const coef = (a, v, first) => {
    if (a === 0) return "";
    const abs = Math.abs(a);
    const body = (abs === 1 && v ? "" : num(abs)) + (v || "");
    if (first) return (a < 0 ? MINUS : "") + body;
    return (a < 0 ? " " + MINUS + " " : " + ") + body;
  };
  // Polynom-Term aus [[koeff, variable], ...]
  const poly = (terms) => {
    let out = "";
    for (const [a, v] of terms) {
      if (a === 0) continue;
      out += coef(a, v, out === "");
    }
    return out || "0";
  };

  const gcd = (a, b) => {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) [a, b] = [b, a % b];
    return a;
  };

  /* ---------- Eingaben auswerten ---------- */
  // Akzeptiert 12,5 · 12.5 · 1.234,50 · −3 · 3/4 · 12 € · 5 %
  function parseNumber(raw) {
    if (raw == null) return NaN;
    let s = String(raw).trim().replace(/[−–]/g, "-").replace(/\s|€|%|°/g, "");
    if (!s) return NaN;
    if (/^-?\d+(?:[.,]\d+)?\/-?\d+(?:[.,]\d+)?$/.test(s)) {
      const [p, q] = s.split("/").map((t) => parseNumber(t));
      return q === 0 ? NaN : p / q;
    }
    if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ""); // 1.234 als Tausender
    if (!/^-?\d*\.?\d+$/.test(s)) return NaN;
    return parseFloat(s);
  }

  /* ---------- SVG: Koordinatensystem ---------- */
  function plot({ fns = [], points = [], xr = [-6, 6], yr = [-6, 6], w = 320, h = 320, xl = "x", yl = "y" }) {
    const pad = 22;
    const sx = (x) => pad + ((x - xr[0]) / (xr[1] - xr[0])) * (w - 2 * pad);
    const sy = (y) => h - pad - ((y - yr[0]) / (yr[1] - yr[0])) * (h - 2 * pad);
    let g = "";
    const stepX = xr[1] - xr[0] > 16 ? 2 : 1;
    const stepY = yr[1] - yr[0] > 16 ? 2 : 1;
    for (let x = Math.ceil(xr[0]); x <= xr[1]; x += 1)
      g += `<line x1="${sx(x)}" y1="${sy(yr[0])}" x2="${sx(x)}" y2="${sy(yr[1])}" class="pl-grid"/>`;
    for (let y = Math.ceil(yr[0]); y <= yr[1]; y += 1)
      g += `<line x1="${sx(xr[0])}" y1="${sy(y)}" x2="${sx(xr[1])}" y2="${sy(y)}" class="pl-grid"/>`;
    g += `<line x1="${sx(xr[0])}" y1="${sy(0)}" x2="${sx(xr[1])}" y2="${sy(0)}" class="pl-axis"/>`;
    g += `<line x1="${sx(0)}" y1="${sy(yr[0])}" x2="${sx(0)}" y2="${sy(yr[1])}" class="pl-axis"/>`;
    g += `<text x="${sx(xr[1]) - 4}" y="${sy(0) - 6}" class="pl-lab" text-anchor="end">${xl}</text>`;
    g += `<text x="${sx(0) + 6}" y="${sy(yr[1]) + 10}" class="pl-lab">${yl}</text>`;
    for (let x = Math.ceil(xr[0] / stepX) * stepX; x <= xr[1]; x += stepX)
      if (x !== 0 && x !== xr[1])
        g += `<text x="${sx(x)}" y="${sy(0) + 13}" class="pl-num" text-anchor="middle">${num(x)}</text>`;
    for (let y = Math.ceil(yr[0] / stepY) * stepY; y <= yr[1]; y += stepY)
      if (y !== 0 && y !== yr[1])
        g += `<text x="${sx(0) - 5}" y="${sy(y) + 4}" class="pl-num" text-anchor="end">${num(y)}</text>`;
    fns.forEach((fn, i) => {
      let d = "";
      const n = 200;
      let pen = false;
      for (let k = 0; k <= n; k++) {
        const x = xr[0] + ((xr[1] - xr[0]) * k) / n;
        const y = fn.f(x);
        if (!isFinite(y) || y < yr[0] - 2 || y > yr[1] + 2) {
          pen = false;
          continue;
        }
        d += (pen ? "L" : "M") + sx(x).toFixed(1) + " " + sy(y).toFixed(1);
        pen = true;
      }
      g += `<path d="${d}" class="pl-fn pl-fn${i % 3}" fill="none" clip-path="url(#plc)"/>`;
      if (fn.label) {
        const lx = fn.lx != null ? fn.lx : xr[1] - 1.2;
        g += `<text x="${sx(lx)}" y="${sy(fn.f(lx)) - 8}" class="pl-fnlab pl-t${i % 3}">${fn.label}</text>`;
      }
    });
    for (const p of points) {
      g += `<circle cx="${sx(p.x)}" cy="${sy(p.y)}" r="4" class="pl-pt"/>`;
      if (p.label)
        g += `<text x="${sx(p.x) + 7}" y="${sy(p.y) - 7}" class="pl-ptlab">${p.label}</text>`;
    }
    return `<div class="plot"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Koordinatensystem">
      <defs><clipPath id="plc"><rect x="${pad}" y="${pad}" width="${w - 2 * pad}" height="${h - 2 * pad}"/></clipPath></defs>
      <rect x="0" y="0" width="${w}" height="${h}" class="pl-bg"/>${g}</svg></div>`;
  }

  /* ---------- SVG: rechtwinkliges Dreieck ---------- */
  // Rechter Winkel bei B. Seiten: ank = AB (Ankathete zu α), geg = BC (Gegenkathete zu α), hyp = AC.
  function triangle({ ank = "", geg = "", hyp = "", alpha = "" }) {
    const A = [30, 170], B = [270, 170], C = [270, 40];
    return `<div class="plot tri"><svg viewBox="0 0 320 210" role="img" aria-label="Rechtwinkliges Dreieck">
      <polygon points="${A} ${B} ${C}" class="tri-shape"/>
      <polyline points="252,170 252,152 270,152" class="tri-right" fill="none"/>
      <circle cx="263" cy="161" r="1.8" class="tri-dot"/>
      <path d="M 78 170 A 48 48 0 0 0 72.2 147.2" class="tri-arc" fill="none"/>
      <text x="84" y="162" class="tri-lab">${alpha || "α"}</text>
      <text x="150" y="194" class="tri-lab" text-anchor="middle">${ank}</text>
      <text x="282" y="110" class="tri-lab">${geg}</text>
      <text x="138" y="92" class="tri-lab" text-anchor="end">${hyp}</text>
      <text x="16" y="186" class="tri-v">A</text><text x="276" y="188" class="tri-v">B</text><text x="276" y="36" class="tri-v">C</text>
    </svg></div>`;
  }

  // Multiple Choice: richtige Antwort + Distraktoren, gemischt
  const mcq = (right, wrong, extra = {}) => {
    const options = shuffle([right, ...wrong]);
    return { options, correct: options.indexOf(right), ...extra };
  };

  LernApp.u = { mcq, R, RNZ, pick, shuffle, round, num, fix, eur, pct, par, coef, poly, gcd, MINUS, parseNumber, plot, triangle };
})();
