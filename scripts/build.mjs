// Builds the static pages. Run: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// A returning visitor must get the styles and scripts that match this HTML.
function asset(name) {
  const path = "assets/" + name;
  const version = createHash("sha256").update(readFileSync(join(root, path))).digest("hex").slice(0, 12);
  return path + "?v=" + version;
}

const supportEmail = read("assets/config.js").match(/ROADMAP_SUPPORT_EMAIL\s*=\s*"([^"]+)"/)?.[1];
if (!supportEmail || !/^[\w.+-]+@[\w.-]+$/.test(supportEmail)) throw new Error("Missing support address");

function inline(s) {
  return esc(s)
    .replace(/\{\{SUPPORT_EMAIL\}\}/g, '<span data-support></span>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>');
}

function md(src) {
  const out = []; let list = false; let title = ""; let meta = "";
  for (const line of src.split("\n")) {
    const t = line.trim();
    if (list && !t.startsWith("- ")) { out.push("</ul>"); list = false; }
    if (!t) continue;
    if (t.startsWith("# ")) title = t.slice(2);
    else if (/^Effective /.test(t) && !meta) meta = t;
    else if (t.startsWith("## ")) out.push(`<h2>${inline(t.slice(3))}</h2>`);
    else if (t.startsWith("- ")) { if (!list) { out.push("<ul>"); list = true; } out.push(`<li>${inline(t.slice(2))}</li>`); }
    else out.push(`<p>${inline(t)}</p>`);
  }
  if (list) out.push("</ul>");
  return { title, meta, html: out.join("\n") };
}

const NAV = [["#how", "The app"], ["#pricing", "Pricing"], ["#faq", "FAQ"], ["support/", "Support"]];

function page({ depth, title, description, body, path = "" }) {
  const up = depth ? "../".repeat(depth) : "./";
  const home = up;
  const links = NAV.map(([h, l]) => `<li><a href="${home}${h}">${l}</a></li>`).join("");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">${depth===0 ? '\n<meta name="google-site-verification" content="rUsW-XfMSuAioQAGf4d-FiC2ROlVFPWSSy-ULArb_Bk">' : ''}
<link rel="canonical" href="https://carboy285.github.io/roadmap-site/${path}">
<meta name="theme-color" content="#fbfbfd" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:image" content="https://carboy285.github.io/roadmap-site/${asset("icon-512.png")}">
<meta name="twitter:card" content="summary">
<link rel="icon" type="image/png" href="${up}${asset("favicon.png")}">
<link rel="apple-touch-icon" href="${up}${asset("apple-touch-icon.png")}">
<link rel="stylesheet" href="${up}${asset("site.css")}">
${depth===0 ? '<link rel="preload" as="image" href="assets/alpenglow.webp">' : ''}
</head>
<body class="${depth === 0 ? "landing" : "document"}">
<nav class="nav" aria-label="Main">
  <div class="wrap">
    <a class="brand" href="${home}"><img src="${up}${asset("icon-192.png")}" width="38" height="38" alt="">Roadmap</a>
    <ul id="links">${links}</ul>
    <a class="btn" href="${home}#access">Get early access <span aria-hidden="true">↗</span></a>
    <button class="menu" aria-expanded="false" aria-controls="links" aria-label="Menu"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M2 8h20M2 16h20"/></svg></button>
  </div>
</nav>
<main>
${body.replaceAll('<span data-support></span>', `<a href="mailto:${supportEmail}">${supportEmail}</a>`).replace(/(href|src)="(?!https?:|#|\.\.\/|\.\/|mailto:)/g, `$1="${depth ? up : ""}`)}
</main>
<footer>
  <div class="wrap">
    <span>© 2026 Roadmap. Not affiliated with or endorsed by Apple, Google, Instructure or your school. Apple, Apple Watch, iPhone, App Store and Apple Intelligence are trademarks of Apple Inc. Google and Google Classroom are trademarks of Google LLC. Canvas is a trademark of Instructure, Inc.</span>
    <nav aria-label="Footer"><a href="${up}privacy/">Privacy</a><a href="${up}terms/">Terms</a><a href="${up}eula/">License</a><a href="${up}licenses/">Open source</a><a href="${up}support/">Support</a></nav>
  </div>
</footer>
<script src="${up}${asset("site.js")}" defer></script>
</body>
</html>
`;
}

function write(rel, html) {
  const f = join(root, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
}

const DESC = "Turn a photo or PDF of an assignment into a step-by-step study plan. Roadmap blocks distractions, fits homework around practice, and is free to start on iPhone and iPad.";
write("index.html", page({ depth: 0, title: "Roadmap: Student Planner — Homework Planner and Focus Timer", description: DESC, body: read("content/home.html") }));

for (const [slug, desc] of [["privacy", "How Roadmap collects, uses and protects your information."], ["terms", "The terms for using Roadmap."], ["eula", "The license agreement for the Roadmap app."], ["licenses", "Open-source software and AI models used by Roadmap."]]) {
  const d = md(read(`content/${slug}.md`));
  const site = slug === "privacy" ? `<h2>This website</h2><p>This website sets no cookies and uses no analytics or advertising trackers. It is hosted on GitHub Pages, which, like any web host, receives your IP address and basic request details in its server logs under <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">GitHub’s privacy statement</a>. We don’t receive or use that information.</p>` : "";
  const body = `<article class="wrap doc"><nav class="toc" aria-label="Policies">${[["privacy", "Privacy"], ["terms", "Terms"], ["eula", "License"], ["licenses", "Open source"], ["support", "Support"]].map(([s, l]) => `<a href="../${s}/"${s === slug ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav><h1>${esc(d.title)}</h1>${d.meta ? `<p class="meta">${esc(d.meta)}</p>` : '<p class="meta"></p>'}\n${d.html}${site}</article>`;
  write(`${slug}/index.html`, page({ depth: 1, path: `${slug}/`, title: `${d.title} · Roadmap`, description: desc, body }));
}

const sup = `<article class="wrap doc"><nav class="toc" aria-label="Policies">${[["privacy", "Privacy"], ["terms", "Terms"], ["eula", "License"], ["licenses", "Open source"], ["support", "Support"]].map(([s, l]) => `<a href="../${s}/"${s === "support" ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>${read("content/support.html")}</article>`;
write("support/index.html", page({ depth: 1, path: "support/", title: "Support · Roadmap", description: "Get help with Roadmap for iPhone.", body: sup }));
{
  const t = read("content/eula.md").split("\n").map((l) => l.replace(/^#{1,2} /, "").replace(/\*\*(.+?)\*\*/g, "$1")).join("\n");
  write("eula.txt", t.replaceAll("{{SUPPORT_EMAIL}}", supportEmail).replace(/^License Agreement\n/, "LICENSE AGREEMENT\n"));
}
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", "privacy/", "terms/", "eula/", "licenses/", "support/"].map((p) => `<url><loc>https://carboy285.github.io/roadmap-site/${p}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", "User-agent: *\nAllow: /\nSitemap: https://carboy285.github.io/roadmap-site/sitemap.xml\n");
console.log("built");
