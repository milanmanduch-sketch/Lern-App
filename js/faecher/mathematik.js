/* Fach Mathematik – Abschlussprüfung Wirtschaftsschule Bayern.
   Jedes Thema hat eine Erklärung (theory), Formeln für die Formelsammlung (formulas)
   und Generatoren, die bei jedem Aufruf eine neue Aufgabe mit Lösungsweg erzeugen.

   Aufgabenformat:
   { q: HTML, fig?: HTML, fields: [{ label, ans, dp?, unit? }], unordered?: true,
     mc?: { options: [HTML], correct: Index }, hint: HTML, steps: [HTML] }
   dp = verlangte Nachkommastellen (Toleranz ±1 in der letzten Stelle); ohne dp → exakt. */
(function () {
  "use strict";
  const { R, RNZ, pick, shuffle, round, num, fix, eur, pct, par, coef, poly, gcd, MINUS, plot, triangle } = LernApp.u;
  const M = MINUS;
  const F = (s) => `<div class="formel">${s}</div>`;
  const lin = (m, b) => "y = " + poly([[m, "x"], [b, ""]]);

  const topics = [];
  const T = (t) => topics.push(t);

  /* =====================================================================
     1  Dreisatz & Verteilungsrechnung
     ===================================================================== */
  T({
    id: "dreisatz",
    title: "Dreisatz & Verteilungsrechnung",
    short: "Proportional, antiproportional, Gewinnverteilung",
    formulas: [
      ["Proportional (je mehr, desto mehr)", "Wert für 1 = Wert ÷ Menge, dann × neue Menge"],
      ["Antiproportional (je mehr, desto weniger)", "Gesamtmenge = Menge × Wert, dann ÷ neue Menge"],
      ["Verteilung im Verhältnis a : b", "1 Teil = Gesamt ÷ (a + b)"],
    ],
    theory: `
      <p>Beim Dreisatz schließt du in drei Schritten von einer bekannten auf eine gesuchte Größe: <b>gegeben → Einheit (1) → gesucht</b>.</p>
      <h3>Proportional</h3>
      <p>Doppelte Menge, doppelter Preis. Auf die Einheit schließt du durch <b>Teilen</b>, auf die neue Menge durch <b>Malnehmen</b>.</p>
      <div class="beispiel"><b>Beispiel:</b> 4 kg kosten 10,00 €. Was kosten 7 kg?<br>
      1 kg: 10,00 € ÷ 4 = 2,50 € &nbsp;→&nbsp; 7 kg: 2,50 € × 7 = <b>17,50 €</b></div>
      <h3>Antiproportional</h3>
      <p>Doppelt so viele Arbeiter brauchen halb so lange. Hier rechnest du genau umgekehrt: erst <b>malnehmen</b>, dann <b>teilen</b>.</p>
      <div class="beispiel"><b>Beispiel:</b> 6 Arbeiter brauchen 10 Tage. Wie lange brauchen 4?<br>
      1 Arbeiter: 6 × 10 = 60 Tage &nbsp;→&nbsp; 4 Arbeiter: 60 ÷ 4 = <b>15 Tage</b></div>
      <h3>Verteilungsrechnung</h3>
      <p>Typisch in der Wirtschaft: Ein Gewinn wird im Verhältnis der Kapitalanteile verteilt. Zähle alle Teile zusammen und berechne den Wert eines Teils.</p>
      <div class="beispiel"><b>Beispiel:</b> 9.000 € im Verhältnis 2 : 3 : 4 verteilen.<br>
      9 Teile → 1 Teil = 1.000 € → Anteile <b>2.000 €, 3.000 €, 4.000 €</b></div>`,
    gens: [
      function () {
        const items = pick([
          ["kg Äpfel", "kg"],
          ["Liter Heizöl", "Liter"],
          ["m Stoff", "m"],
          ["Druckerpatronen", "Stück"],
        ]);
        const unit = round(R(12, 48) / 10 + pick([0, 0.05]), 2);
        const a = R(3, 9);
        let b = R(4, 15);
        if (b === a) b++;
        const pa = round(unit * a, 2);
        const ans = round(pa / a * b, 2);
        return {
          q: `${a} ${items[0]} kosten ${eur(pa)}. Wie viel kosten ${b} ${items[0]}?`,
          fields: [{ label: "Preis", ans, dp: 2, unit: "€" }],
          hint: "Proportional: Rechne zuerst den Preis für 1 " + items[1] + " aus.",
          steps: [
            `1 ${items[1]}: ${eur(pa)} ÷ ${a} = ${eur(pa / a)}`,
            `${b} ${items[1]}: ${eur(pa / a)} × ${b} = <b>${eur(ans)}</b>`,
          ],
        };
      },
      function () {
        const [who, what] = pick([
          ["Maschinen", "Stunden"],
          ["Arbeiter", "Tage"],
          ["Lkw", "Fahrten"],
        ]);
        let a, t, b, total;
        do {
          a = R(3, 12);
          t = R(4, 20);
          total = a * t;
          b = R(2, 16);
        } while (b === a || total % b !== 0);
        const ans = total / b;
        return {
          q: `${a} ${who} brauchen für einen Auftrag ${t} ${what}. Wie viele ${what} brauchen ${b} ${who} (gleiche Leistung)?`,
          fields: [{ label: what, ans }],
          hint: "Antiproportional: Mehr " + who + " → weniger " + what + ". Erst malnehmen, dann teilen.",
          steps: [
            `1 ${who.replace(/n$/, "")}: ${a} × ${t} = ${total} ${what}`,
            `${b} ${who}: ${total} ÷ ${b} = <b>${num(ans)} ${what}</b>`,
          ],
        };
      },
      function () {
        const parts = pick([[2, 3], [3, 5], [1, 4], [2, 5], [3, 4], [2, 3, 5], [1, 2, 3], [3, 4, 5]]);
        const sum = parts.reduce((s, x) => s + x, 0);
        const one = R(4, 40) * 250;
        const total = one * sum;
        const names = ["A", "B", "C"];
        const idx = R(0, parts.length - 1);
        return {
          q: `Der Gewinn einer OHG von ${eur(total)} wird im Verhältnis ${parts.join(" : ")} auf die Gesellschafter ${names.slice(0, parts.length).join(", ")} verteilt. Wie viel erhält Gesellschafter ${names[idx]}?`,
          fields: [{ label: "Anteil " + names[idx], ans: one * parts[idx], dp: 2, unit: "€" }],
          hint: "Zähle alle Teile zusammen und berechne, was 1 Teil wert ist.",
          steps: [
            `Teile gesamt: ${parts.join(" + ")} = ${sum}`,
            `1 Teil: ${eur(total)} ÷ ${sum} = ${eur(one)}`,
            `${names[idx]}: ${parts[idx]} × ${eur(one)} = <b>${eur(one * parts[idx])}</b>`,
          ],
        };
      },
    ],
  });

  /* =====================================================================
     2  Prozentrechnung
     ===================================================================== */
  T({
    id: "prozent",
    title: "Prozentrechnung",
    short: "Grundwert, Prozentwert, Rabatt, Skonto, USt",
    formulas: [
      ["Prozentwert", "W = G · p ÷ 100"],
      ["Grundwert", "G = W · 100 ÷ p"],
      ["Prozentsatz", "p = W · 100 ÷ G"],
      ["Vermehrter Grundwert (+p %)", "neu = G · (1 + p/100)"],
      ["Verminderter Grundwert (−p %)", "neu = G · (1 − p/100)"],
      ["Umsatzsteuer (19 %)", "Brutto = Netto · 1,19 &nbsp;|&nbsp; Netto = Brutto ÷ 1,19"],
    ],
    theory: `
      <p>Prozent heißt „von Hundert“. 1 % = 1/100 = 0,01. Es gibt drei Größen:</p>
      <ul><li><b>Grundwert G</b> – das Ganze (100 %)</li><li><b>Prozentwert W</b> – der Anteil</li><li><b>Prozentsatz p</b> – der Anteil in Prozent</li></ul>
      ${F("W = G · p ÷ 100")}
      <p>Die anderen Formeln bekommst du durch Umstellen: G = W · 100 ÷ p und p = W · 100 ÷ G.</p>
      <h3>Vermehrter und verminderter Grundwert</h3>
      <p>Wenn etwas um p % steigt, rechnest du mit dem Faktor (1 + p/100), bei einer Senkung mit (1 − p/100).</p>
      <div class="beispiel"><b>Beispiel:</b> Netto 250 € + 19 % USt → 250 € · 1,19 = <b>297,50 €</b><br>
      Rückwärts: Brutto 297,50 € ÷ 1,19 = 250 € netto. <span class="warn">Nicht</span> 19 % vom Bruttopreis abziehen!</div>
      <h3>Rabatt und Skonto</h3>
      <p>Das Kalkulationsschema im Einkauf:</p>
      <div class="schema"><div>Listeneinkaufspreis</div><div>− Rabatt (vom Listenpreis)</div><div class="sum">= Zieleinkaufspreis</div><div>− Skonto (vom Zielpreis)</div><div class="sum">= Bareinkaufspreis</div></div>
      <div class="beispiel"><b>Beispiel:</b> Listenpreis 800 €, 10 % Rabatt, 2 % Skonto<br>
      800 € − 80 € = 720 € &nbsp;→&nbsp; 720 € − 14,40 € = <b>705,60 €</b></div>`,
    gens: [
      function () {
        const students = Math.random() < 0.34;
        const G = students ? R(3, 12) * 100 : R(4, 80) * 25;
        const p = students ? pick([5, 8, 12, 15, 20, 24, 35, 40]) : pick([2, 3, 4, 5, 7.5, 8, 12, 12.5, 15, 16, 18, 20, 24, 35]);
        const W = round(G * p / 100, 2);
        const ctx = students ? [`Von ${num(G)} Schülern der Schule kommen ${pct(p)} mit dem Fahrrad. Wie viele Schüler sind das?`, "Schüler"] : pick([
          [`Ein Fahrrad kostet ${eur(G)}. Der Händler gewährt ${pct(p)} Nachlass. Wie hoch ist der Nachlass in Euro?`, "Nachlass"],
          [`Ein Betrieb hat Personalkosten von ${eur(G)}. ${pct(p)} davon sind Sozialabgaben. Wie hoch sind die Sozialabgaben?`, "Sozialabgaben"],
        ]);
        const isEur = ctx[1] !== "Schüler";
        return {
          q: ctx[0],
          fields: [{ label: ctx[1], ans: W, dp: 2, unit: isEur ? "€" : "" }],
          hint: "Gesucht ist der Prozentwert: W = G · p ÷ 100",
          steps: [`W = ${num(G)} · ${num(p)} ÷ 100 = <b>${isEur ? eur(W) : num(W)}</b>`],
        };
      },
      function () {
        const p = pick([4, 5, 8, 12.5, 15, 20, 25, 30, 40]);
        const G = R(3, 60) * 40;
        const W = round(G * p / 100, 2);
        return {
          q: `Eine Verkäuferin erhält ${pct(p)} Provision. Im Mai bekam sie ${eur(W)} Provision. Wie hoch war ihr Umsatz?`,
          fields: [{ label: "Umsatz", ans: G, dp: 2, unit: "€" }],
          hint: "Der Umsatz ist der Grundwert (100 %). G = W · 100 ÷ p",
          steps: [`G = ${eur(W)} · 100 ÷ ${num(p)} = <b>${eur(G)}</b>`],
        };
      },
      function () {
        const G = R(16, 30) * 50;
        const W = R(4, Math.floor(G / 50)) * 5 + pick([0, 2.5]);
        const p = round(W / G * 100, 2);
        return {
          q: `Eine Auszubildende spart von ihrer Ausbildungsvergütung (${eur(G)}) monatlich ${eur(W)}. Wie viel Prozent sind das? (Runde auf 2 Nachkommastellen.)`,
          fields: [{ label: "Prozentsatz", ans: p, dp: 2, unit: "%" }],
          hint: "p = W · 100 ÷ G",
          steps: [`p = ${eur(W)} · 100 ÷ ${eur(G)} = <b>${pct(p)}</b>`],
        };
      },
      function () {
        const L = R(8, 90) * 25;
        const r = pick([5, 8, 10, 12, 15, 20, 25]);
        const s = pick([2, 3]);
        const rab = round(L * r / 100, 2);
        const ziel = round(L - rab, 2);
        const sk = round(ziel * s / 100, 2);
        const bar = round(ziel - sk, 2);
        return {
          q: `Ein Großhändler bietet eine Ware zum Listeneinkaufspreis von ${eur(L)} an. Er gewährt ${pct(r)} Rabatt und bei Zahlung innerhalb von 10 Tagen ${pct(s)} Skonto. Berechne den Bareinkaufspreis.`,
          fields: [{ label: "Bareinkaufspreis", ans: bar, dp: 2, unit: "€" }],
          hint: "Erst Rabatt vom Listenpreis abziehen, dann Skonto vom Zieleinkaufspreis.",
          steps: [
            `Rabatt: ${eur(L)} · ${r} % = ${eur(rab)}`,
            `Zieleinkaufspreis: ${eur(L)} − ${eur(rab)} = ${eur(ziel)}`,
            `Skonto: ${eur(ziel)} · ${s} % = ${eur(sk)}`,
            `Bareinkaufspreis: ${eur(ziel)} − ${eur(sk)} = <b>${eur(bar)}</b>`,
          ],
        };
      },
      function () {
        const net = R(20, 400) * 5 + pick([0, 0.5, 0.9]);
        const brutto = round(net * 1.19, 2);
        const netto = round(brutto / 1.19, 2);
        const ust = round(brutto - netto, 2);
        const askUst = Math.random() < 0.5;
        return {
          q: `Eine Rechnung lautet über ${eur(brutto)} einschließlich 19 % Umsatzsteuer. Wie hoch ist ${askUst ? "die enthaltene Umsatzsteuer" : "der Nettobetrag"}?`,
          fields: [{ label: askUst ? "Umsatzsteuer" : "Nettobetrag", ans: askUst ? ust : netto, dp: 2, unit: "€" }],
          hint: "Der Bruttobetrag entspricht 119 %. Teile durch 1,19, um auf 100 % zu kommen.",
          steps: [
            `Netto = ${eur(brutto)} ÷ 1,19 = ${eur(netto)}`,
            askUst ? `USt = ${eur(brutto)} − ${eur(netto)} = <b>${eur(ust)}</b>` : `Nettobetrag: <b>${eur(netto)}</b>`,
          ],
        };
      },
      function () {
        const alt = R(20, 160) * 5;
        const p = pick([-30, -25, -20, -15, -12, -10, -8, -5, 4, 5, 6, 8, 10, 12, 15, 20, 25, 40]);
        const neu = round(alt * (1 + p / 100), 2);
        return {
          q: `Der Preis eines Artikels ändert sich von ${eur(alt)} auf ${eur(neu)}. Um wie viel Prozent hat sich der Preis verändert? (Bei einer Senkung mit Minus eingeben.)`,
          fields: [{ label: "Veränderung", ans: p, dp: 2, unit: "%" }],
          hint: "Veränderung = (neu − alt) ÷ alt · 100",
          steps: [
            `Differenz: ${eur(neu)} − ${eur(alt)} = ${eur(neu - alt)}`,
            `p = ${eur(neu - alt)} ÷ ${eur(alt)} · 100 = <b>${pct(p)}</b>`,
          ],
        };
      },
    ],
  });

  /* =====================================================================
     3  Zinsrechnung
     ===================================================================== */
  T({
    id: "zins",
    title: "Zinsrechnung",
    short: "Jahres-, Tageszinsen, Zinseszins",
    formulas: [
      ["Jahreszinsen", "Z = K · p ÷ 100"],
      ["Monatszinsen", "Z = K · p · m ÷ (100 · 12)"],
      ["Tageszinsen (kaufmännisch)", "Z = K · p · t ÷ (100 · 360)"],
      ["Zinseszins", "K<sub>n</sub> = K<sub>0</sub> · (1 + p/100)<sup>n</sup>"],
    ],
    theory: `
      <p>Zinsen sind der Preis für geliehenes Geld. Es gilt: <b>K</b> = Kapital, <b>p</b> = Zinssatz (p. a. = pro Jahr), <b>Z</b> = Zinsen.</p>
      ${F("Z = K · p · t ÷ (100 · 360)")}
      <p>In der kaufmännischen Zinsrechnung hat <b>jeder Monat 30 Tage</b> und das Jahr <b>360 Tage</b>. Für ganze Jahre lässt du den Zeitfaktor weg, für Monate teilst du durch 12.</p>
      <div class="beispiel"><b>Beispiel:</b> 4.800 € zu 2,5 % für 75 Tage<br>
      Z = 4.800 · 2,5 · 75 ÷ 36.000 = <b>25,00 €</b></div>
      <p><b>Umstellen:</b> Suchst du K, p oder t, stellst du die Formel nach der gesuchten Größe um, z. B. p = Z · 100 · 360 ÷ (K · t).</p>
      <h3>Zinseszins</h3>
      <p>Werden die Zinsen am Jahresende dem Kapital zugeschlagen, verzinsen sie sich im nächsten Jahr mit. Das Kapital wächst jedes Jahr mit dem Faktor q = 1 + p/100.</p>
      ${F("K<sub>n</sub> = K<sub>0</sub> · q<sup>n</sup>")}
      <div class="beispiel"><b>Beispiel:</b> 5.000 € zu 3 % für 4 Jahre<br>
      K<sub>4</sub> = 5.000 · 1,03<sup>4</sup> = <b>5.627,54 €</b></div>`,
    gens: [
      function () {
        const K = R(4, 120) * 250;
        const p = pick([1.5, 2, 2.25, 2.5, 3, 3.5, 4, 4.5, 5, 6]);
        const Z = round(K * p / 100, 2);
        return {
          q: `Frau Huber legt ${eur(K)} zu ${pct(p)} p. a. an. Wie viel Zinsen erhält sie nach einem Jahr?`,
          fields: [{ label: "Zinsen", ans: Z, dp: 2, unit: "€" }],
          hint: "Z = K · p ÷ 100",
          steps: [`Z = ${num(K)} · ${num(p)} ÷ 100 = <b>${eur(Z)}</b>`],
        };
      },
      function () {
        const K = R(4, 80) * 500;
        const p = pick([2, 3, 4, 4.5, 5, 6, 7.5, 8, 9]);
        const t = R(12, 330);
        const Z = round(K * p * t / 36000, 2);
        return {
          q: `Ein Unternehmen nimmt einen Kredit über ${eur(K)} zu ${pct(p)} p. a. für ${t} Tage auf. Berechne die Zinsen (kaufmännisch, 360 Tage).`,
          fields: [{ label: "Zinsen", ans: Z, dp: 2, unit: "€" }],
          hint: "Z = K · p · t ÷ (100 · 360)",
          steps: [`Z = ${num(K)} · ${num(p)} · ${t} ÷ 36.000 = <b>${eur(Z)}</b>`],
        };
      },
      function () {
        const K = R(4, 60) * 500;
        const m = R(2, 11);
        const p = pick([2, 3, 4, 5, 6, 7.5, 8]);
        const Z = round(K * p * m / 1200, 2);
        return {
          q: `Für ein Darlehen über ${eur(K)} mit einer Laufzeit von ${m} Monaten werden ${eur(Z)} Zinsen berechnet. Wie hoch ist der Zinssatz?`,
          fields: [{ label: "Zinssatz p", ans: p, dp: 2, unit: "%" }],
          hint: "Stelle Z = K · p · m ÷ 1200 nach p um.",
          steps: [
            `p = Z · 100 · 12 ÷ (K · m)`,
            `p = ${num(Z)} · 1200 ÷ (${num(K)} · ${m}) = <b>${pct(p)}</b>`,
          ],
        };
      },
      function () {
        const K = R(8, 80) * 250;
        const p = pick([2, 3, 4, 5]);
        const t = R(20, 340);
        const Zx = round(K * p * t / 36000, 2);
        return {
          q: `Ein Guthaben von ${eur(K)} bringt bei ${pct(p)} p. a. ${eur(Zx)} Zinsen. Wie viele Tage war das Geld angelegt?`,
          fields: [{ label: "Tage", ans: t, dp: 0 }],
          hint: "t = Z · 100 · 360 ÷ (K · p)",
          steps: [`t = ${num(Zx)} · 36.000 ÷ (${num(K)} · ${num(p)}) = <b>${t} Tage</b>`],
        };
      },
      function () {
        const K = R(2, 40) * 500;
        const p = pick([1.5, 2, 2.5, 3, 3.5, 4, 5]);
        const n = R(3, 10);
        const q = 1 + p / 100;
        const Kn = round(K * Math.pow(q, n), 2);
        return {
          q: `${eur(K)} werden ${n} Jahre lang zu ${pct(p)} mit Zinseszins angelegt. Auf welchen Betrag wächst das Kapital?`,
          fields: [{ label: "Endkapital", ans: Kn, dp: 2, unit: "€" }],
          hint: "K<sub>n</sub> = K<sub>0</sub> · (1 + p/100)<sup>n</sup>",
          steps: [`q = 1 + ${num(p)}/100 = ${num(q, 4)}`, `K<sub>${n}</sub> = ${num(K)} · ${num(q, 4)}<sup>${n}</sup> = <b>${eur(Kn)}</b>`],
        };
      },
    ],
  });

  /* =====================================================================
     4  Terme & lineare Gleichungen
     ===================================================================== */
  T({
    id: "gleichungen",
    title: "Terme & Gleichungen",
    short: "Umformen, Klammern, Textgleichungen",
    formulas: [
      ["Äquivalenzumformung", "Auf beiden Seiten dasselbe rechnen (+, −, ·, ÷ ≠ 0)"],
      ["Klammer auflösen", "a · (b + c) = a·b + a·c"],
      ["Minus vor Klammer", "−(b − c) = −b + c"],
    ],
    theory: `
      <p>Eine Gleichung ist wie eine Waage: Was du auf der einen Seite machst, musst du auch auf der anderen machen. Ziel ist <b>x = …</b></p>
      <ol><li>Klammern auflösen</li><li>Auf jeder Seite zusammenfassen</li><li>x-Terme auf eine Seite, Zahlen auf die andere bringen</li><li>Durch den Faktor vor x teilen</li><li>Probe machen</li></ol>
      <div class="beispiel"><b>Beispiel:</b> 3(x − 2) = x + 8<br>
      3x − 6 = x + 8 &nbsp;| − x<br>2x − 6 = 8 &nbsp;| + 6<br>2x = 14 &nbsp;| ÷ 2<br><b>x = 7</b> &nbsp; Probe: 3 · 5 = 15 und 7 + 8 = 15 ✓</div>
      <p><b>Tipp:</b> Steht ein Minus vor einer Klammer, drehen sich beim Auflösen alle Vorzeichen in der Klammer um.</p>`,
    gens: [
      function () {
        const x = RNZ(-9, 12);
        let a = RNZ(-6, 9), c = RNZ(-6, 9);
        while (c === a) c = RNZ(-6, 9);
        const b = R(-15, 15);
        const d = a * x + b - c * x;
        return {
          q: `Löse die Gleichung: <span class="term">${poly([[a, "x"], [b, ""]])} = ${poly([[c, "x"], [d, ""]])}</span>`,
          fields: [{ label: "x", ans: x }],
          hint: "Bringe alle x auf die linke Seite und alle Zahlen auf die rechte.",
          steps: [
            `${poly([[a, "x"], [b, ""]])} = ${poly([[c, "x"], [d, ""]])} &nbsp;| ${c < 0 ? "+ " + num(-c) : M + " " + num(c)}x`,
            ...(b === 0 ? [] : [`${poly([[a - c, "x"], [b, ""]])} = ${num(d)} &nbsp;| ${b < 0 ? "+ " + num(-b) : M + " " + num(b)}`]),
            `${poly([[a - c, "x"]])} = ${num(d - b)} &nbsp;| ÷ ${par(a - c)}`,
            `<b>x = ${num(x)}</b>`,
          ],
        };
      },
      function () {
        const x = RNZ(-8, 10);
        const a = RNZ(-5, 6);
        const b = RNZ(-7, 7);
        let c = RNZ(-5, 6);
        while (c === a) c = RNZ(-5, 6);
        const d = a * (x + b) - c * x;
        return {
          q: `Löse die Gleichung: <span class="term">${num(a)} · (x ${b < 0 ? M + " " + num(-b) : "+ " + num(b)}) = ${poly([[c, "x"], [d, ""]])}</span>`,
          fields: [{ label: "x", ans: x }],
          hint: "Löse zuerst die Klammer auf: jeden Summanden mit " + num(a) + " malnehmen.",
          steps: [
            `Klammer auflösen: ${poly([[a, "x"], [a * b, ""]])} = ${poly([[c, "x"], [d, ""]])}`,
            `${poly([[a - c, "x"]])} = ${num(d - a * b)}`,
            `<b>x = ${num(x)}</b>`,
          ],
        };
      },
      function () {
        const x = R(2, 20);
        const k = pick([2, 3, 4]);
        const diff = R(2, 12);
        const age = [x, k * x + diff];
        const sum = age[0] + age[1];
        return {
          q: `Ein Vater ist ${diff} Jahre älter als das ${k}-Fache des Alters seiner Tochter. Zusammen sind beide ${sum} Jahre alt. Wie alt ist die Tochter?`,
          fields: [{ label: "Alter Tochter", ans: x, unit: "Jahre" }],
          hint: `Tochter = x, Vater = ${k}x + ${diff}. Stelle die Summe als Gleichung auf.`,
          steps: [
            `x + (${k}x + ${diff}) = ${sum}`,
            `${k + 1}x + ${diff} = ${sum} &nbsp;| ${M} ${diff}`,
            `${k + 1}x = ${sum - diff} &nbsp;| ÷ ${k + 1}`,
            `<b>x = ${x}</b> (Vater: ${age[1]} Jahre)`,
          ],
        };
      },
      function () {
        const a = pick([2, 3, 4, 5]);
        const x = a * RNZ(-8, 12);
        const b = R(-9, 12);
        const c = x / a + b;
        return {
          q: `Löse die Gleichung: <span class="term">x/${a} ${b < 0 ? M + " " + num(-b) : "+ " + num(b)} = ${num(c)}</span>`,
          fields: [{ label: "x", ans: x }],
          hint: "Erst die Zahl auf die andere Seite bringen, dann mit dem Nenner malnehmen.",
          steps: [`x/${a} = ${num(c - b)} &nbsp;| · ${a}`, `<b>x = ${num(x)}</b>`],
        };
      },
    ],
  });

  /* =====================================================================
     5  Lineare Funktionen
     ===================================================================== */
  T({
    id: "linear",
    title: "Lineare Funktionen",
    short: "Steigung, y-Achsenabschnitt, Schnittpunkte",
    formulas: [
      ["Funktionsgleichung", "y = m · x + t"],
      ["Steigung aus zwei Punkten", "m = (y<sub>2</sub> − y<sub>1</sub>) ÷ (x<sub>2</sub> − x<sub>1</sub>)"],
      ["y-Achsenabschnitt", "t = y<sub>1</sub> − m · x<sub>1</sub>"],
      ["Nullstelle", "y = 0 setzen → x<sub>0</sub> = −t ÷ m"],
      ["Schnittpunkt zweier Geraden", "Funktionsterme gleichsetzen"],
    ],
    theory: `
      <p>Der Graph einer linearen Funktion ist eine <b>Gerade</b>.</p>
      ${F("y = m · x + t")}
      <ul><li><b>m</b> = Steigung: Gehe 1 nach rechts und m nach oben (m &gt; 0 steigt, m &lt; 0 fällt).</li>
      <li><b>t</b> = y-Achsenabschnitt: Hier schneidet die Gerade die y-Achse, im Punkt (0 | t).</li></ul>
      ${plot({ fns: [{ f: (x) => 0.5 * x + 1, label: "y = 0,5x + 1", lx: 2.2 }, { f: (x) => -2 * x + 3, label: "y = −2x + 3", lx: -1.8 }], xr: [-5, 5], yr: [-4, 6], w: 300, h: 300 })}
      <h3>Gerade durch zwei Punkte</h3>
      <div class="beispiel"><b>Beispiel:</b> P(1 | 3) und Q(4 | 9)<br>
      m = (9 − 3) ÷ (4 − 1) = 6 ÷ 3 = 2<br>t = 3 − 2 · 1 = 1 &nbsp;→&nbsp; <b>y = 2x + 1</b></div>
      <h3>Nullstelle und Schnittpunkt</h3>
      <p>Für die Nullstelle setzt du y = 0. Für den Schnittpunkt zweier Geraden setzt du die rechten Seiten gleich, löst nach x auf und setzt x in eine Gleichung ein, um y zu bekommen.</p>
      <div class="beispiel"><b>Beispiel:</b> y = 2x + 1 und y = −x + 7<br>2x + 1 = −x + 7 → 3x = 6 → x = 2 → y = 5 &nbsp;→&nbsp; <b>S(2 | 5)</b></div>`,
    gens: [
      function () {
        const m = pick([-3, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 3, 4]);
        const x1 = R(-5, 3);
        const dx = pick([2, 4, 6]);
        const x2 = x1 + dx;
        const y1 = R(-6, 8);
        const y2 = y1 + m * dx;
        return {
          q: `Eine Gerade verläuft durch die Punkte P(${num(x1)} | ${num(y1)}) und Q(${num(x2)} | ${num(y2)}). Bestimme die Steigung m.`,
          fields: [{ label: "m", ans: m, dp: 2 }],
          hint: "m = (y₂ − y₁) ÷ (x₂ − x₁)",
          steps: [`m = (${num(y2)} − ${par(y1)}) ÷ (${num(x2)} − ${par(x1)}) = ${num(y2 - y1)} ÷ ${num(dx)} = <b>${num(m)}</b>`],
        };
      },
      function () {
        const m = RNZ(-3, 3) * pick([1, 1, 0.5]);
        const t = R(-6, 6);
        const x1 = R(-4, 4);
        let x2 = R(-4, 6);
        while (x2 === x1) x2 = R(-4, 6);
        const y1 = m * x1 + t, y2 = m * x2 + t;
        return {
          q: `Bestimme die Gleichung der Geraden durch A(${num(x1)} | ${num(y1)}) und B(${num(x2)} | ${num(y2)}) in der Form y = mx + t.`,
          fields: [{ label: "m", ans: m, dp: 2 }, { label: "t", ans: t, dp: 2 }],
          hint: "Erst m mit dem Steigungsdreieck, dann einen Punkt einsetzen und nach t auflösen.",
          steps: [
            `m = (${num(y2)} − ${par(y1)}) ÷ (${num(x2)} − ${par(x1)}) = ${num(y2 - y1)} ÷ ${num(x2 - x1)} = ${num(m)}`,
            `A einsetzen: ${num(y1)} = ${num(m)} · ${par(x1)} + t → t = ${num(t)}`,
            `<b>${lin(m, t)}</b>`,
          ],
        };
      },
      function () {
        const m = RNZ(-3, 3);
        const t = R(-4, 4);
        const f = (x) => m * x + t;
        return {
          q: `Lies aus dem Graphen die Steigung m und den y-Achsenabschnitt t ab.`,
          fig: plot({ fns: [{ f }], xr: [-6, 6], yr: [-6, 6], w: 300, h: 300 }),
          fields: [{ label: "m", ans: m }, { label: "t", ans: t }],
          hint: "t: Wo schneidet die Gerade die y-Achse? m: Gehe von einem Gitterpunkt 1 nach rechts – wie viel geht es hoch oder runter?",
          steps: [`Schnitt mit der y-Achse bei (0 | ${num(t)}) → t = ${num(t)}`, `1 nach rechts, ${num(Math.abs(m))} nach ${m > 0 ? "oben" : "unten"} → m = ${num(m)}`, `<b>${lin(m, t)}</b>`],
        };
      },
      function () {
        const m = pick([-4, -2.5, -2, -1.5, -0.5, 0.5, 1.5, 2, 2.5, 3, 4, 5]);
        const x0 = round(R(-16, 16) / 2, 1);
        const t = round(-m * x0, 2);
        if (t === 0) return topics[4].gens[3]();
        return {
          q: `Berechne die Nullstelle der Funktion <span class="term">${lin(m, t)}</span>.`,
          fields: [{ label: "x₀", ans: x0, dp: 2 }],
          hint: "Setze y = 0 und löse nach x auf.",
          steps: [`0 = ${poly([[m, "x"], [t, ""]])} &nbsp;| ${t < 0 ? "+ " + num(-t) : M + " " + num(t)}`, `${poly([[m, "x"]])} = ${num(-t)} &nbsp;| ÷ ${par(m)}`, `<b>x₀ = ${num(x0)}</b>`],
        };
      },
      function () {
        const x = R(-5, 6), y = R(-6, 8);
        const m1 = RNZ(-4, 4);
        let m2 = RNZ(-4, 4);
        while (m2 === m1) m2 = RNZ(-4, 4);
        const t1 = y - m1 * x, t2 = y - m2 * x;
        return {
          q: `Berechne den Schnittpunkt S der Geraden <span class="term">g: ${lin(m1, t1)}</span> und <span class="term">h: ${lin(m2, t2)}</span>.`,
          fields: [{ label: "x", ans: x }, { label: "y", ans: y }],
          hint: "Setze die beiden Funktionsterme gleich.",
          steps: [
            `${poly([[m1, "x"], [t1, ""]])} = ${poly([[m2, "x"], [t2, ""]])}`,
            `${poly([[m1 - m2, "x"]])} = ${num(t2 - t1)} → x = ${num(x)}`,
            `y = ${num(m1)} · ${par(x)} ${t1 < 0 ? M + " " + num(-t1) : "+ " + num(t1)} = ${num(y)}`,
            `<b>S(${num(x)} | ${num(y)})</b>`,
          ],
        };
      },
      function () {
        const m = RNZ(-3, 4), t = R(-5, 5);
        const px = R(-4, 5);
        const on = Math.random() < 0.5;
        const py = m * px + t + (on ? 0 : pick([-2, -1, 1, 2]));
        return {
          q: `Liegt der Punkt P(${num(px)} | ${num(py)}) auf der Geraden <span class="term">${lin(m, t)}</span>?`,
          mc: { options: ["Ja, P liegt auf der Geraden.", "Nein, P liegt nicht auf der Geraden."], correct: on ? 0 : 1 },
          hint: "Setze x = " + num(px) + " ein und vergleiche das Ergebnis mit der y-Koordinate von P.",
          steps: [`y = ${num(m)} · ${par(px)} ${t < 0 ? M + " " + num(-t) : "+ " + num(t)} = ${num(m * px + t)}`, on ? `${num(m * px + t)} = ${num(py)} → <b>P liegt auf der Geraden.</b>` : `${num(m * px + t)} ≠ ${num(py)} → <b>P liegt nicht auf der Geraden.</b>`],
        };
      },
    ],
  });

  /* =====================================================================
     6  Lineare Gleichungssysteme
     ===================================================================== */
  const eq2 = (a, b, c) => `${poly([[a, "x"], [b, "y"]])} = ${num(c)}`;
  T({
    id: "lgs",
    title: "Lineare Gleichungssysteme",
    short: "Einsetzen, Gleichsetzen, Addieren",
    formulas: [
      ["Einsetzungsverfahren", "Eine Gleichung nach x oder y auflösen, in die andere einsetzen"],
      ["Gleichsetzungsverfahren", "Beide Gleichungen nach derselben Variablen auflösen, gleichsetzen"],
      ["Additionsverfahren", "Gleichungen so vervielfachen, dass eine Variable beim Addieren wegfällt"],
    ],
    theory: `
      <p>Zwei Gleichungen mit zwei Unbekannten x und y. Die Lösung ist das Zahlenpaar, das <b>beide</b> Gleichungen erfüllt – grafisch der Schnittpunkt zweier Geraden.</p>
      <h3>Additionsverfahren</h3>
      <div class="beispiel">
        I: &nbsp;2x + 3y = 12<br>II: &nbsp;x − y = 1 &nbsp;| · 3<br>
        II': 3x − 3y = 3<br>
        I + II': 5x = 15 → <b>x = 3</b><br>
        in II: 3 − y = 1 → <b>y = 2</b> &nbsp;&nbsp; L = {(3 | 2)}</div>
      <h3>Einsetzungsverfahren</h3>
      <p>Praktisch, wenn eine Gleichung schon nach x oder y aufgelöst ist, z. B. y = 2x − 1. Dann setzt du „2x − 1“ für y in die andere Gleichung ein.</p>
      <h3>Textaufgaben</h3>
      <p>Lege zuerst fest, wofür x und y stehen (z. B. x = Anzahl Erwachsene, y = Anzahl Kinder). Dann suchst du zwei Aussagen im Text: meist eine über die <b>Anzahl</b> und eine über den <b>Betrag</b>.</p>
      <p>Mögliche Lösungsmengen: genau eine Lösung (Geraden schneiden sich), keine Lösung (parallel), unendlich viele (identisch).</p>`,
    gens: [
      function () {
        const x = R(-5, 7), y = R(-5, 7);
        let a1, b1, a2, b2;
        do {
          a1 = RNZ(-5, 6); b1 = RNZ(-5, 6); a2 = RNZ(-5, 6); b2 = RNZ(-5, 6);
        } while (a1 * b2 - a2 * b1 === 0);
        const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
        const k = a1 * b2 - a2 * b1;
        return {
          q: `Löse das Gleichungssystem:<div class="lgs">I: &nbsp;${eq2(a1, b1, c1)}<br>II: ${eq2(a2, b2, c2)}</div>`,
          fields: [{ label: "x", ans: x }, { label: "y", ans: y }],
          hint: "Additionsverfahren: Multipliziere die Gleichungen so, dass vor y (oder x) dieselbe Zahl mit unterschiedlichem Vorzeichen steht.",
          steps: [
            `I · ${par(b2)}: ${eq2(a1 * b2, b1 * b2, c1 * b2)}`,
            `II · ${par(b1)}: ${eq2(a2 * b1, b1 * b2, c2 * b1)}`,
            `Subtrahieren: ${poly([[k, "x"]])} = ${num(c1 * b2 - c2 * b1)} → <b>x = ${num(x)}</b>`,
            `x in I einsetzen: ${num(a1)} · ${par(x)} ${b1 < 0 ? M : "+"} ${num(Math.abs(b1))}y = ${num(c1)} → <b>y = ${num(y)}</b>`,
          ],
        };
      },
      function () {
        const x = R(-4, 8);
        const m = RNZ(-3, 3), t = R(-5, 5);
        const y = m * x + t;
        const a = RNZ(-4, 5), b = RNZ(-4, 5);
        if (a + b * m === 0) return topics[5].gens[1]();
        const c = a * x + b * y;
        return {
          q: `Löse mit dem Einsetzungsverfahren:<div class="lgs">I: &nbsp;${lin(m, t)}<br>II: ${eq2(a, b, c)}</div>`,
          fields: [{ label: "x", ans: x }, { label: "y", ans: y }],
          hint: "Setze den Term aus I für y in Gleichung II ein.",
          steps: [
            `${poly([[a, "x"]])} ${b < 0 ? M : "+"} ${num(Math.abs(b))} · (${poly([[m, "x"], [t, ""]])}) = ${num(c)}`,
            `${poly([[a + b * m, "x"], [b * t, ""]])} = ${num(c)}`,
            `${poly([[a + b * m, "x"]])} = ${num(c - b * t)} → <b>x = ${num(x)}</b>`,
            `y = ${num(m)} · ${par(x)} ${t < 0 ? M + " " + num(-t) : "+ " + num(t)} = <b>${num(y)}</b>`,
          ],
        };
      },
      function () {
        const [A, B, pa, pb, ort] = pick([
          ["Erwachsenenkarten", "Kinderkarten", pick([9, 10, 11, 12, 14]), pick([4, 5, 6, 7]), "Das Kino"],
          ["Kugelschreiber", "Bleistifte", pick([2.5, 3, 3.5, 4]), pick([0.5, 1, 1.5]), "Der Schreibwarenladen"],
          ["Tagestickets", "Kurzstrecken", pick([7.8, 8.5, 9.2]), pick([1.9, 2.1, 2.3]), "Der Automat"],
        ]);
        const x = R(8, 60), y = R(8, 60);
        const n = x + y, E = round(pa * x + pb * y, 2);
        return {
          q: `${ort} verkauft ${A} zu ${eur(pa)} und ${B} zu ${eur(pb)}. An einem Tag werden ${n} Stück verkauft und dabei ${eur(E)} eingenommen. Wie viele ${A} und wie viele ${B} wurden verkauft?`,
          fields: [{ label: A, ans: x }, { label: B, ans: y }],
          hint: `x = ${A}, y = ${B}. Gleichung I: Anzahl, Gleichung II: Einnahmen.`,
          steps: [
            `I: x + y = ${n}`,
            `II: ${num(pa)}x + ${num(pb)}y = ${num(E)}`,
            `Aus I: y = ${n} − x, in II: ${num(pa)}x + ${num(pb)}(${n} − x) = ${num(E)}`,
            `${num(pa - pb)}x = ${num(E - pb * n)} → <b>x = ${x}</b>, <b>y = ${y}</b>`,
          ],
        };
      },
    ],
  });

  /* =====================================================================
     7  Kosten, Erlös, Gewinn
     ===================================================================== */
  T({
    id: "kosten",
    title: "Kosten, Erlös & Gewinn",
    short: "Break-even-Point, Deckungsbeitrag, Stückkosten",
    formulas: [
      ["Gesamtkosten", "K(x) = k<sub>v</sub> · x + K<sub>f</sub>"],
      ["Erlös (Umsatz)", "E(x) = p · x"],
      ["Gewinn", "G(x) = E(x) − K(x)"],
      ["Deckungsbeitrag je Stück", "db = p − k<sub>v</sub>"],
      ["Gewinnschwelle (Break-even)", "x = K<sub>f</sub> ÷ (p − k<sub>v</sub>)"],
      ["Stückkosten", "k(x) = K(x) ÷ x"],
    ],
    theory: `
      <p>Ein Betrieb stellt x Stück eines Produkts her. Die Kosten bestehen aus zwei Teilen:</p>
      <ul><li><b>Fixkosten K<sub>f</sub></b> fallen immer an, egal wie viel produziert wird (Miete, Gehälter).</li>
      <li><b>Variable Kosten k<sub>v</sub></b> pro Stück (Material, Energie) – sie steigen mit der Menge.</li></ul>
      ${F("K(x) = k<sub>v</sub> · x + K<sub>f</sub> &nbsp;&nbsp;&nbsp; E(x) = p · x &nbsp;&nbsp;&nbsp; G(x) = E(x) − K(x)")}
      ${plot({ fns: [{ f: (x) => 0.5 * x + 4, label: "K(x)", lx: 9.5 }, { f: (x) => 1 * x, label: "E(x)", lx: 10.5 }], points: [{ x: 8, y: 8, label: "BEP" }], xr: [0, 12], yr: [0, 12], w: 300, h: 300 })}
      <p>Am <b>Break-even-Point (Gewinnschwelle)</b> schneiden sich Kosten- und Erlösgerade: E(x) = K(x). Darunter macht der Betrieb Verlust, darüber Gewinn.</p>
      <div class="beispiel"><b>Beispiel:</b> K<sub>f</sub> = 6.000 €, k<sub>v</sub> = 15 €, p = 25 €<br>
      25x = 15x + 6.000 → 10x = 6.000 → <b>x = 600 Stück</b><br>
      Der Deckungsbeitrag von 10 € je Stück deckt die Fixkosten nach 600 Stück.</div>
      <p><b>Stückkosten</b> k(x) = K(x) ÷ x sinken mit steigender Menge, weil sich die Fixkosten auf mehr Stück verteilen.</p>`,
    gens: [
      function () {
        const kv = R(4, 60);
        const db = R(2, 30);
        const p = kv + db;
        const x = R(4, 60) * 25;
        const Kf = db * x;
        return {
          q: `Ein Betrieb hat Fixkosten von ${eur(Kf)} und variable Kosten von ${eur(kv)} je Stück. Das Produkt wird für ${eur(p)} verkauft. Berechne die Gewinnschwelle (Break-even-Point).`,
          fields: [{ label: "Menge", ans: x, unit: "Stück" }],
          hint: "Setze E(x) = K(x) oder teile die Fixkosten durch den Deckungsbeitrag je Stück.",
          steps: [
            `E(x) = K(x): ${num(p)}x = ${num(kv)}x + ${num(Kf)}`,
            `${num(db)}x = ${num(Kf)}`,
            `<b>x = ${num(x)} Stück</b>`,
          ],
        };
      },
      function () {
        const kv = R(5, 40), p = kv + R(3, 25);
        const Kf = R(10, 80) * 100;
        const x = R(4, 60) * 20;
        const G = (p - kv) * x - Kf;
        return {
          q: `K(x) = ${num(kv)}x + ${num(Kf)} und E(x) = ${num(p)}x (in €). Berechne den Gewinn bei einer Absatzmenge von ${num(x)} Stück. (Verlust mit Minus.)`,
          fields: [{ label: "Gewinn", ans: G, dp: 2, unit: "€" }],
          hint: "G(x) = E(x) − K(x)",
          steps: [
            `E(${num(x)}) = ${num(p)} · ${num(x)} = ${eur(p * x)}`,
            `K(${num(x)}) = ${num(kv)} · ${num(x)} + ${num(Kf)} = ${eur(kv * x + Kf)}`,
            `G = ${eur(p * x)} − ${eur(kv * x + Kf)} = <b>${eur(G)}</b>${G < 0 ? " (Verlust)" : ""}`,
          ],
        };
      },
      function () {
        const kv = R(3, 30), Kf = R(4, 60) * 500;
        const x = pick([100, 200, 250, 400, 500, 800, 1000, 1250]);
        const k = round((kv * x + Kf) / x, 2);
        return {
          q: `Die Gesamtkosten eines Betriebs werden durch K(x) = ${num(kv)}x + ${num(Kf)} beschrieben. Berechne die Stückkosten bei ${num(x)} Stück.`,
          fields: [{ label: "Stückkosten", ans: k, dp: 2, unit: "€" }],
          hint: "k(x) = K(x) ÷ x",
          steps: [`K(${num(x)}) = ${num(kv)} · ${num(x)} + ${num(Kf)} = ${eur(kv * x + Kf)}`, `k = ${eur(kv * x + Kf)} ÷ ${num(x)} = <b>${eur(k)}</b>`],
        };
      },
      function () {
        const kv = R(5, 40), db = R(4, 25), p = kv + db;
        const Kf = R(10, 60) * 250;
        let Gz, x;
        do {
          Gz = R(2, 40) * 250;
          x = (Gz + Kf) / db;
        } while (!Number.isInteger(x));
        return {
          q: `Fixkosten ${eur(Kf)}, variable Stückkosten ${eur(kv)}, Verkaufspreis ${eur(p)}. Wie viele Stück muss der Betrieb verkaufen, um einen Gewinn von ${eur(Gz)} zu erzielen?`,
          fields: [{ label: "Menge", ans: x, unit: "Stück" }],
          hint: "G(x) = (p − k_v) · x − K_f. Setze G(x) gleich dem gewünschten Gewinn.",
          steps: [`${num(Gz)} = ${num(db)}x − ${num(Kf)}`, `${num(db)}x = ${num(Gz + Kf)}`, `<b>x = ${num(x)} Stück</b>`],
        };
      },
      function () {
        const kv = R(6, 40), db = R(3, 30);
        const p = kv + db;
        const x1 = R(2, 10) * 100, x2 = x1 + R(1, 8) * 100;
        const Kf = R(5, 50) * 200;
        const K1 = kv * x1 + Kf, K2 = kv * x2 + Kf;
        return {
          q: `Bei ${num(x1)} Stück betragen die Gesamtkosten ${eur(K1)}, bei ${num(x2)} Stück ${eur(K2)}. Die Kosten verlaufen linear. Bestimme die variablen Stückkosten k<sub>v</sub> und die Fixkosten K<sub>f</sub>.`,
          fields: [{ label: "k_v", ans: kv, dp: 2, unit: "€" }, { label: "K_f", ans: Kf, dp: 2, unit: "€" }],
          hint: "k_v ist die Steigung: Kostenzuwachs ÷ Mengenzuwachs.",
          steps: [
            `k<sub>v</sub> = (${num(K2)} − ${num(K1)}) ÷ (${num(x2)} − ${num(x1)}) = ${num(K2 - K1)} ÷ ${num(x2 - x1)} = <b>${eur(kv)}</b>`,
            `K<sub>f</sub> = ${num(K1)} − ${num(kv)} · ${num(x1)} = <b>${eur(Kf)}</b>`,
          ],
        };
      },
    ],
  });

  /* =====================================================================
     8  Quadratische Funktionen & Gleichungen
     ===================================================================== */
  T({
    id: "quadratisch",
    title: "Quadratische Funktionen",
    short: "Parabeln, Scheitelpunkt, Mitternachtsformel",
    formulas: [
      ["Allgemeine Form", "y = ax² + bx + c"],
      ["Scheitelform", "y = a(x − d)² + e &nbsp;→&nbsp; S(d | e)"],
      ["Scheitel aus der allgemeinen Form", "d = −b ÷ (2a), &nbsp; e = y(d)"],
      ["Lösungsformel (Mitternachtsformel)", "x<sub>1,2</sub> = (−b ± √(b² − 4ac)) ÷ (2a)"],
      ["Diskriminante D = b² − 4ac", "D &gt; 0: zwei Lösungen, D = 0: eine, D &lt; 0: keine"],
    ],
    theory: `
      <p>Der Graph einer quadratischen Funktion heißt <b>Parabel</b>. Der tiefste bzw. höchste Punkt ist der <b>Scheitelpunkt S</b>.</p>
      ${plot({ fns: [{ f: (x) => x * x, label: "y = x²", lx: 1.9 }, { f: (x) => -0.5 * (x - 2) ** 2 + 4, label: "y = −0,5(x − 2)² + 4", lx: -1.5 }], points: [{ x: 2, y: 4, label: "S(2|4)" }], xr: [-5, 5], yr: [-3, 7], w: 300, h: 300 })}
      <ul><li><b>a &gt; 0</b>: nach oben geöffnet, <b>a &lt; 0</b>: nach unten geöffnet</li>
      <li>|a| &gt; 1: schmaler als die Normalparabel, |a| &lt; 1: breiter</li></ul>
      ${F("Scheitelform: y = a(x − d)² + e &nbsp;→&nbsp; S(d | e)")}
      <p>Achtung beim Vorzeichen: y = (x <b>+ 3</b>)² − 1 hat den Scheitel S(<b>−3</b> | −1).</p>
      <h3>Nullstellen mit der Mitternachtsformel</h3>
      ${F("x<sub>1,2</sub> = (−b ± √(b² − 4ac)) ÷ (2a)")}
      <div class="beispiel"><b>Beispiel:</b> 2x² − 4x − 6 = 0 → a = 2, b = −4, c = −6<br>
      D = 16 + 48 = 64 → √64 = 8<br>x<sub>1</sub> = (4 + 8) ÷ 4 = <b>3</b>, &nbsp;x<sub>2</sub> = (4 − 8) ÷ 4 = <b>−1</b></div>
      <p>Die Gleichung muss vorher in der Form ax² + bx + c = 0 stehen (rechts eine Null).</p>`,
    gens: [
      function () {
        let r1 = R(-7, 7), r2 = R(-7, 7);
        const a = pick([1, 1, -1, 2, -2, 0.5]);
        const b = -a * (r1 + r2), c = a * r1 * r2;
        const D = b * b - 4 * a * c;
        if (r1 === r2 || !Number.isInteger(b) || !Number.isInteger(c)) return topics[7].gens[0]();
        return {
          q: `Löse die quadratische Gleichung: <span class="term">${poly([[a, "x²"], [b, "x"], [c, ""]])} = 0</span><br><small>Reihenfolge der Lösungen egal.</small>`,
          fields: [{ label: "x₁", ans: r1 }, { label: "x₂", ans: r2 }],
          unordered: true,
          hint: "a = " + num(a) + ", b = " + num(b) + ", c = " + num(c) + ". Setze in die Mitternachtsformel ein.",
          steps: [
            `D = b² − 4ac = ${par(b)}² − 4 · ${par(a)} · ${par(c)} = ${num(D)}`,
            `√D = ${num(Math.sqrt(D))}`,
            `x<sub>1,2</sub> = (${num(-b)} ± ${num(Math.sqrt(D))}) ÷ ${par(2 * a)}`,
            `<b>x₁ = ${num((-b + Math.sqrt(D)) / (2 * a))}, x₂ = ${num((-b - Math.sqrt(D)) / (2 * a))}</b>`,
          ],
        };
      },
      function () {
        const a = pick([1, -1, 2, -2, 0.5, -0.5, 3]);
        const d = R(-6, 6), e = R(-8, 8);
        return {
          q: `Gib den Scheitelpunkt der Parabel <span class="term">y = ${a === 1 ? "" : a === -1 ? M : num(a)}(x ${d > 0 ? M + " " + d : "+ " + num(-d)})² ${e < 0 ? M + " " + num(-e) : "+ " + num(e)}</span> an.`,
          fields: [{ label: "x-Koordinate", ans: d }, { label: "y-Koordinate", ans: e }],
          hint: "Scheitelform y = a(x − d)² + e → S(d | e). Achte auf das Vorzeichen in der Klammer!",
          steps: [`d = ${num(d)}, e = ${num(e)} → <b>S(${num(d)} | ${num(e)})</b>`],
        };
      },
      function () {
        const d = R(-5, 5);
        const b = -2 * d;
        const c = R(-8, 10);
        const e = c - d * d;
        return {
          q: `Bestimme den Scheitelpunkt der Parabel <span class="term">y = ${poly([[1, "x²"], [b, "x"], [c, ""]])}</span>.`,
          fields: [{ label: "x-Koordinate", ans: d }, { label: "y-Koordinate", ans: e }],
          hint: "x-Koordinate: d = −b ÷ (2a). Setze d dann in die Funktion ein.",
          steps: [
            `d = −(${num(b)}) ÷ (2 · 1) = ${num(d)}`,
            `e = ${par(d)}² ${b < 0 ? M : "+"} ${num(Math.abs(b))} · ${par(d)} ${c < 0 ? M : "+"} ${num(Math.abs(c))} = ${num(e)}`,
            `<b>S(${num(d)} | ${num(e)})</b>`,
          ],
        };
      },
      function () {
        const a = pick([1, -1]);
        const d = R(-3, 3), e = R(-3, 3);
        const f = (x) => a * (x - d) ** 2 + e;
        return {
          q: `Lies den Scheitelpunkt der Normalparabel ab.`,
          fig: plot({ fns: [{ f }], xr: [-6, 6], yr: [-6, 6], w: 300, h: 300 }),
          fields: [{ label: "x-Koordinate", ans: d }, { label: "y-Koordinate", ans: e }],
          hint: "Suche den tiefsten (oder höchsten) Punkt der Parabel.",
          steps: [`Der ${a > 0 ? "tiefste" : "höchste"} Punkt liegt bei <b>S(${num(d)} | ${num(e)})</b>.`, `Funktionsgleichung: y = ${a < 0 ? M : ""}(x ${d > 0 ? M + " " + d : "+ " + num(-d)})² ${e < 0 ? M + " " + num(-e) : "+ " + num(e)}`],
        };
      },
      function () {
        const kind = R(0, 2);
        let a = pick([1, 2, 3]);
        let b, c;
        if (kind === 1) {
          const r = R(-4, 4);
          b = -2 * a * r; c = a * r * r;
        } else {
          b = R(-8, 8);
          const D0 = b * b;
          c = kind === 0 ? Math.floor((D0 - pick([1, 4, 9, 16, 25])) / (4 * a)) : Math.floor(D0 / (4 * a)) + (a > 0 ? R(1, 5) : -R(1, 5));
        }
        if (Math.random() < 0.4) [a, b, c] = [-a, -b, -c];
        const D = b * b - 4 * a * c;
        const n = D > 0 ? 2 : D === 0 ? 1 : 0;
        return {
          q: `Wie viele Lösungen hat die Gleichung <span class="term">${poly([[a, "x²"], [b, "x"], [c, ""]])} = 0</span>?`,
          mc: { options: ["keine Lösung", "genau eine Lösung", "zwei Lösungen"], correct: n },
          hint: "Berechne die Diskriminante D = b² − 4ac.",
          steps: [`D = ${par(b)}² − 4 · ${par(a)} · ${par(c)} = ${num(D)}`, `D ${D > 0 ? "&gt;" : D === 0 ? "=" : "&lt;"} 0 → <b>${["keine Lösung", "genau eine Lösung", "zwei Lösungen"][n]}</b>`],
        };
      },
    ],
  });

  /* =====================================================================
     9  Exponentielles Wachstum
     ===================================================================== */
  T({
    id: "exponentiell",
    title: "Wachstum & Abnahme",
    short: "Wachstumsfaktor, Wertverlust, Bevölkerung",
    formulas: [
      ["Exponentielles Wachstum", "N(t) = N<sub>0</sub> · q<sup>t</sup>"],
      ["Wachstumsfaktor bei Zunahme um p %", "q = 1 + p/100"],
      ["Wachstumsfaktor bei Abnahme um p %", "q = 1 − p/100"],
      ["Lineares Wachstum (zum Vergleich)", "N(t) = N<sub>0</sub> + d · t"],
    ],
    theory: `
      <p>Beim <b>exponentiellen Wachstum</b> nimmt eine Größe in jedem Zeitschritt um den gleichen <b>Prozentsatz</b> zu oder ab. Beim linearen Wachstum kommt dagegen immer der gleiche <b>Betrag</b> dazu.</p>
      ${F("N(t) = N<sub>0</sub> · q<sup>t</sup>")}
      <ul><li>N<sub>0</sub> = Anfangswert, t = Anzahl der Zeitschritte (z. B. Jahre)</li>
      <li>Zunahme um 4 % → q = 1,04 &nbsp;|&nbsp; Abnahme um 15 % → q = 0,85</li></ul>
      ${plot({ fns: [{ f: (x) => 1 * Math.pow(1.4, x), label: "q = 1,4", lx: 4.2 }, { f: (x) => 8 * Math.pow(0.7, x), label: "q = 0,7", lx: 5.5 }], xr: [0, 8], yr: [0, 10], w: 300, h: 260 })}
      <div class="beispiel"><b>Beispiel Wertverlust:</b> Ein Firmenwagen kostet 32.000 € und verliert jährlich 20 % an Wert.<br>
      Wert nach 3 Jahren: 32.000 · 0,8³ = <b>16.384 €</b></div>
      <h3>Wann wird ein Wert erreicht?</h3>
      <p>Probiere systematisch Jahr für Jahr aus (Wertetabelle mit dem Taschenrechner) oder nutze den Logarithmus: t = log(N ÷ N<sub>0</sub>) ÷ log(q).</p>`,
    gens: [
      function () {
        const N0 = R(20, 300) * 100;
        const p = pick([1.5, 2, 2.5, 3, 4, 5, 6, 8]);
        const t = R(3, 12);
        const q = 1 + p / 100;
        const N = Math.round(N0 * Math.pow(q, t));
        return {
          q: `Eine Stadt hat ${num(N0)} Einwohner. Die Einwohnerzahl wächst jährlich um ${pct(p)}. Wie viele Einwohner hat die Stadt nach ${t} Jahren? (Runde auf ganze Einwohner.)`,
          fields: [{ label: "Einwohner", ans: N, dp: 0 }],
          hint: "q = 1 + p/100, dann N = N₀ · qᵗ",
          steps: [`q = ${num(q, 4)}`, `N(${t}) = ${num(N0)} · ${num(q, 4)}<sup>${t}</sup> ≈ <b>${num(N, 0)}</b>`],
        };
      },
      function () {
        const W0 = R(8, 80) * 1000;
        const p = pick([10, 12, 15, 20, 25, 30]);
        const t = R(2, 7);
        const q = 1 - p / 100;
        const W = round(W0 * Math.pow(q, t), 2);
        return {
          q: `Eine Maschine wurde für ${eur(W0)} gekauft. Ihr Wert nimmt jedes Jahr um ${pct(p)} ab. Welchen Wert hat sie nach ${t} Jahren?`,
          fields: [{ label: "Restwert", ans: W, dp: 2, unit: "€" }],
          hint: "Abnahme um p % → q = 1 − p/100",
          steps: [`q = 1 − ${p}/100 = ${num(q)}`, `W(${t}) = ${num(W0)} · ${num(q)}<sup>${t}</sup> = <b>${eur(W)}</b>`],
        };
      },
      function () {
        const up = Math.random() < 0.5;
        const p = pick([1.5, 2, 3, 4.5, 6, 8, 12, 15, 20, 25, 35]);
        const q = up ? 1 + p / 100 : 1 - p / 100;
        return {
          q: up ? `Eine Größe wächst pro Jahr um ${pct(p)}. Wie lautet der Wachstumsfaktor q?` : `Eine Größe nimmt pro Jahr um ${pct(p)} ab. Wie lautet der Wachstumsfaktor q?`,
          fields: [{ label: "q", ans: round(q, 4), dp: 4 }],
          hint: up ? "Zunahme: q = 1 + p/100" : "Abnahme: q = 1 − p/100",
          steps: [`q = 1 ${up ? "+" : M} ${num(p)}/100 = <b>${num(q, 4)}</b>`],
        };
      },
      function () {
        const N0 = R(2, 20) * 1000;
        const p = pick([3, 4, 5, 6, 8, 10]);
        const q = 1 + p / 100;
        const target = pick([1.5, 2]) * N0;
        const t = Math.ceil(Math.log(target / N0) / Math.log(q));
        return {
          q: `Ein Kapital von ${eur(N0)} wird mit ${pct(p)} Zinseszins angelegt. Nach wie vielen vollen Jahren hat es erstmals mindestens ${eur(target)} erreicht?`,
          fields: [{ label: "Jahre", ans: t }],
          hint: "Probiere mit dem Taschenrechner: " + num(N0) + " · " + num(q) + "ⁿ für n = 1, 2, 3, … oder nutze den Logarithmus.",
          steps: [
            `${num(N0)} · ${num(q)}<sup>n</sup> ≥ ${num(target)} ⇔ ${num(q)}<sup>n</sup> ≥ ${num(target / N0)}`,
            `n ≥ log(${num(target / N0)}) ÷ log(${num(q)}) ≈ ${num(Math.log(target / N0) / Math.log(q), 2)}`,
            `Kontrolle: nach ${t - 1} Jahren ${eur(N0 * Math.pow(q, t - 1))}, nach ${t} Jahren ${eur(N0 * Math.pow(q, t))}`,
            `<b>nach ${t} Jahren</b>`,
          ],
        };
      },
      function () {
        const lin = Math.random() < 0.5;
        const a = R(2, 9) * 100;
        const d = R(4, 30) * 5;
        const vals = [];
        for (let i = 0; i < 4; i++) vals.push(lin ? a + i * d : round(a * Math.pow(1.1, i), 2));
        return {
          q: `Die Tabelle zeigt einen Bestand über vier Jahre:<div class="tbl"><table><tr><th>Jahr</th><td>0</td><td>1</td><td>2</td><td>3</td></tr><tr><th>Bestand</th>${vals.map((v) => `<td>${num(v)}</td>`).join("")}</tr></table></div>Welche Art von Wachstum liegt vor?`,
          mc: { options: ["lineares Wachstum", "exponentielles Wachstum"], correct: lin ? 0 : 1 },
          hint: "Prüfe: Sind die Differenzen gleich (linear) oder die Quotienten (exponentiell)?",
          steps: lin
            ? [`Differenzen: ${vals.slice(1).map((v, i) => num(v - vals[i])).join(", ")} → immer gleich`, `<b>lineares Wachstum</b>`]
            : [`Quotienten: ${vals.slice(1).map((v, i) => num(v / vals[i], 2)).join(", ")} → immer gleich (q = 1,1)`, `<b>exponentielles Wachstum</b>`],
        };
      },
    ],
  });

  /* =====================================================================
     10 Pythagoras & Trigonometrie
     ===================================================================== */
  const DEG = Math.PI / 180;
  T({
    id: "trigonometrie",
    title: "Pythagoras & Trigonometrie",
    short: "Rechtwinklige Dreiecke, sin, cos, tan",
    formulas: [
      ["Satz des Pythagoras", "a² + b² = c² &nbsp;(c = Hypotenuse)"],
      ["Sinus", "sin α = Gegenkathete ÷ Hypotenuse"],
      ["Kosinus", "cos α = Ankathete ÷ Hypotenuse"],
      ["Tangens", "tan α = Gegenkathete ÷ Ankathete"],
      ["Winkelsumme im Dreieck", "α + β + γ = 180°"],
    ],
    theory: `
      <p>In einem rechtwinkligen Dreieck heißt die längste Seite, die dem rechten Winkel gegenüberliegt, <b>Hypotenuse</b>. Die beiden anderen Seiten sind die <b>Katheten</b>.</p>
      ${triangle({ ank: "Ankathete", geg: "Gegenkathete", hyp: "Hypotenuse" })}
      ${F("Pythagoras: Kathete² + Kathete² = Hypotenuse²")}
      <div class="beispiel"><b>Beispiel:</b> Katheten 6 cm und 8 cm → c = √(36 + 64) = √100 = <b>10 cm</b></div>
      <h3>Sinus, Kosinus, Tangens</h3>
      <p>Welche Kathete „an“ und welche „gegenüber“ ist, hängt immer vom Winkel α ab, den du betrachtest.</p>
      ${F("sin α = G ÷ H &nbsp;&nbsp; cos α = A ÷ H &nbsp;&nbsp; tan α = G ÷ A")}
      <p>Merkhilfe: <b>GHAHGA</b> (Gegenkathete/Hypotenuse, Ankathete/Hypotenuse, Gegenkathete/Ankathete).</p>
      <div class="beispiel"><b>Beispiel:</b> α = 35°, Hypotenuse 12 cm. Gegenkathete?<br>
      sin 35° = G ÷ 12 → G = 12 · sin 35° ≈ <b>6,88 cm</b></div>
      <p>Einen Winkel berechnest du mit der Umkehrfunktion (Taste <b>SHIFT</b> + sin/cos/tan): α = tan<sup>−1</sup>(G ÷ A). Taschenrechner auf <b>DEG</b> stellen!</p>`,
    gens: [
      function () {
        const tr = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25], [9, 12, 15]]);
        const k = pick([1, 1, 2, 0.5, 3]);
        const easy = Math.random() < 0.5;
        const a = easy ? tr[0] * k : R(20, 90) / 10, b = easy ? tr[1] * k : R(20, 90) / 10;
        const c = round(Math.sqrt(a * a + b * b), 2);
        return {
          q: `Ein rechtwinkliges Dreieck hat die Katheten ${num(a)} cm und ${num(b)} cm. Berechne die Länge der Hypotenuse.`,
          fig: triangle({ ank: num(a) + " cm", geg: num(b) + " cm", hyp: "c = ?", alpha: " " }),
          fields: [{ label: "c", ans: c, dp: 2, unit: "cm" }],
          hint: "c = √(a² + b²)",
          steps: [`c = √(${num(a)}² + ${num(b)}²) = √${num(a * a + b * b)} ≈ <b>${num(c)} cm</b>`],
        };
      },
      function () {
        const c = R(50, 150) / 10;
        const a = round(c * R(30, 85) / 100, 1);
        const b = round(Math.sqrt(c * c - a * a), 2);
        return {
          q: `Eine Leiter ist ${num(c)} m lang. Ihr Fuß steht ${num(a)} m von der Wand entfernt. In welcher Höhe lehnt sie an der Wand?`,
          fig: triangle({ ank: num(a) + " m", geg: "h = ?", hyp: num(c) + " m", alpha: " " }),
          fields: [{ label: "Höhe", ans: b, dp: 2, unit: "m" }],
          hint: "Die Leiter ist die Hypotenuse. Kathete = √(Hypotenuse² − andere Kathete²)",
          steps: [`h = √(${num(c)}² − ${num(a)}²) = √${num(c * c - a * a, 4)} ≈ <b>${num(b)} m</b>`],
        };
      },
      function () {
        const alpha = R(15, 70);
        const kind = R(0, 2);
        const s = R(40, 180) / 10;
        let q, ans, lab, steps, fig;
        if (kind === 0) {
          ans = round(s * Math.sin(alpha * DEG), 2);
          q = `Im rechtwinkligen Dreieck ist α = ${alpha}° und die Hypotenuse ${num(s)} cm lang. Berechne die Gegenkathete von α.`;
          fig = triangle({ ank: "", geg: "? cm", hyp: num(s) + " cm", alpha: alpha + "°" });
          steps = [`sin α = G ÷ H → G = H · sin α`, `G = ${num(s)} · sin ${alpha}° ≈ <b>${num(ans)} cm</b>`];
          lab = "Gegenkathete";
        } else if (kind === 1) {
          ans = round(s * Math.cos(alpha * DEG), 2);
          q = `Im rechtwinkligen Dreieck ist α = ${alpha}° und die Hypotenuse ${num(s)} cm lang. Berechne die Ankathete von α.`;
          fig = triangle({ ank: "? cm", geg: "", hyp: num(s) + " cm", alpha: alpha + "°" });
          steps = [`cos α = A ÷ H → A = H · cos α`, `A = ${num(s)} · cos ${alpha}° ≈ <b>${num(ans)} cm</b>`];
          lab = "Ankathete";
        } else {
          ans = round(s * Math.tan(alpha * DEG), 2);
          q = `Im rechtwinkligen Dreieck ist α = ${alpha}° und die Ankathete ${num(s)} cm lang. Berechne die Gegenkathete von α.`;
          fig = triangle({ ank: num(s) + " cm", geg: "? cm", hyp: "", alpha: alpha + "°" });
          steps = [`tan α = G ÷ A → G = A · tan α`, `G = ${num(s)} · tan ${alpha}° ≈ <b>${num(ans)} cm</b>`];
          lab = "Gegenkathete";
        }
        return { q, fig, fields: [{ label: lab, ans, dp: 2, unit: "cm" }], hint: "Welche Seiten sind gegeben, welche gesucht? Wähle sin, cos oder tan.", steps };
      },
      function () {
        const A = R(30, 120) / 10, G = R(20, 120) / 10;
        const alpha = round(Math.atan(G / A) / DEG, 1);
        return {
          q: `Eine Rampe steigt auf einer waagrechten Länge von ${num(A)} m um ${num(G)} m an. Berechne den Steigungswinkel α.`,
          fig: triangle({ ank: num(A) + " m", geg: num(G) + " m", hyp: "", alpha: "α = ?" }),
          fields: [{ label: "α", ans: alpha, dp: 1, unit: "°" }],
          hint: "Gegeben: Gegenkathete und Ankathete → Tangens.",
          steps: [`tan α = ${num(G)} ÷ ${num(A)} = ${num(G / A, 4)}`, `α = tan<sup>−1</sup>(${num(G / A, 4)}) ≈ <b>${num(alpha, 1)}°</b>`],
        };
      },
    ],
  });

  /* =====================================================================
     11 Flächen & Körper
     ===================================================================== */
  T({
    id: "koerper",
    title: "Flächen & Körper",
    short: "Kreis, Zylinder, Quader, Prisma",
    formulas: [
      ["Kreis", "A = π · r² &nbsp;&nbsp; u = 2 · π · r"],
      ["Rechteck / Dreieck", "A = a · b &nbsp;&nbsp; A = ½ · g · h"],
      ["Quader", "V = a · b · c"],
      ["Prisma", "V = G · h"],
      ["Zylinder", "V = π · r² · h &nbsp;&nbsp; O = 2πr² + 2πr · h"],
      ["Umrechnung", "1 dm³ = 1 Liter &nbsp;&nbsp; 1 m³ = 1.000 Liter"],
    ],
    theory: `
      <p>Bei Flächen misst du in cm², m², …, bei Volumen in cm³, m³, …</p>
      <h3>Kreis</h3>
      ${F("A = π · r² &nbsp;&nbsp;&nbsp; u = 2 · π · r")}
      <p>Achtung: Ist der <b>Durchmesser d</b> gegeben, gilt r = d ÷ 2.</p>
      <h3>Prisma und Zylinder</h3>
      <p>Für alle „geraden“ Körper gilt: <b>Volumen = Grundfläche × Höhe</b>. Beim Zylinder ist die Grundfläche ein Kreis.</p>
      ${F("V<sub>Zylinder</sub> = π · r² · h")}
      <div class="beispiel"><b>Beispiel:</b> Eine Dose hat d = 8 cm und h = 12 cm.<br>
      V = π · 4² · 12 ≈ 603,19 cm³ ≈ <b>0,6 Liter</b></div>
      <h3>Einheiten umrechnen</h3>
      <div class="schema"><div>Länge: 1 m = 10 dm = 100 cm (Faktor 10)</div><div>Fläche: 1 m² = 100 dm² = 10.000 cm² (Faktor 100)</div><div>Volumen: 1 m³ = 1.000 dm³ (Faktor 1.000)</div><div class="sum">1 dm³ = 1 Liter</div></div>`,
    gens: [
      function () {
        const useD = Math.random() < 0.5;
        const r = R(15, 120) / 10;
        const askA = Math.random() < 0.5;
        const ans = round(askA ? Math.PI * r * r : 2 * Math.PI * r, 2);
        return {
          q: `Ein kreisrundes Beet hat ${useD ? "einen Durchmesser von " + num(2 * r) : "einen Radius von " + num(r)} m. Berechne ${askA ? "die Fläche" : "den Umfang"}.`,
          fields: [{ label: askA ? "Fläche" : "Umfang", ans, dp: 2, unit: askA ? "m²" : "m" }],
          hint: (useD ? "Radius = Durchmesser ÷ 2. " : "") + (askA ? "A = π · r²" : "u = 2 · π · r"),
          steps: [
            ...(useD ? [`r = ${num(2 * r)} ÷ 2 = ${num(r)} m`] : []),
            askA ? `A = π · ${num(r)}² ≈ <b>${num(ans)} m²</b>` : `u = 2 · π · ${num(r)} ≈ <b>${num(ans)} m</b>`,
          ],
        };
      },
      function () {
        const r = R(20, 80) / 10, h = R(50, 250) / 10;
        const V = Math.PI * r * r * h;
        const liter = Math.random() < 0.5;
        const ans = round(liter ? V / 1000 : V, 2);
        return {
          q: `Ein zylinderförmiges Gefäß hat einen Radius von ${num(r)} cm und eine Höhe von ${num(h)} cm. Berechne das Volumen ${liter ? "in Litern" : "in cm³"}.`,
          fields: [{ label: "Volumen", ans, dp: 2, unit: liter ? "l" : "cm³" }],
          hint: "V = π · r² · h" + (liter ? ", danach 1.000 cm³ = 1 Liter" : ""),
          steps: [`V = π · ${num(r)}² · ${num(h)} ≈ ${num(V)} cm³`, ...(liter ? [`${num(V)} cm³ ÷ 1.000 = <b>${num(ans)} l</b>`] : [`<b>${num(ans)} cm³</b>`])],
        };
      },
      function () {
        const a = R(10, 60) / 10, b = R(10, 50) / 10, c = R(5, 30) / 10;
        const V = round(a * b * c, 3);
        const L = round(V * 1000, 1);
        return {
          q: `Ein quaderförmiger Wassertank ist ${num(a)} m lang, ${num(b)} m breit und ${num(c)} m hoch. Wie viele Liter Wasser passen hinein?`,
          fields: [{ label: "Volumen", ans: L, dp: 1, unit: "l" }],
          hint: "V = a · b · c in m³, dann 1 m³ = 1.000 Liter.",
          steps: [`V = ${num(a)} · ${num(b)} · ${num(c)} = ${num(V, 3)} m³`, `${num(V, 3)} m³ · 1.000 = <b>${num(L, 1)} Liter</b>`],
        };
      },
      function () {
        const g = R(3, 12), h = R(2, 10), l = R(5, 25);
        const G = g * h / 2;
        const V = G * l;
        return {
          q: `Ein Prisma hat als Grundfläche ein Dreieck mit der Grundseite ${g} cm und der Höhe ${h} cm. Das Prisma ist ${l} cm lang. Berechne das Volumen.`,
          fields: [{ label: "Volumen", ans: V, dp: 2, unit: "cm³" }],
          hint: "V = G · h(Körper). Die Grundfläche ist ein Dreieck: G = ½ · g · h",
          steps: [`G = ½ · ${g} · ${h} = ${num(G)} cm²`, `V = ${num(G)} · ${l} = <b>${num(V)} cm³</b>`],
        };
      },
      function () {
        const r = R(20, 60) / 10, h = R(50, 150) / 10;
        const O = round(2 * Math.PI * r * r + 2 * Math.PI * r * h, 2);
        return {
          q: `Eine Konservendose (Zylinder) hat den Radius ${num(r)} cm und die Höhe ${num(h)} cm. Wie viel Blech (Oberfläche) wird benötigt?`,
          fields: [{ label: "Oberfläche", ans: O, dp: 2, unit: "cm²" }],
          hint: "O = 2 · Kreisfläche + Mantel = 2πr² + 2πr · h",
          steps: [`2 · π · ${num(r)}² ≈ ${num(2 * Math.PI * r * r)} cm²`, `2 · π · ${num(r)} · ${num(h)} ≈ ${num(2 * Math.PI * r * h)} cm²`, `O ≈ <b>${num(O)} cm²</b>`],
        };
      },
    ],
  });

  /* =====================================================================
     12 Statistik
     ===================================================================== */
  T({
    id: "statistik",
    title: "Statistik",
    short: "Mittelwert, Median, Spannweite, Diagramme",
    formulas: [
      ["Arithmetisches Mittel", "x̄ = Summe aller Werte ÷ Anzahl"],
      ["Median (Zentralwert)", "mittlerer Wert der geordneten Liste"],
      ["Spannweite", "größter Wert − kleinster Wert"],
      ["Relative Häufigkeit", "h = absolute Häufigkeit ÷ Gesamtzahl"],
      ["Kreisdiagramm", "Winkel = relative Häufigkeit · 360°"],
    ],
    theory: `
      <p>Mit Kennwerten fasst du eine Datenreihe zusammen.</p>
      <ul><li><b>Mittelwert x̄</b>: alle Werte addieren und durch die Anzahl teilen</li>
      <li><b>Median</b>: Werte der Größe nach ordnen, der mittlere Wert. Bei gerader Anzahl: Mittelwert der beiden mittleren Werte.</li>
      <li><b>Spannweite</b>: größter minus kleinster Wert</li>
      <li><b>Modalwert</b>: der Wert, der am häufigsten vorkommt</li></ul>
      <div class="beispiel"><b>Beispiel:</b> 4, 9, 2, 7, 3<br>
      geordnet: 2, 3, <b>4</b>, 7, 9 → Median 4<br>x̄ = 25 ÷ 5 = <b>5</b> &nbsp;|&nbsp; Spannweite 9 − 2 = <b>7</b></div>
      <p>Der Median ist unempfindlich gegen Ausreißer, der Mittelwert nicht. Ein einzelnes sehr hohes Gehalt zieht den Durchschnitt stark nach oben.</p>
      <h3>Kreisdiagramm</h3>
      <p>Der Anteil eines Werts am Ganzen bestimmt den Winkel: 25 % entsprechen 0,25 · 360° = 90°.</p>`,
    gens: [
      function () {
        const n = R(5, 8);
        const vals = Array.from({ length: n }, () => R(90, 900));
        const mean = round(vals.reduce((s, v) => s + v, 0) / n, 2);
        return {
          q: `Ein Kiosk hat an ${n} Tagen folgende Umsätze in € erzielt: <span class="term">${vals.map((v) => num(v)).join("; ")}</span>. Berechne den durchschnittlichen Tagesumsatz.`,
          fields: [{ label: "Mittelwert", ans: mean, dp: 2, unit: "€" }],
          hint: "Alle Werte addieren und durch die Anzahl der Tage teilen.",
          steps: [`Summe: ${num(vals.reduce((s, v) => s + v, 0))}`, `x̄ = ${num(vals.reduce((s, v) => s + v, 0))} ÷ ${n} = <b>${eur(mean)}</b>`],
        };
      },
      function () {
        const n = R(5, 10);
        const vals = Array.from({ length: n }, () => R(1, 40));
        const s = vals.slice().sort((a, b) => a - b);
        const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
        return {
          q: `Bestimme den Median der Datenreihe: <span class="term">${vals.join("; ")}</span>`,
          fields: [{ label: "Median", ans: med, dp: 2 }],
          hint: "Zuerst der Größe nach ordnen!" + (n % 2 ? "" : " Bei gerader Anzahl: Mittelwert der beiden mittleren Werte."),
          steps: [`geordnet: ${s.join("; ")}`, n % 2 ? `mittlerer (${(n + 1) / 2}.) Wert: <b>${num(med)}</b>` : `(${s[n / 2 - 1]} + ${s[n / 2]}) ÷ 2 = <b>${num(med)}</b>`],
        };
      },
      function () {
        const vals = Array.from({ length: R(6, 9) }, () => R(-8, 32));
        const sp = Math.max(...vals) - Math.min(...vals);
        return {
          q: `Die Tiefsttemperaturen einer Woche in °C: <span class="term">${vals.map((v) => num(v)).join("; ")}</span>. Wie groß ist die Spannweite?`,
          fields: [{ label: "Spannweite", ans: sp, unit: "°C" }],
          hint: "Größter Wert minus kleinster Wert.",
          steps: [`${num(Math.max(...vals))} − ${par(Math.min(...vals))} = <b>${num(sp)} °C</b>`],
        };
      },
      function () {
        const cats = shuffle(["Bus", "Fahrrad", "Auto", "zu Fuß", "Bahn"]).slice(0, 4);
        const total = pick([120, 180, 240, 360, 480, 600]);
        let counts;
        do {
          counts = cats.map(() => R(1, 12) * (total / 60));
        } while (counts.reduce((s, v) => s + v, 0) >= total || total - counts.slice(0, 3).reduce((s, v) => s + v, 0) <= 0);
        counts[3] = total - counts.slice(0, 3).reduce((s, v) => s + v, 0);
        const i = R(0, 3);
        const ang = round(counts[i] / total * 360, 1);
        return {
          q: `${total} Schüler wurden gefragt, wie sie zur Schule kommen:<div class="tbl"><table><tr>${cats.map((c) => `<th>${c}</th>`).join("")}</tr><tr>${counts.map((c) => `<td>${c}</td>`).join("")}</tr></table></div>Wie groß ist der Mittelpunktswinkel für „${cats[i]}“ in einem Kreisdiagramm?`,
          fields: [{ label: "Winkel", ans: ang, dp: 1, unit: "°" }],
          hint: "Winkel = Anteil · 360°",
          steps: [`Anteil: ${counts[i]} ÷ ${total} = ${num(counts[i] / total, 4)}`, `${num(counts[i] / total, 4)} · 360° = <b>${num(ang, 1)}°</b>`],
        };
      },
    ],
  });

  /* =====================================================================
     13 Wahrscheinlichkeit
     ===================================================================== */
  T({
    id: "wahrscheinlichkeit",
    title: "Wahrscheinlichkeit",
    short: "Laplace, Baumdiagramm, Gegenereignis",
    formulas: [
      ["Laplace-Wahrscheinlichkeit", "P(E) = günstige Ergebnisse ÷ mögliche Ergebnisse"],
      ["Pfadregel (Produktregel)", "Wahrscheinlichkeiten entlang eines Pfades multiplizieren"],
      ["Summenregel", "Wahrscheinlichkeiten mehrerer Pfade addieren"],
      ["Gegenereignis", "P(Ē) = 1 − P(E)"],
    ],
    theory: `
      <p>Sind alle Ergebnisse gleich wahrscheinlich (Würfel, Münze, Urne), gilt die <b>Laplace-Regel</b>:</p>
      ${F("P(E) = Anzahl günstiger Ergebnisse ÷ Anzahl möglicher Ergebnisse")}
      <p>Eine Wahrscheinlichkeit liegt immer zwischen 0 und 1 (0 % bis 100 %).</p>
      <h3>Mehrstufige Zufallsexperimente</h3>
      <p>Zeichne ein <b>Baumdiagramm</b>. Entlang eines Pfades wird <b>multipliziert</b> (Pfadregel), verschiedene Pfade werden <b>addiert</b> (Summenregel).</p>
      <div class="beispiel"><b>Beispiel ohne Zurücklegen:</b> In einer Urne sind 3 rote und 2 blaue Kugeln. Es werden 2 Kugeln gezogen.<br>
      P(rot, rot) = 3/5 · 2/4 = 6/20 = <b>30 %</b></div>
      <p><b>Mit Zurücklegen</b> bleiben die Wahrscheinlichkeiten auf jeder Stufe gleich, <b>ohne Zurücklegen</b> ändern sie sich.</p>
      <h3>Gegenereignis</h3>
      <p>Bei „mindestens einmal“ ist das Gegenereignis („keinmal“) oft leichter: P(mindestens eine 6 bei 3 Würfen) = 1 − (5/6)³ ≈ 42,13 %.</p>`,
    gens: [
      function () {
        const r = R(2, 9), b = R(2, 9), g = R(1, 6);
        const colors = [["rote", r], ["blaue", b], ["grüne", g]];
        const i = R(0, 2);
        const n = r + b + g;
        const P = round(colors[i][1] / n * 100, 2);
        return {
          q: `In einer Urne liegen ${r} rote, ${b} blaue und ${g} grüne Kugeln. Eine Kugel wird zufällig gezogen. Mit welcher Wahrscheinlichkeit ist sie ${colors[i][0].replace(/e$/, "")}? (Angabe in %, auf 2 Nachkommastellen.)`,
          fields: [{ label: "P", ans: P, dp: 2, unit: "%" }],
          hint: "Günstige Ergebnisse ÷ alle Kugeln",
          steps: [`Kugeln gesamt: ${n}`, `P = ${colors[i][1]}/${n} ≈ <b>${pct(P)}</b>`],
        };
      },
      function () {
        const r = R(3, 8), b = R(2, 7);
        const n = r + b;
        const P = round(r / n * (r - 1) / (n - 1) * 100, 2);
        return {
          q: `In einer Lostrommel sind ${r} Gewinne und ${b} Nieten. Du ziehst nacheinander zwei Lose <b>ohne Zurücklegen</b>. Mit welcher Wahrscheinlichkeit sind beide Lose Gewinne? (in %)`,
          fields: [{ label: "P", ans: P, dp: 2, unit: "%" }],
          hint: "Pfadregel: Beim zweiten Zug ist ein Gewinn weniger und ein Los weniger in der Trommel.",
          steps: [`P = ${r}/${n} · ${r - 1}/${n - 1} = ${r * (r - 1)}/${n * (n - 1)} ≈ <b>${pct(P)}</b>`],
        };
      },
      function () {
        const k = R(2, 4);
        const P = round((1 - Math.pow(5 / 6, k)) * 100, 2);
        return {
          q: `Ein Würfel wird ${k}-mal geworfen. Wie groß ist die Wahrscheinlichkeit, mindestens eine Sechs zu werfen? (in %)`,
          fields: [{ label: "P", ans: P, dp: 2, unit: "%" }],
          hint: "Gegenereignis: keine einzige Sechs. P(keine 6) = (5/6)^" + k,
          steps: [`P(keine 6) = (5/6)<sup>${k}</sup> ≈ ${num(Math.pow(5 / 6, k), 4)}`, `P(mind. eine 6) = 1 − ${num(Math.pow(5 / 6, k), 4)} ≈ <b>${pct(P)}</b>`],
        };
      },
      function () {
        const p = pick([2, 3, 4, 5, 8, 10]);
        const n = 2;
        const q = 1 - p / 100;
        const exact1 = round(2 * (p / 100) * q * 100, 2);
        return {
          q: `Eine Maschine produziert ${pct(p)} fehlerhafte Teile. Zwei Teile werden zufällig entnommen. Mit welcher Wahrscheinlichkeit ist <b>genau eines</b> fehlerhaft? (in %)`,
          fields: [{ label: "P", ans: exact1, dp: 2, unit: "%" }],
          hint: "Zwei Pfade: (fehlerhaft, ok) und (ok, fehlerhaft). Pfade addieren.",
          steps: [
            `P(f, ok) = ${num(p / 100)} · ${num(q)} = ${num(p / 100 * q, 4)}`,
            `P(ok, f) = ${num(q)} · ${num(p / 100)} = ${num(p / 100 * q, 4)}`,
            `P = ${n} · ${num(p / 100 * q, 4)} = <b>${pct(exact1)}</b>`,
          ],
        };
      },
      function () {
        const faces = pick([
          ["eine gerade Zahl", 3],
          ["eine Zahl größer als 4", 2],
          ["eine Primzahl", 3],
          ["eine Zahl kleiner als 3", 2],
          ["keine Sechs", 5],
        ]);
        const P = round(faces[1] / 6 * 100, 2);
        return {
          q: `Ein fairer Würfel wird einmal geworfen. Wie groß ist die Wahrscheinlichkeit für „${faces[0]}“? (in %)`,
          fields: [{ label: "P", ans: P, dp: 2, unit: "%" }],
          hint: "Zähle die günstigen Augenzahlen von 1 bis 6.",
          steps: [`${faces[1]} günstige von 6 möglichen Ergebnissen`, `P = ${faces[1]}/6 ≈ <b>${pct(P)}</b>`],
        };
      },
    ],
  });

  LernApp.register({
    id: "mathe",
    name: "Mathematik",
    tagline: "13 Themen · unbegrenzt neue Aufgaben",
    countdownLabel: "Matheprüfung",
    note: "Die Themen orientieren sich an den typischen Prüfungsinhalten der Wirtschaftsschule in Bayern. Gleiche sie mit der Themenliste deiner Lehrkraft ab.",
    topics,
  });
})();
