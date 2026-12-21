// Pure logic. Works as a browser global (YD, needs events.js loaded first) and as a node module.
(function (root) {
  const EVENTS = typeof module === "object" && module.exports ? require("./events.json") : root.YD_EVENTS;

  // score: 100 for exact, loses 2 per year off, floor 0
  const score = (guess, year) => Math.max(0, Math.round(100 - Math.abs(guess - year) * 2));

  // Days since 1970-01-01 (UTC) for a Date.
  const epochDay = (d) => Math.floor(d.getTime() / 86400000);
  const START = Date.UTC(2026, 11, 7) / 86400000;
  const dayNumber = (d) => epochDay(d) - START + 1;
  const dateOfDay = (n) => new Date((START + n - 1) * 86400000).toISOString().slice(0, 10);

  // Days 1-15 (7-21 Dec 2026) came from the old 66-event shuffle (14 and 15 were repeats).
  // Frozen here so their archive pages show what people actually played. Indexes into events.json.
  const FROZEN = [[39,54,43,5,33],[53,49,56,24,20],[9,26,36,44,7],[16,59,38,55,61],[18,50,58,27,17],[15,1,22,41,0],[6,11,63,60,2],[10,46,42,8,13],[3,65,28,34,35],[29,40,37,14,23],[12,32,62,48,52],[25,47,57,45,4],[21,31,51,30,19],[65,2,26,3,30],[49,42,54,36,38]];
  const used = new Set(FROZEN.flat());
  // After the frozen days, days take events in file order, 5 at a time. New batches are shuffled before they're appended.
  const POOL = EVENTS.map((_, i) => i).filter((i) => !used.has(i));

  function dayEvents(n) {
    if (n <= FROZEN.length) return FROZEN[Math.max(n, 1) - 1].map((i) => EVENTS[i]);
    const k = (n - FROZEN.length - 1) * 5;
    // shortcut: wraps round to the start of the pool if it runs out; the monthly job keeps it months ahead
    return [0, 1, 2, 3, 4].map((j) => EVENTS[POOL[(k + j) % POOL.length]]);
  }
  const pickDaily = (d) => dayEvents(dayNumber(d));
  // Last day number that still gets fresh (never-shown) events.
  const lastFreshDay = FROZEN.length + Math.floor(POOL.length / 5);

  const api = { EVENTS, score, pickDaily, dayEvents, dayNumber, dateOfDay, epochDay, lastFreshDay, FROZEN };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.YD = api;
})(this);
