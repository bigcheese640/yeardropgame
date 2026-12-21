const assert = require("assert");
const { EVENTS, score, pickDaily, dayEvents, dateOfDay, lastFreshDay, FROZEN } = require("./puzzles.js");

// The first 66 events back the frozen days 1-15: their order must never change.
const FIRST66 = "1405,1453,1492,1498,1517,1519,1521,1543,1588,1602,1607,1620,1666,1687,1755,1776";
assert.strictEqual(EVENTS.slice(0, 16).map((e) => e.year).join(), FIRST66, "first events were reordered");
assert(EVENTS.length >= 66, "events missing");

const seenEvent = new Set(), seenSrc = new Set();
EVENTS.forEach((e, i) => {
  const at = "#" + i + " " + e.event;
  assert(Number.isInteger(e.year) && e.year >= 1400 && e.year <= 2026, "bad year " + at);
  for (const f of ["event", "fact", "story", "src"]) assert(typeof e[f] === "string" && e[f].trim(), "missing " + f + " " + at);
  assert(!/\d{4}/.test(e.event), "4-digit number in event text " + at);
  assert(e.event.length <= 160, "event too long " + at);
  assert(/^https:\/\/en\.wikipedia\.org\/wiki\/[^#?\s]+$/.test(e.src), "bad src " + at);
  assert(!seenEvent.has(e.event), "duplicate event " + at);
  assert(!seenSrc.has(e.src), "duplicate src " + at);
  seenEvent.add(e.event);
  seenSrc.add(e.src);
});

// Frozen days match what went out before the archive existed.
assert.deepStrictEqual(dayEvents(1).map((e) => EVENTS.indexOf(e)), [39, 54, 43, 5, 33]);
assert.deepStrictEqual(dayEvents(15).map((e) => EVENTS.indexOf(e)), [49, 42, 54, 36, 38]);
assert.strictEqual(dateOfDay(1), "2026-12-07");

// Every day for 2 years: 5 distinct events, stable through the day.
const start = Date.UTC(2026, 11, 7);
for (let i = 0; i < 730; i++) {
  const d = new Date(start + i * 86400000);
  const p = pickDaily(d);
  assert.strictEqual(p.length, 5);
  assert(p.every(Boolean), "empty slot on day " + (i + 1));
  assert.strictEqual(new Set(p.map((x) => x.event)).size, 5, "dupes on day " + (i + 1));
  assert.deepStrictEqual(p, pickDaily(new Date(d.getTime() + 23 * 3600000)), "not stable");
}
// Fresh days never reuse an event shown after day 15.
const shown = new Set();
for (let n = FROZEN.length + 1; n <= lastFreshDay; n++) for (const e of dayEvents(n)) { assert(!shown.has(e), "repeat before pool ran out, day " + n); shown.add(e); }

assert.strictEqual(score(1900, 1900), 100);
assert.strictEqual(score(1850, 1900), 0);
assert.strictEqual(score(1000, 1900), 0);
let prev = 101;
for (let off = 0; off <= 60; off++) { const s = score(1900 + off, 1900); assert(s <= prev, "not monotonic"); prev = s; }
console.log("PASS (" + EVENTS.length + " events, fresh puzzles until " + dateOfDay(lastFreshDay) + ")");
