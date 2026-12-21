(function () {
  const $ = (id) => document.getElementById(id);
  const { score, dayEvents, dayNumber, dateOfDay } = YD;
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const todayN = dayNumber(today);
  // ?day=N replays a past puzzle from the archive. Only past days: no peeking ahead.
  const asked = Number(new URLSearchParams(location.search).get("day"));
  const archive = Number.isInteger(asked) && asked >= 1 && asked < todayN;
  const dn = archive ? asked : todayN;
  const key = dateOfDay(dn);
  const events = dayEvents(dn);
  const MAX = 2026;
  const sq = (off) => (off <= 2 ? "🟩" : off <= 10 ? "🟨" : off <= 25 ? "🟧" : "⬛");
  const label = "Year Drop #" + dn + (archive ? " (archive)" : "");

  const load = (k) => { try { return JSON.parse(localStorage.getItem(k) || "{}"); } catch (e) { return {}; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  // Archive plays are kept apart so they never touch the daily streak.
  const ARCH = "yeardrop-archive";

  let i = 0, results = [];
  $("daynum").textContent = label;

  function show() {
    $("progress").textContent = "Event " + (i + 1) + " of 5";
    $("event").textContent = events[i].event;
    $("reveal").hidden = true;
    $("guessbtn").hidden = false;
    $("num").disabled = $("slider").disabled = false;
    $("num").value = $("slider").value = 1800;
  }

  function clamp(v) { return Math.min(MAX, Math.max(1400, Math.round(Number(v)) || 1800)); }
  $("slider").oninput = () => ($("num").value = $("slider").value);
  $("num").oninput = () => { const v = Number($("num").value); if (v >= 1400 && v <= MAX) $("slider").value = v; };
  $("num").onkeydown = (e) => { if (e.key === "Enter") $("guessbtn").click(); };

  $("guessbtn").onclick = () => {
    const g = clamp($("num").value), ev = events[i];
    const pts = score(g, ev.year);
    results.push({ guess: g, year: ev.year, pts });
    $("result").textContent = "Answer: " + ev.year + " (you said " + g + ") · " + pts + " pts";
    $("fact").textContent = ev.fact;
    $("more").href = ev.src || "#";
    $("more").hidden = !ev.src;
    $("guessbtn").hidden = true;
    $("num").disabled = $("slider").disabled = true;
    $("reveal").hidden = false;
    $("nextbtn").textContent = i === 4 ? "See results" : "Next";
    $("nextbtn").focus();
  };

  $("nextbtn").onclick = () => {
    if (i < 4) { i++; show(); return; }
    const total = results.reduce((a, r) => a + r.pts, 0);
    if (archive) {
      const a = load(ARCH);
      a[dn] = { results, total };
      save(ARCH, a);
    } else {
      const s = load("yeardrop");
      const y = dateOfDay(dn - 1);
      const streak = s.last === y ? (s.streak || 0) + 1 : 1;
      save("yeardrop", { last: key, streak, best: Math.max(s.best || 0, total), day: key, results, total });
    }
    end();
  };

  function end() {
    const s = archive ? load(ARCH)[dn] : load("yeardrop");
    const rs = s.results, total = s.total;
    $("play").hidden = true;
    $("end").hidden = false;
    $("total").textContent = label + ": " + total + "/500";
    $("squares").textContent = rs.map((r) => sq(Math.abs(r.guess - r.year))).join("");
    $("answers").href = "/archive/" + dn + ".html";
    $("answers").hidden = !archive;
    $("today-only").hidden = archive;
    if (!archive) $("stats").textContent = "Streak: " + s.streak + " · Best: " + s.best;
    $("sharebtn").onclick = () => {
      const url = location.origin + "/" + (archive ? "?day=" + dn : "");
      const text = label + " — " + total + "/500\n" + $("squares").textContent + "\n" + url;
      const done = () => ($("shared").textContent = "Copied!");
      const fail = () => ($("shared").textContent = text);
      try { navigator.clipboard.writeText(text).then(done, fail); } catch (e) { fail(); }
    };
    if (archive) return;
    const tick = () => {
      const t = Date.now(), left = 86400000 - (t % 86400000);
      const p = (n) => String(Math.floor(n)).padStart(2, "0");
      $("countdown").textContent = p(left / 3600000) + ":" + p((left / 60000) % 60) + ":" + p((left / 1000) % 60);
    };
    tick();
    setInterval(tick, 1000);
  }

  const done = archive ? load(ARCH)[dn] : load("yeardrop").day === key && load("yeardrop");
  if (done && done.results) end();
  else { $("play").hidden = false; show(); }
})();
