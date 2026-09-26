// Prüft alle Aufgaben-Generatoren: node tools/check-generators.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const ctx = { window: {}, console, Math, Number };
ctx.window = ctx;
vm.createContext(ctx);
const root = path.join(__dirname, "..", "js");
const files = ["core.js", ...fs.readdirSync(path.join(root, "faecher")).map((f) => "faecher/" + f)];
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });

let problems = 0, total = 0;
for (const subject of ctx.LernApp.subjects) {
  for (const topic of subject.topics) {
    topic.gens.forEach((gen, gi) => {
      for (let i = 0; i < 400; i++) {
        total++;
        const t = gen();
        const text = [t.q, t.hint, ...(t.steps || []), ...(t.fields || []).map((f) => f.label)].join(" ");
        const bad =
          /NaN|undefined|Infinity|\[object/.test(text) ||
          (!t.mc && !(t.fields && t.fields.length)) ||
          (t.fields || []).some((f) => typeof f.ans !== "number" || !isFinite(f.ans)) ||
          (t.mc && !(t.mc.correct >= 0 && t.mc.correct < t.mc.options.length)) ||
          (t.mc && new Set(t.mc.options).size !== t.mc.options.length);
        if (bad) {
          problems++;
          if (problems < 15) console.log(`✗ ${subject.id}/${topic.id} #${gi}:`, JSON.stringify(t).slice(0, 300));
          break;
        }
      }
    });
  }
}
console.log(`${total} Aufgaben erzeugt, ${problems} Probleme.`);
process.exit(problems ? 1 : 0);
