// Fact-check helper: for each event in a JSON file, fetch its Wikipedia article (src)
// and print the sentences that mention the claimed year. A human/agent reads the report
// and drops any event the sentences don't back up.
// Usage: node tools/verify.js <events.json> [fromIndex] > report.txt
const fs = require("fs");
const file = process.argv[2];
const from = Number(process.argv[3] || 0);
const events = JSON.parse(fs.readFileSync(file, "utf8"));
const UA = "YearDrop-factcheck/1.0";

async function article(src) {
  const m = /^https:\/\/en\.wikipedia\.org\/wiki\/([^#?]+)$/.exec(src || "");
  if (!m) return { err: "src is not an en.wikipedia.org/wiki/ link" };
  const url = "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&titles=" + m[1];
  // Wikipedia throttles busy callers (429) on the API: back off, then fall back to the raw page.
  for (let tries = 0; tries < 3; tries++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA } });
      if (r.status === 429) { await new Promise((s) => setTimeout(s, 4000 * 2 ** tries)); continue; }
      const page = Object.values((await r.json()).query.pages)[0];
      if (page.missing !== undefined) return { err: "no such article" };
      return { text: page.extract || "" };
    } catch (e) { await new Promise((s) => setTimeout(s, 1500)); }
  }
  return raw(decodeURIComponent(m[1]), 0);
}

// Raw wikitext, crudely cleaned to plain-ish sentences. Follows one redirect.
async function raw(title, hops) {
  try {
    const r = await fetch("https://en.wikipedia.org/w/index.php?action=raw&title=" + encodeURIComponent(title), { headers: { "User-Agent": UA } });
    if (r.status === 404) return { err: "no such article" };
    if (!r.ok) return { err: "fetch failed (" + r.status + ")" };
    const t = await r.text();
    const redir = /^#REDIRECT\s*\[\[([^\]|#]+)/i.exec(t);
    if (redir && hops < 1) return raw(redir[1], hops + 1);
    const text = t.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/'{2,}/g, "").replace(/\{\{|\}\}|\|/g, " ");
    return { text };
  } catch (e) { return { err: "fetch failed" }; }
}

(async () => {
  let bad = 0;
  for (let i = from; i < events.length; i++) {
    const e = events[i];
    const a = await article(e.src);
    await new Promise((s) => setTimeout(s, 250));
    const y = String(e.year);
    let lines;
    if (a.err) lines = ["!! " + a.err];
    else {
      const hits = a.text.split(/(?<=[.!?])\s+/).filter((s) => s.includes(y));
      lines = hits.length ? hits.slice(0, 3).map((s) => "   " + s.replace(/\s+/g, " ").slice(0, 220)) : ["!! year " + y + " not in article"];
      // Every number in fact/story must appear in the article too (commas ignored), or it was written from memory.
      const plain = (s) => s.replace(/(\d),(\d{3})/g, "$1$2");
      const body = plain(a.text);
      const missing = [...new Set(plain(e.fact + " " + e.story).match(/\d+(\.\d+)?/g) || [])].filter((n) => !new RegExp("(^|[^\\d.])" + n.replace(".", "\\.") + "(\\D|$)").test(body));
      if (missing.length) lines.unshift("!! number(s) not in article: " + missing.join(", "));
    }
    if (lines[0].startsWith("!!")) bad++;
    console.log("#" + i + " [" + y + "] " + e.event + "\n" + lines.join("\n"));
  }
  const summary = "checked " + (events.length - from) + ", flagged " + bad;
  console.log(summary);
  console.error(summary);
})();
