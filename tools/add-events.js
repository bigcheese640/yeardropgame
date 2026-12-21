// Appends checked events to events.json: drops ones already there (same text or same src),
// shuffles the new ones so eras mix day to day, and never touches existing order.
// Usage: node tools/add-events.js batch1.json [batch2.json ...]
const fs = require("fs");
const path = require("path");
const file = path.join(__dirname, "..", "events.json");
const events = JSON.parse(fs.readFileSync(file, "utf8"));
const seen = new Set(events.flatMap((e) => [e.event, e.src]));
const fresh = [];
let skipped = 0;
for (const f of process.argv.slice(2)) {
  for (const e of JSON.parse(fs.readFileSync(f, "utf8"))) {
    if (seen.has(e.event) || seen.has(e.src)) { skipped++; continue; }
    seen.add(e.event); seen.add(e.src);
    fresh.push({ year: e.year, event: e.event, fact: e.fact, story: e.story, src: e.src });
  }
}
for (let i = fresh.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [fresh[i], fresh[j]] = [fresh[j], fresh[i]];
}
const all = events.concat(fresh);
fs.writeFileSync(file, "[\n" + all.map((e) => JSON.stringify(e)).join(",\n") + "\n]\n");
console.log(`added ${fresh.length}, skipped ${skipped} duplicates, total ${all.length}`);
