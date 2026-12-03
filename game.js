(function () {
  const $ = (id) => document.getElementById(id);
  const { score, pickDaily, dayNumber } = YD;
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dn = dayNumber(today);
  const key = today.toISOString().slice(0, 10);
  const events = pickDaily(today);
  const sq = (off) => (off <= 2 ? "🟩" : off <= 10 ? "🟨" : off <= 25 ? "🟧" : "⬛");

  const store = {
    get() { try { return JSON.parse(localStorage.getItem("yeardrop") || "{}"); } catch (e) { return {}; } },
    set(v) { try { localStorage.setItem("yeardrop", JSON.stringify(v)); } catch (e) {} },
  };

  let i = 0, results = [];
  $("daynum").textContent = dn < 1 ? "Preview (launches 7 Dec)" : "Year Drop #" + dn;

  function show() {
    $("progress").textContent = "Event " + (i + 1) + " of 5";
    $("event").textContent = events[i].event;
    $("reveal").hidden = true;
    $("guessbtn").hidden = false;
    $("num").disabled = $("slider").disabled = false;
    $("num").value = $("slider").value = 1800;
  }

  function clamp(v) { return Math.min(2025, Math.max(1400, Math.round(Number(v)) || 1800)); }
  $("slider").oninput = () => ($("num").value = $("slider").value);
  $("num").oninput = () => { const v = Number($("num").value); if (v >= 1400 && v <= 2025) $("slider").value = v; };
  $("num").onkeydown = (e) => { if (e.key === "Enter") $("guessbtn").click(); };

  $("guessbtn").onclick = () => {
    const g = clamp($("num").value), ev = events[i];
    const pts = score(g, ev.year);
    results.push({ guess: g, year: ev.year, pts });
    $("result").textContent = "Answer: " + ev.year + " (you said " + g + ") · " + pts + " pts";
    $("fact").textContent = ev.fact;
    $("guessbtn").hidden = true;
    $("num").disabled = $("slider").disabled = true;
    $("reveal").hidden = false;
    $("nextbtn").textContent = i === 4 ? "See results" : "Next";
    $("nextbtn").focus();
  };

  $("nextbtn").onclick = () => {
    if (i < 4) { i++; show(); return; }
    const s = store.get();
    const total = results.reduce((a, r) => a + r.pts, 0);
    const y = new Date(today.getTime() - 86400000).toISOString().slice(0, 10);
    const streak = s.last === y ? (s.streak || 0) + 1 : 1;
    store.set({ last: key, streak, best: Math.max(s.best || 0, total), day: key, results, total });
    end();
  };

  function end() {
    const s = store.get(), rs = s.results, total = s.total;
    $("play").hidden = true;
    $("end").hidden = false;
    $("total").textContent = "Year Drop #" + dn + ": " + total + "/500";
    $("squares").textContent = rs.map((r) => sq(Math.abs(r.guess - r.year))).join("");
    $("stats").textContent = "Streak: " + s.streak + " · Best: " + s.best;
    $("sharebtn").onclick = () => {
      const text = "Year Drop #" + dn + " — " + total + "/500\n" + $("squares").textContent + "\n" + location.href.split(/[?#]/)[0];
      const done = () => ($("shared").textContent = "Copied!");
      const fail = () => ($("shared").textContent = text);
      try { navigator.clipboard.writeText(text).then(done, fail); } catch (e) { fail(); }
    };
    const tick = () => {
      const t = Date.now(), left = 86400000 - (t % 86400000);
      const p = (n) => String(Math.floor(n)).padStart(2, "0");
      $("countdown").textContent = p(left / 3600000) + ":" + p((left / 60000) % 60) + ":" + p((left / 1000) % 60);
    };
    tick();
    setInterval(tick, 1000);
  }

  const saved = store.get();
  if (saved.day === key && saved.results) end();
  else { $("play").hidden = false; show(); }
})();
