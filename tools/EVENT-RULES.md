# How to write Year Drop events

Used by the one-off batch workers and the monthly top-up job. Players see an event and guess its year (slider 1400–2026).

## Format
One JSON object per event, all fields required:
```json
{"year": 1666, "event": "...", "fact": "...", "story": "...", "src": "https://en.wikipedia.org/wiki/Great_Fire_of_London"}
```
- **year**: integer, 1400–2025. The year of the exact moment the `event` text describes.
- **event**: one sentence, present tense, max 160 characters. It must NOT contain any 4-digit number (no years, no other dates), and no giveaways like "in the first year of the new century" or "at the height of the Second World War" when that pins the year.
- **fact**: one sentence, max 160 characters, shown right after the guess. Adds something interesting; may mention other years.
- **story**: 2–3 sentences, 40–80 words, plain English, for the archive page. Context, why it mattered, or a surprising detail. Don't repeat the fact word for word.
- **src**: the en.wikipedia.org article about this specific event (not a general topic page), as `https://en.wikipedia.org/wiki/Title_With_Underscores`. Each src may be used once only across the whole list.
- British English spelling.

## What makes a good event
- Certain, undisputed year. Skip anything Wikipedia gives as "c." / "around" / a range, or that historians argue over.
- Pick one moment, not a span: "begins", "ends", "is signed", "first flies", "opens".
- Skip British/colonial events dated 1 Jan–24 Mar before 1752 (Old Style vs New Style year confusion).
- Known enough that an ordinary adult can estimate within a few decades from clues in the text, but not all textbook-obvious. A clue in the wording (the technology, the people, the place) makes it fun.
- Mix of topics: inventions, science, medicine, exploration, art, music, books, sport, food, everyday life, buildings, disasters (no gore), famous blunders and lucky accidents.
- At least 40% of events from outside Europe and the USA.
- Nothing about living people's private lives, nothing gory, nothing politically hot today.
- No near-duplicates of events already in `events.json` or in other batches (same moment reworded counts as a duplicate).

## Checking (required)
1. Write your events as a JSON array to your output file.
2. Run `node tools/verify.js <your file> > <your file>.report.txt` from `~/Projects/history-daily`. It fetches each Wikipedia article and prints the sentences that mention the year.
3. Read the whole report. Lines starting `!!` are failures. Also look at the sentences: they must show the year belongs to *this* event, not just appear somewhere on the page. Fix the year, src or wording, or drop the event.
4. Re-run until the report ends with `flagged 0` and every event has passed your read-through.
