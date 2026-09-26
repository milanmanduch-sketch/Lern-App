// Baut eine einzelne HTML-Datei mit allen Skripten und Styles.
//   node tools/build.js [ziel.html]            → vollständige Datei (offline nutzbar, z. B. aufs Handy schicken)
//   node tools/build.js ziel.html --fragment   → ohne <html>/<head>/<body>-Gerüst (für Claude-Artifacts)
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const out = process.argv[2] || path.join(root, "dist", "pruefungstrainer.html");
const fragment = process.argv.includes("--fragment");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const index = read("index.html");
const body = index.split("<!-- BODY:START -->")[1].split("<!-- BODY:END -->")[0].trim();
const title = index.match(/<title>(.*?)<\/title>/)[1];
const fonts = index.match(/<link rel="stylesheet" href="(https:\/\/fonts[^"]+)">/)[1];
const scripts = [...index.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const js = scripts.map((s) => `<script>\n${read(s).replace(/<\/script/gi, "<\\/script")}\n</script>`).join("\n");

const head = `<title>${title}</title>
<link rel="stylesheet" href="${fonts}">
<style>
${read("css/style.css")}
</style>`;
const html = fragment
  ? `${head}\n${body}\n${js}\n`
  : `<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n${head}\n</head>\n<body>\n${body}\n${js}\n</body>\n</html>\n`;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`geschrieben: ${out} (${Math.round(html.length / 1024)} KB)`);
