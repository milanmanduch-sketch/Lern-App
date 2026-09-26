/* Oberfläche der Lern-App: Navigation, Üben, Prüfungssimulation, Fortschritt. */
(function () {
  "use strict";
  const { num, parseNumber, shuffle, pick } = LernApp.u;
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /* Fächer, die noch folgen – erscheinen auf der Startseite als „in Vorbereitung“. */
  const COMING = [
    { name: "Deutsch", tagline: "Erörterung, Textanalyse, Rechtschreibung" },
    { name: "Englisch", tagline: "Reading, Writing, Business English" },
    { name: "BSK", tagline: "Betriebswirtschaftliche Steuerung und Kontrolle" },
  ];

  /* ================= Speicher ================= */
  const KEY = "lernapp.v1";
  let store = { topics: {}, days: {}, dates: {}, exams: [] };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) store = Object.assign(store, JSON.parse(raw));
  } catch (e) { /* ohne Speicher weiterarbeiten */ }
  if (store.examDate) { store.dates.mathe = store.examDate; delete store.examDate; } // alte Version
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignorieren */ }
  };
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  function record(sid, tid, ok) {
    const k = sid + "/" + tid;
    const t = (store.topics[k] = store.topics[k] || { a: 0, c: 0, last: [] });
    t.a++;
    if (ok) t.c++;
    t.last = t.last.concat(ok ? 1 : 0).slice(-10);
    store.days[today()] = (store.days[today()] || 0) + 1;
    save();
  }
  function mastery(sid, tid) {
    const t = store.topics[sid + "/" + tid];
    if (!t || !t.last.length) return null;
    return t.last.reduce((s, x) => s + x, 0) / t.last.length;
  }
  function streak() {
    let n = 0;
    const d = new Date();
    const key = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
    if (!store.days[key(d)]) d.setDate(d.getDate() - 1);
    while (store.days[key(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const level = (m) =>
    m == null ? ["neu", ""] : m < 0.5 ? ["üben", "bad"] : m < 0.8 ? ["fast", "warn"] : ["sicher", "good"];

  /* ================= Navigation ================= */
  const view = $("#view");
  const crumbs = $("#crumbs");
  const subjectById = (id) => LernApp.subjects.find((s) => s.id === id);
  const go = (hash) => {
    if (location.hash === "#" + hash) render();
    else location.hash = hash;
  };
  window.addEventListener("hashchange", render);
  $("#home-btn").addEventListener("click", () => go("start"));

  let exam = null; // laufende Prüfung

  function render() {
    const parts = (location.hash.slice(1) || "start").split(".");
    const s = subjectById(parts[0]);
    window.scrollTo(0, 0);
    updateStreak();
    if (!s) return renderHome();
    const topic = s.topics.find((t) => t.id === parts[1]);
    if (topic) return renderTopic(s, topic, parts[2] === "ueben" ? "ueben" : "lernen");
    if (parts[1] === "pruefung") return renderExam(s);
    if (parts[1] === "formeln") return renderFormulas(s);
    if (parts[1] === "schwaechen") return renderWeak(s);
    return renderSubject(s);
  }
  function setCrumbs(items) {
    crumbs.textContent = items.join(" › ");
  }
  function updateStreak() {
    const n = streak();
    $("#streak").textContent = n ? `${n} ${n === 1 ? "Tag" : "Tage"} in Folge` : "Heute starten";
  }

  /* ================= Startseite ================= */
  function renderHome() {
    setCrumbs([]);
    const all = Object.values(store.topics);
    const a = all.reduce((s, t) => s + t.a, 0);
    const c = all.reduce((s, t) => s + t.c, 0);
    const heute = store.days[today()] || 0;
    const daysTo = (d) => (d ? Math.ceil((new Date(d + "T08:00") - new Date()) / 864e5) : null);
    const countdown = (s) => {
      const d = store.dates[s.id] || "";
      const days = daysTo(d);
      const label = s.countdownLabel || "Prüfung";
      return `<div class="cd">
        <div class="stack" style="gap:2px">
          <span class="eyebrow">${esc(label)}</span>
          ${days == null ? `<span class="muted">Termin eintragen</span>`
            : days > 1 ? `<span><span class="big">${days}</span> Tage</span>`
            : days === 1 ? `<span class="big">Morgen!</span>`
            : days === 0 ? `<span class="big">Heute – viel Erfolg!</span>` : `<span class="muted">vorbei</span>`}
        </div>
        <input type="date" data-date="${s.id}" aria-label="Termin ${esc(label)}" value="${esc(d)}">
      </div>`;
    };

    view.innerHTML = `
      <section class="hero">
        <span class="eyebrow">Abschlussprüfung Wirtschaftsschule · Einstellungstest Mechatronik</span>
        <h1>Jeden Tag ein paar Aufgaben – <span class="hl">dann sitzt es in der Prüfung.</span></h1>
        <p>Wähle einen Bereich. Zu jedem Thema gibt es eine kurze Erklärung, unbegrenzt neue Übungsaufgaben mit Lösungsweg und eine Simulation wie in der echten Prüfung.</p>
      </section>

      <section class="stats">
        <div class="sheet stat"><b>${heute}</b><span>heute gelöst</span></div>
        <div class="sheet stat"><b>${streak()}</b><span>Tage in Folge</span></div>
        <div class="sheet stat"><b>${a ? Math.round((c / a) * 100) + " %" : "–"}</b><span>richtig (gesamt)</span></div>
      </section>

      <section class="sheet countdown">${LernApp.subjects.map(countdown).join("")}</section>

      <section class="stack">
        <h2>Bereiche</h2>
        <div class="subjects">
          ${LernApp.subjects.map((s) => {
            const ms = s.topics.map((t) => mastery(s.id, t.id)).filter((m) => m != null);
            const sure = s.topics.filter((t) => (mastery(s.id, t.id) || 0) >= 0.8).length;
            return `<button class="sheet subject" data-go="${s.id}">
              <span class="pill good">verfügbar</span>
              <span class="name">${esc(s.name)}</span>
              <span class="tag">${esc(s.tagline)}</span>
              <div class="bar good"><i style="width:${(sure / s.topics.length) * 100}%"></i></div>
              <span class="tag">${sure} von ${s.topics.length} Themen sicher${ms.length ? "" : " · noch nicht begonnen"}</span>
            </button>`;
          }).join("")}
          ${COMING.map((s) => `<button class="sheet subject" disabled>
              <span class="pill">in Vorbereitung</span>
              <span class="name">${esc(s.name)}</span>
              <span class="tag">${esc(s.tagline)}</span>
            </button>`).join("")}
        </div>
      </section>
      <p class="note">Dein Fortschritt wird nur in diesem Browser auf diesem Gerät gespeichert.</p>`;

    view.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));
    view.querySelectorAll("[data-date]").forEach((inp) =>
      inp.addEventListener("change", () => {
        store.dates[inp.dataset.date] = inp.value;
        save();
        renderHome();
      })
    );
  }

  /* ================= Fach ================= */
  function renderSubject(s) {
    setCrumbs([s.name]);
    const last = store.exams.filter((e) => e.sid === s.id).slice(-1)[0];
    view.innerHTML = `
      <section class="hero">
        <span class="eyebrow">${s.exam && s.exam.grade === false ? "Bereich" : "Fach"}</span>
        <h1>${esc(s.name)}</h1>
        ${s.intro ? `<div class="stack intro">${s.intro}</div>` : ""}
      </section>
      <section class="actions">
        <button class="sheet action main" data-go="${s.id}.pruefung"><strong>${examName(s)} simulieren</strong><span>${graded(s) ? "Gemischte Aufgaben auf Zeit, mit Note" : "Gemischte Aufgaben mit Zeitlimit"}${last ? ` · zuletzt ${graded(s) ? "Note " + last.grade + ", " : ""}${last.pct} %` : ""}</span></button>
        <button class="sheet action" data-go="${s.id}.schwaechen"><strong>Schwächen trainieren</strong><span>Aufgaben aus deinen unsichersten Themen</span></button>
        <button class="sheet action" data-go="${s.id}.formeln"><strong>Formelsammlung</strong><span>Alle Formeln auf einen Blick</span></button>
      </section>
      <section class="stack">
        <h2>Themen</h2>
        <div class="sheet topics">
          ${s.topics.map((t, i) => {
            const m = mastery(s.id, t.id);
            const [lab, cls] = level(m);
            return `<button class="topic" data-go="${s.id}.${t.id}">
              <span class="nr">${String(i + 1).padStart(2, "0")}</span>
              <span><span class="t">${esc(t.title)}</span><br><span class="s">${esc(t.short)}</span></span>
              <span class="m"><span>${lab}${m != null ? " · " + Math.round(m * 100) + " %" : ""}</span><div class="bar ${cls}"><i style="width:${(m || 0) * 100}%"></i></div></span>
            </button>`;
          }).join("")}
        </div>
        <p class="note">Die Themen orientieren sich an den typischen Prüfungsinhalten der Wirtschaftsschule in Bayern. Gleiche sie mit der Themenliste deiner Lehrkraft ab.</p>
      </section>`;
    view.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));
  }

  /* ================= Thema ================= */
  function renderTopic(s, t, tab) {
    setCrumbs([s.name, t.title]);
    const i = s.topics.indexOf(t);
    view.innerHTML = `
      <section class="hero">
        <span class="eyebrow">Thema ${i + 1} von ${s.topics.length}</span>
        <h1>${esc(t.title)}</h1>
      </section>
      <div class="tabs" role="tablist">
        <button class="tab" role="tab" aria-selected="${tab === "lernen"}" data-go="${s.id}.${t.id}">Lernen</button>
        <button class="tab" role="tab" aria-selected="${tab === "ueben"}" data-go="${s.id}.${t.id}.ueben">Üben</button>
      </div>
      <div id="tab-body"></div>`;
    view.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));
    const body = $("#tab-body");
    if (tab === "lernen") {
      body.innerHTML = `<article class="sheet theory">${t.theory}
        <div class="row" style="margin-top:8px"><button class="btn primary" id="to-practice">Jetzt üben</button></div></article>`;
      $("#to-practice").addEventListener("click", () => go(`${s.id}.${t.id}.ueben`));
    } else {
      trainer(body, s, () => ({ topic: t, task: pick(t.gens)() }), false);
    }
  }

  /* ================= Schwächen ================= */
  function renderWeak(s) {
    setCrumbs([s.name, "Schwächen trainieren"]);
    // Gewichtung: unsichere und neue Themen häufiger
    const weights = s.topics.map((t) => {
      const m = mastery(s.id, t.id);
      return m == null ? 2 : Math.max(0.3, 3 * (1 - m));
    });
    const sum = weights.reduce((a, b) => a + b, 0);
    const choose = () => {
      let r = Math.random() * sum;
      for (let i = 0; i < weights.length; i++) if ((r -= weights[i]) <= 0) return s.topics[i];
      return s.topics[s.topics.length - 1];
    };
    view.innerHTML = `
      <section class="hero">
        <span class="eyebrow">Gemischtes Training</span>
        <h1>Schwächen trainieren</h1>
        <p>Themen, in denen du unsicher bist oder die du noch nicht geübt hast, kommen häufiger dran.</p>
      </section><div id="tab-body"></div>`;
    trainer($("#tab-body"), s, () => {
      const t = choose();
      return { topic: t, task: pick(t.gens)() };
    }, true);
  }

  /* ================= Aufgaben-Trainer ================= */
  function trainer(root, s, next, showTopic) {
    const hist = [];
    let cur, checked;

    function show() {
      cur = next();
      checked = false;
      const { topic, task } = cur;
      root.innerHTML = `
        <article class="sheet task">
          <div class="task-head">
            ${showTopic ? `<span class="pill">${esc(topic.title)}</span>` : `<span class="eyebrow">Aufgabe ${hist.length + 1}</span>`}
            <div class="session"><div class="dots">${hist.slice(-12).map((h) => `<i class="${h ? "ok" : "no"}"></i>`).join("")}<i class="cur"></i></div>
            ${hist.length ? `<span>${hist.filter(Boolean).length}/${hist.length}</span>` : ""}</div>
          </div>
          <div class="task-q">${task.q}</div>
          ${task.fig || ""}
          ${answerHtml(task, "a")}
          <div id="out" class="stack"></div>
          <div class="row" id="ctrl">
            <button class="btn primary" id="check">Prüfen</button>
            <button class="btn" id="hint-btn">Tipp</button>
            <button class="btn ghost" id="give-up">Lösung zeigen</button>
            <span class="keys"><kbd>Enter</kbd> prüfen / weiter</span>
          </div>
        </article>`;
      bindMc(root);
      const first = root.querySelector("input");
      if (first && window.matchMedia("(hover: hover)").matches) first.focus();
      $("#check", root).addEventListener("click", check);
      $("#give-up", root).addEventListener("click", () => check(true));
      $("#hint-btn", root).addEventListener("click", (e) => {
        e.target.disabled = true;
        $("#out", root).insertAdjacentHTML("afterbegin", `<div class="hint"><b>Tipp:</b> ${task.hint}</div>`);
      });
    }

    function check(giveUp) {
      if (checked) return;
      const res = evaluate(cur.task, root, "a", giveUp === true);
      if (res === null) {
        $("#out", root).querySelector(".feedback")?.remove();
        $("#out", root).insertAdjacentHTML("beforeend", `<div class="feedback no">Bitte gib zuerst eine Antwort ein (Zahlen mit Komma oder Punkt).</div>`);
        return;
      }
      checked = true;
      hist.push(res);
      record(s.id, cur.topic.id, res);
      updateStreak();
      const out = $("#out", root);
      const hint = out.querySelector(".hint")?.outerHTML || "";
      out.innerHTML = `${hint}
        <div class="feedback ${res ? "ok" : "no"}">${res ? pick(["Richtig!", "Stark, richtig!", "Genau so!", "Passt!"]) : giveUp === true ? "Hier ist der Lösungsweg:" : "Leider nicht richtig. Schau dir den Lösungsweg an."}</div>
        <ol class="steps">${cur.task.steps.map((x) => `<li>${x}</li>`).join("")}</ol>`;
      $("#ctrl", root).innerHTML = `<button class="btn primary" id="next">Nächste Aufgabe</button><span class="keys"><kbd>Enter</kbd> weiter</span>`;
      $("#next", root).addEventListener("click", show);
      $("#next", root).focus();
    }

    root.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.target.tagName === "BUTTON") return;
      e.preventDefault();
      checked ? show() : check();
    });
    show();
  }

  /* ---------- Antwortfelder ---------- */
  function answerHtml(task, prefix, saved) {
    if (task.mc) {
      return `<div class="mc${task.mc.grid ? " grid" : ""}" data-mc>${task.mc.options.map((o, i) =>
        `<button type="button" data-i="${i}" class="${saved && saved.mc === i ? "sel" : ""}">${o}</button>`).join("")}</div>`;
    }
    return `<div class="fields">${task.fields.map((f, i) => `
      <div class="field" data-f="${i}">
        <label for="${prefix}${i}">${f.label}</label>
        <div class="inp"><input id="${prefix}${i}" inputmode="decimal" autocomplete="off" spellcheck="false" value="${saved ? esc(saved.vals[i] || "") : ""}">${f.unit ? `<span class="unit">${f.unit}</span>` : ""}</div>
      </div>`).join("")}</div>`;
  }
  function bindMc(root, onPick) {
    const box = root.querySelector("[data-mc]");
    if (!box) return;
    box.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        if (b.disabled) return;
        box.querySelectorAll("button").forEach((x) => x.classList.remove("sel"));
        b.classList.add("sel");
        onPick && onPick(+b.dataset.i);
      })
    );
  }
  const tolFor = (f) => (f.dp == null ? 1e-6 : Math.pow(10, -f.dp) * 1.0001);
  const fmtAns = (f) => num(f.ans, f.dp == null ? 4 : f.dp) + (f.unit ? " " + f.unit : "");

  // Liest die Eingaben, markiert richtig/falsch. Rückgabe: true/false, null = nichts eingegeben
  function readAnswer(task, root) {
    if (task.mc) {
      const sel = root.querySelector("[data-mc] .sel");
      return { mc: sel ? +sel.dataset.i : null };
    }
    return { vals: task.fields.map((f, i) => root.querySelector(`[data-f="${i}"] input`).value) };
  }
  function grade(task, ans) {
    if (task.mc) return { ok: ans.mc === task.mc.correct, per: [] };
    const vals = ans.vals.map(parseNumber);
    let per;
    if (task.unordered) {
      const want = task.fields.map((f) => f.ans).sort((a, b) => a - b);
      const got = vals.slice().sort((a, b) => a - b);
      const allOk = want.every((w, i) => Math.abs(got[i] - w) <= tolFor(task.fields[i]));
      per = vals.map((v) => allOk || task.fields.some((f) => Math.abs(v - f.ans) <= tolFor(f)));
    } else {
      per = task.fields.map((f, i) => Math.abs(vals[i] - f.ans) <= tolFor(f));
    }
    return { ok: per.every(Boolean), per };
  }
  function evaluate(task, root, prefix, giveUp) {
    const ans = readAnswer(task, root);
    const empty = task.mc ? ans.mc == null : ans.vals.some((v) => isNaN(parseNumber(v)));
    if (empty && !giveUp) return null;
    const g = grade(task, ans);
    showMarks(task, root, ans, g, giveUp);
    return giveUp ? false : g.ok;
  }
  function showMarks(task, root, ans, g, giveUp) {
    if (task.mc) {
      root.querySelectorAll("[data-mc] button").forEach((b) => {
        const i = +b.dataset.i;
        b.disabled = true;
        if (i === task.mc.correct) b.classList.add("ok");
        else if (i === ans.mc) b.classList.add("no");
      });
      return;
    }
    task.fields.forEach((f, i) => {
      const el = root.querySelector(`[data-f="${i}"]`);
      el.querySelector("input").readOnly = true;
      const ok = !giveUp && g.per[i];
      el.classList.add(ok ? "ok" : "no");
      if (!ok) el.insertAdjacentHTML("beforeend", `<span class="sol">richtig: ${fmtAns(f)}</span>`);
    });
  }

  /* ================= Prüfungssimulation ================= */
  const noteFor = (p) => (p >= 92 ? 1 : p >= 81 ? 2 : p >= 67 ? 3 : p >= 50 ? 4 : p >= 30 ? 5 : 6);
  // Fächer können die Simulation anpassen: exam = { counts, secPerTask, grade: false }
  const examCfg = (s) => Object.assign({ counts: [8, 12, 20], secPerTask: 240, grade: true }, s.exam || {});
  const graded = (s) => examCfg(s).grade;
  const examName = (s) => (graded(s) ? "Prüfung" : "Test");
  const verdict = (p) =>
    p >= 85 ? "Sehr gut vorbereitet" : p >= 70 ? "Gut vorbereitet" : p >= 50 ? "Solide – weiter üben" : "Noch viel üben";
  const mmss = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  function renderExam(s) {
    setCrumbs([s.name, examName(s) + " simulieren"]);
    if (exam && exam.sid === s.id && !exam.done) return examQuestion(s);
    if (exam && exam.sid === s.id && exam.done) return examResult(s);
    const cfg = examCfg(s);
    const sel = new Set(s.topics.map((t) => t.id));
    let count = cfg.counts[1];
    let limit = !cfg.grade; // Einstellungstests laufen immer auf Zeit
    const mins = (n) => Math.round((n * cfg.secPerTask) / 60);
    view.innerHTML = `
      <section class="hero">
        <span class="eyebrow">${graded(s) ? "Prüfungssimulation" : "Testsimulation"}</span>
        <h1>${graded(s) ? "Probeprüfung" : "Probetest"} ${esc(s.name)}</h1>
        <p>${graded(s)
          ? "Du bekommst gemischte Aufgaben ohne Rückmeldung zwischendurch. Am Ende siehst du deine Note und alle Lösungswege. Leg Taschenrechner, Stift und Papier bereit."
          : "Gemischte Aufgaben aus allen Bereichen, wie im echten Einstellungstest. Nur Stift und Papier – kein Taschenrechner. Ist die Zeit abgelaufen, wird automatisch abgegeben."}</p>
      </section>
      <section class="sheet stack">
        <span class="eyebrow">Anzahl Aufgaben</span>
        <div class="chips" id="count">${cfg.counts.map((n) => `<button class="chip" aria-pressed="${n === count}" data-n="${n}">${n} Aufgaben · ${graded(s) ? "ca. " : ""}${mins(n)} Min.</button>`).join("")}</div>
        <span class="eyebrow" style="margin-top:8px">Zeit</span>
        <div class="chips" id="limit"><button class="chip" aria-pressed="${limit}" data-l="1">Mit Zeitlimit</button><button class="chip" aria-pressed="${!limit}" data-l="0">Ohne Zeitlimit</button></div>
        <span class="eyebrow" style="margin-top:8px">Themen</span>
        <div class="chips" id="tsel">${s.topics.map((t) => `<button class="chip" aria-pressed="true" data-t="${t.id}">${esc(t.title)}</button>`).join("")}</div>
        <div class="row" style="margin-top:8px"><button class="btn primary" id="start">${examName(s)} starten</button></div>
      </section>
      ${store.exams.filter((e) => e.sid === s.id).length ? `
      <section class="sheet stack">
        <span class="eyebrow">Bisherige Durchgänge</span>
        <div class="tbl"><table><tr><th>Datum</th><th>Aufgaben</th><th>Ergebnis</th>${graded(s) ? "<th>Note</th>" : ""}</tr>
        ${store.exams.filter((e) => e.sid === s.id).slice(-8).reverse().map((e) => `<tr><td>${esc(e.date)}</td><td>${e.n}</td><td>${e.pct} %</td>${graded(s) ? `<td>${e.grade}</td>` : ""}</tr>`).join("")}
        </table></div>
      </section>` : ""}`;
    view.querySelectorAll("#limit .chip").forEach((b) =>
      b.addEventListener("click", () => {
        limit = b.dataset.l === "1";
        view.querySelectorAll("#limit .chip").forEach((x) => x.setAttribute("aria-pressed", x === b));
      })
    );
    view.querySelectorAll("#count .chip").forEach((b) =>
      b.addEventListener("click", () => {
        count = +b.dataset.n;
        view.querySelectorAll("#count .chip").forEach((x) => x.setAttribute("aria-pressed", x === b));
      })
    );
    view.querySelectorAll("#tsel .chip").forEach((b) =>
      b.addEventListener("click", () => {
        const on = b.getAttribute("aria-pressed") !== "true";
        if (!on && sel.size === 1) return;
        on ? sel.add(b.dataset.t) : sel.delete(b.dataset.t);
        b.setAttribute("aria-pressed", on);
      })
    );
    $("#start").addEventListener("click", () => {
      const ts = s.topics.filter((t) => sel.has(t.id));
      // Themen möglichst gleichmäßig verteilen
      let pool = [];
      while (pool.length < count) pool = pool.concat(shuffle(ts));
      const items = pool.slice(0, count).map((t) => ({ topic: t, task: pick(t.gens)(), ans: null }));
      exam = { sid: s.id, items, i: 0, start: Date.now(), done: false, limit: limit ? count * cfg.secPerTask : 0 };
      examQuestion(s);
    });
  }

  let timer = null;
  function examQuestion(s) {
    clearInterval(timer);
    const it = exam.items[exam.i];
    const n = exam.items.length;
    view.innerHTML = `
      <article class="sheet task" id="exam-task">
        <div class="task-head">
          <span class="eyebrow">Aufgabe ${exam.i + 1} von ${n}</span>
          <div class="session"><div class="dots">${exam.items.map((x, k) => `<i class="${k === exam.i ? "cur" : answered(x) ? "ok" : ""}"></i>`).join("")}</div><span id="clock"></span></div>
        </div>
        <div class="task-q">${it.task.q}</div>
        ${it.task.fig || ""}
        ${answerHtml(it.task, "e", it.ans)}
        <div class="row">
          <button class="btn" id="prev" ${exam.i === 0 ? "disabled" : ""}>Zurück</button>
          ${exam.i < n - 1 ? `<button class="btn primary" id="nextq">Weiter</button>` : ""}
          <span style="flex:1"></span>
          <span class="confirm" id="submit-box"><button class="btn ${exam.i === n - 1 ? "primary" : ""}" id="submit">Abgeben</button></span>
        </div>
      </article>
      <p class="note">Leere Felder zählen als falsch. Du kannst mit „Zurück“ Antworten ändern, bis du abgibst.${exam.limit ? " Ist die Zeit um, wird automatisch abgegeben." : ""}</p>`;
    const root = $("#exam-task");
    bindMc(root);
    const store_ = () => (it.ans = readAnswer(it.task, root));
    const move = (d) => { store_(); exam.i += d; examQuestion(s); };
    $("#prev").addEventListener("click", () => move(-1));
    $("#nextq")?.addEventListener("click", () => move(1));
    root.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.tagName === "INPUT" && exam.i < n - 1) { e.preventDefault(); move(1); }
    });
    $("#submit").addEventListener("click", () => {
      store_();
      const open = exam.items.filter((x) => !answered(x)).length;
      $("#submit-box").innerHTML = `<span class="muted">${open ? `${open} ${open === 1 ? "Aufgabe ist" : "Aufgaben sind"} noch offen. ` : ""}Wirklich abgeben?</span>
        <button class="btn" id="no">Nein</button><button class="btn primary" id="yes">Ja, abgeben</button>`;
      $("#no").addEventListener("click", () => examQuestion(s));
      $("#yes").addEventListener("click", () => finishExam(s));
    });
    const tick = () => {
      const sec = Math.floor((Date.now() - exam.start) / 1000);
      const c = $("#clock");
      if (!exam.limit) {
        if (c) c.textContent = mmss(sec);
        return;
      }
      const left = exam.limit - sec;
      if (left <= 0) {
        store_();
        exam.timeUp = true;
        return finishExam(s);
      }
      if (c) {
        c.textContent = "noch " + mmss(left);
        c.classList.toggle("urgent", left <= 60);
      }
    };
    tick();
    timer = setInterval(tick, 1000);
    const first = root.querySelector("input");
    if (first && window.matchMedia("(hover: hover)").matches) first.focus();
  }
  const answered = (x) => !!x.ans && (x.task.mc ? x.ans.mc != null : x.ans.vals.some((v) => String(v).trim() !== ""));

  function finishExam(s) {
    clearInterval(timer);
    exam.done = true;
    exam.secs = Math.floor((Date.now() - exam.start) / 1000);
    let pts = 0;
    for (const it of exam.items) {
      const ans = it.ans || (it.task.mc ? { mc: null } : { vals: it.task.fields.map(() => "") });
      it.ans = ans;
      it.res = grade(it.task, ans);
      if (it.res.ok) pts++;
      record(s.id, it.topic.id, it.res.ok);
    }
    exam.pts = pts;
    exam.pct = Math.round((pts / exam.items.length) * 100);
    exam.grade = noteFor(exam.pct);
    store.exams.push({ sid: s.id, date: new Date().toLocaleDateString("de-DE"), n: exam.items.length, pct: exam.pct, grade: graded(s) ? exam.grade : null });
    save();
    examResult(s);
  }

  function examResult(s) {
    const e = exam;
    const byTopic = {};
    e.items.forEach((it) => {
      const b = (byTopic[it.topic.title] = byTopic[it.topic.title] || [0, 0]);
      b[1]++;
      if (it.res.ok) b[0]++;
    });
    const weak = Object.entries(byTopic).filter(([, [c, n]]) => c < n).map(([t]) => t);
    view.innerHTML = `
      <section class="sheet result-grade">
        ${graded(s) ? `<div class="grade" aria-label="Note ${e.grade}">${e.grade}</div>` : `<div class="grade pct" aria-label="${e.pct} Prozent">${e.pct}<small>%</small></div>`}
        <div class="stack" style="gap:4px;flex:1;min-width:240px">
          <span class="eyebrow">Ergebnis ${graded(s) ? "der Probeprüfung" : "des Probetests"}${e.timeUp ? " · Zeit abgelaufen" : ""}</span>
          <h1>${e.pts} von ${e.items.length} richtig${graded(s) ? ` · ${e.pct} %` : ` · ${verdict(e.pct)}`}</h1>
          <span class="muted">Bearbeitungszeit ${Math.floor(e.secs / 60)} Min. ${e.secs % 60} Sek.${graded(s)
            ? " · Note als Richtwert (≥ 92 % → 1, ≥ 81 % → 2, ≥ 67 % → 3, ≥ 50 % → 4, ≥ 30 % → 5)"
            : " · In echten Einstellungstests wird meist mit anderen Bewerbern verglichen. Ziel: 70 % und mehr."}</span>
        </div>
      </section>
      ${weak.length ? `<section class="sheet stack"><span class="eyebrow">Das solltest du wiederholen</span>
        <div class="chips">${weak.map((t) => {
          const topic = s.topics.find((x) => x.title === t);
          return `<button class="chip" data-go="${s.id}.${topic.id}">${esc(t)}</button>`;
        }).join("")}</div></section>` : ""}
      <section class="stack">
        <h2>Alle Aufgaben mit Lösung</h2>
        <div class="review">
          ${e.items.map((it, k) => `
            <details ${it.res.ok ? "" : "open"}>
              <summary><span class="pill ${it.res.ok ? "good" : "bad"}">${it.res.ok ? "richtig" : "falsch"}</span> Aufgabe ${k + 1} · ${esc(it.topic.title)}</summary>
              <div class="body" data-k="${k}">
                <div class="task-q">${it.task.q}</div>
                ${it.task.fig || ""}
                ${answerHtml(it.task, "r" + k + "_", it.ans)}
                <ol class="steps">${it.task.steps.map((x) => `<li>${x}</li>`).join("")}</ol>
              </div>
            </details>`).join("")}
        </div>
      </section>
      <div class="row"><button class="btn primary" id="again">${graded(s) ? "Neue Probeprüfung" : "Neuer Probetest"}</button><button class="btn" data-go="${s.id}">Zur Themenübersicht</button></div>`;
    e.items.forEach((it, k) => {
      const root = view.querySelector(`[data-k="${k}"]`);
      showMarks(it.task, root, it.ans, it.res, false);
    });
    view.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));
    $("#again").addEventListener("click", () => { exam = null; renderExam(s); });
  }

  /* ================= Formelsammlung ================= */
  function renderFormulas(s) {
    setCrumbs([s.name, "Formelsammlung"]);
    view.innerHTML = `
      <section class="hero"><span class="eyebrow">Nachschlagen</span><h1>Formelsammlung ${esc(s.name)}</h1></section>
      <div class="sheet formulas">
        ${s.topics.map((t) => `<section>
          <h3 style="margin:0"><a href="#${s.id}.${t.id}">${esc(t.title)}</a></h3>
          ${t.formulas.map(([a, b]) => `<div class="fl"><span>${a}</span><code>${b}</code></div>`).join("")}
        </section>`).join("")}
      </div>`;
  }

  render();
})();
