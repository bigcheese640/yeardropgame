# Monthly top-up job (runs in the cloud on the 1st of each month)

Goal: keep Year Drop stocked with fresh, fact-checked events at least 150 days ahead. Each day uses 5 events.

1. `node test.js`. It prints `fresh puzzles until YYYY-MM-DD`. If that date is 120 or more days after today, stop: say "Nothing to do, fresh until <date>" and make no commits.
2. Otherwise work out how many events take it to 150+ days ahead (days short × 5, rounded up to a multiple of 10, at least 100). Write that many new events into `/tmp/new.json`, following every rule in `tools/EVENT-RULES.md`. Spread the years roughly: 15% 1400–1599, 15% 1600–1749, 15% 1750–1849, 18% 1850–1913, 18% 1914–1959, 19% 1960–2025. Read `events.json` first and don't repeat any moment already there, even if it's worded differently.
3. Fact-check: `node tools/verify.js /tmp/new.json > /tmp/report.txt`, read the whole report, fix or drop failures and anything where the sentences don't show the year belongs to that event, and repeat until it ends with `flagged 0`. A "number(s) not in article" flag means a fact or story number came from memory: use the figure the article gives (e.g. "about 22,700" if it says 22,726) or cut the number. Stories must not repeat themselves: never pad a short story by restating a sentence that's already there. If Wikipedia can't be reached, stop without committing and say so.
4. `node tools/add-events.js /tmp/new.json`, then `node test.js` (must print PASS), then `node build.js`.
5. Commit with the message `Add N events (fresh until YYYY-MM-DD)` and push to `main`.

Never reorder, edit or delete existing events in `events.json`: past puzzles depend on their positions. Only `events.json`, `events.js` and the files `build.js` writes should change. If anything fails, push nothing and end with a short summary of what went wrong.
