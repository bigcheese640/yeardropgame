const assert = require("assert");
const { EVENTS, score, pickDaily } = require("./puzzles.js");
assert(EVENTS.length >= 60, "need >= 60 events, have " + EVENTS.length);
const seen = new Set();
for (const e of EVENTS) {
  assert(Number.isInteger(e.year) && e.year >= 1400 && e.year <= 2025, "bad year " + e.event);
  assert(e.event.trim() && e.fact.trim(), "empty text");
  assert(!(e.event + " " + e.fact).includes(String(e.year)) || !e.event.includes(String(e.year)), "year in event");
  assert(!e.event.includes(String(e.year)), "year leaked: " + e.event);
  assert(!seen.has(e.event), "duplicate " + e.event);
  seen.add(e.event);
}
const start = Date.UTC(2026, 11, 7);
for (let i = 0; i < 365; i++) {
  const d = new Date(start + i * 86400000);
  const p = pickDaily(d);
  assert.strictEqual(p.length, 5);
  assert.strictEqual(new Set(p.map((x) => x.event)).size, 5, "dupes on day " + i);
  assert.deepStrictEqual(p, pickDaily(new Date(d.getTime() + 3600000)), "not stable");
}
assert.strictEqual(score(1900, 1900), 100);
assert.strictEqual(score(1850, 1900), 0);
assert.strictEqual(score(1000, 1900), 0);
let prev = 101;
for (let off = 0; off <= 60; off++) { const s = score(1900 + off, 1900); assert(s <= prev, "not monotonic"); prev = s; }
console.log("PASS (" + EVENTS.length + " events)");
