// Builds everything generated from events.json: events.js (game data), archive pages for every
// past day, about/privacy pages, yesterday's answers on the home page, and sitemap.xml.
// Run: node build.js   (BUILD_DATE=2027-01-15 node build.js to pretend it's another day)
const fs = require("fs");
const { EVENTS, dayEvents, dayNumber, dateOfDay } = require("./puzzles.js");

const SITE = "https://yeardropgame.com";
const now = process.env.BUILD_DATE ? new Date(process.env.BUILD_DATE + "T00:00:00Z") : new Date();
const todayN = dayNumber(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const longDate = (n) => new Date(dateOfDay(n) + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function page(path, title, desc, body) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/style.css">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2334557134536052" crossorigin="anonymous"></script>
<script data-goatcounter="https://yeardrop.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
</head>
<body>
<main>
  <header>
    <p class="logo"><span class="logo-laurels" aria-hidden="true"></span><a href="/">Year Drop</a></p>
    <nav><a href="/">Today</a> · <a href="/archive/"${path.startsWith("/archive/") ? ' aria-current="page"' : ""}>Past puzzles</a> · <a href="/about.html"${path === "/about.html" ? ' aria-current="page"' : ""}>About</a></nav>
    <span class="header-ornament" aria-hidden="true"></span>
  </header>
  <article class="content">
${body}
  </article>
  <footer>A new puzzle every day · Made by HearthPine · <a href="https://www.youtube.com/@SmallMistakesBigHistory" target="_blank" rel="noopener">More history on YouTube</a><br><a href="/archive/">Past puzzles</a> · <a href="/about.html">About</a> · <a href="/privacy.html">Privacy</a></footer>
</main>
</body>
</html>
`;
}

const eventBlock = (e, h) => `<section class="answer">
  <${h}>${esc(e.event)}</${h}>
  <p class="year">${e.year}</p>
  <p>${esc(e.fact)}</p>
  ${e.story ? `<p>${esc(e.story)}</p>` : ""}
  ${e.src ? `<p class="src">Source: <a href="${esc(e.src)}" target="_blank" rel="noopener">Wikipedia</a></p>` : ""}
</section>`;

const files = {};

// Game data: only what the game needs, to keep the download small.
files["events.js"] = "var YD_EVENTS = " + JSON.stringify(EVENTS.map(({ year, event, fact, src }) => ({ year, event, fact, src }))) + ";\n";

// One page per past day. Today's puzzle and future ones are never published.
const past = [];
for (let n = 1; n < todayN; n++) past.push(n);
for (const n of past) {
  const evs = dayEvents(n);
  const nav = [n > 1 ? `<a href="/archive/${n - 1}.html">← #${n - 1}</a>` : "", `<a href="/archive/">All puzzles</a>`, n + 1 < todayN ? `<a href="/archive/${n + 1}.html">#${n + 1} →</a>` : `<a href="/">Today's puzzle →</a>`].filter(Boolean).join(" · ");
  files[`archive/${n}.html`] = page(`/archive/${n}.html`, `Year Drop #${n} answers (${longDate(n)})`,
    `The five events, answers and stories from Year Drop #${n}: ${evs.map((e) => e.event).join(" ").slice(0, 120)}...`,
    `    <h1>Year Drop #${n}</h1>
    <p class="muted">${longDate(n)}</p>
    <p>Haven't played this one yet? <a class="btn" href="/?day=${n}">Play #${n} now</a></p>
    <p>Spoilers below: the five events from this puzzle, with the answers and the story behind each one.</p>
${evs.map((e) => eventBlock(e, "h2")).join("\n")}
    <p class="pager">${nav}</p>`);
}

// Past puzzles grouped by month, newest month open, so the page never becomes one endless list.
const months = new Map();
for (const n of past.slice().reverse()) {
  const m = dateOfDay(n).slice(0, 7);
  if (!months.has(m)) months.set(m, []);
  months.get(m).push(n);
}
const monthName = (m) => new Date(m + "-15T12:00:00Z").toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const shortDate = (n) => new Date(dateOfDay(n) + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
files["archive/index.html"] = page("/archive/", "Year Drop past puzzles and answers",
  "Every past Year Drop puzzle: play it again or read the answers and the stories behind each event.",
  `    <h1>Past puzzles</h1>
    <p>Play one you missed (it won't affect your streak), or open the answers to read the story behind each event.</p>
${[...months].map(([m, days], i) => `    <details class="month"${i === 0 ? " open" : ""}>
      <summary>${monthName(m)} <span class="muted">(${days.length} puzzle${days.length > 1 ? "s" : ""})</span></summary>
      <ul class="days">
${days.map((n) => `        <li><strong>#${n}</strong> · ${shortDate(n)} · <a href="/?day=${n}">Play</a> · <a href="/archive/${n}.html">Answers</a><br><span class="muted">${dayEvents(n).map((e) => esc(e.event)).join(" · ")}</span></li>`).join("\n")}
      </ul>
    </details>`).join("\n")}`);

files["about.html"] = page("/about.html", "About Year Drop", "What Year Drop is, how the puzzles are made and how the facts are checked.",
  `    <h1>About Year Drop</h1>
    <p>Year Drop is a free daily history game. Each day you get five events, from the age of exploration to the present, and guess the year each one happened. It takes about two minutes, and you learn something every time.</p>
    <h2>Where the events come from</h2>
    <p>Every event is checked against its Wikipedia article before it goes into the game: the year in the puzzle has to match the date the article gives for that specific event. We skip anything whose date is disputed or only known roughly, and anything that's easy to mix up because of old calendar changes. Each answer links to its source so you can read more.</p>
    <p>The events cover the whole world and every kind of history: inventions, science, exploration, art, music, sport, food, disasters and plenty of famous mistakes and lucky accidents.</p>
    <h2>Scoring</h2>
    <p>Each event is worth up to 100 points. An exact guess gets 100, and every year you're out costs 2 points, down to 0 at 50 years off. The best possible day is 500. Your scores and streak are saved only on your own device.</p>
    <h2>Who makes it</h2>
    <p>Year Drop is made by HearthPine, who also runs the <a href="https://www.youtube.com/@SmallMistakesBigHistory" target="_blank" rel="noopener">Small Mistakes, Big History</a> YouTube channel: short videos about the blunders and accidents that changed history.</p>
    <p>Spotted a mistake in a puzzle? Leave a comment on any of the channel's videos and it'll get fixed.</p>
    <p><a href="/archive/">Browse past puzzles</a> or <a href="/">play today's</a>.</p>`);

files["privacy.html"] = page("/privacy.html", "Year Drop privacy policy", "How Year Drop handles your data.",
  `    <h1>Privacy</h1>
    <p>Last updated 21 December 2026.</p>
    <h2>Your scores</h2>
    <p>Your results, streak and best score are stored in your browser's local storage on your own device. They are never sent to us. Clearing your browser data removes them.</p>
    <h2>Visitor counts</h2>
    <p>We count visits with <a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noopener">GoatCounter</a>, which doesn't use cookies and doesn't track you across sites. It records things like which page was viewed, the referring site, browser type, screen size and country, but not who you are.</p>
    <h2>Advertising</h2>
    <p>This site uses Google AdSense to show ads. Third-party vendors, including Google, use cookies to serve ads based on your previous visits to this site and other websites. Google's use of advertising cookies lets it and its partners serve ads based on your visits to this and other sites.</p>
    <p>You can opt out of personalised advertising in <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google's Ads Settings</a>, and read <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">how Google uses information from sites that use its services</a>. Visitors in the UK and EEA are asked for consent before personalised ads are shown.</p>
    <h2>Links</h2>
    <p>Answers link to Wikipedia and the footer links to YouTube. Those sites have their own privacy policies.</p>`);

// Yesterday's answers on the home page: real text for readers and search engines.
let index = fs.readFileSync("index.html", "utf8");
const y = todayN - 1;
const yBlock = y >= 1
  ? `    <h2>Yesterday's answers (#${y})</h2>
${dayEvents(y).map((e) => `    <p><strong>${e.year}:</strong> ${esc(e.event)} ${esc(e.fact)}</p>`).join("\n")}
    <p><a href="/archive/${y}.html">Read the full stories from #${y}</a> · <a href="/archive/">All past puzzles</a></p>`
  : "";
index = index.replace(/<!-- YESTERDAY -->[\s\S]*<!-- \/YESTERDAY -->/, `<!-- YESTERDAY -->\n${yBlock}\n<!-- /YESTERDAY -->`);
files["index.html"] = index;

files["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["/", "/archive/", "/about.html", "/privacy.html", ...past.map((n) => `/archive/${n}.html`)].map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join("\n")}
</urlset>
`;

// Start clean so a page for a day that hasn't happened yet can never be left behind.
fs.rmSync("archive", { recursive: true, force: true });
fs.mkdirSync("archive");
for (const [f, txt] of Object.entries(files)) fs.writeFileSync(f, txt);
console.log(`built: ${past.length} archive pages, ${EVENTS.length} events, today is #${todayN}`);
