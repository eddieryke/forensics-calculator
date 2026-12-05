# Forensics Calculator

Buddy coaches Michigan forensics students in grades 6 through 12. Pick a grade and a MIFA individual event, paste a topic, question, piece, or draft, and Buddy answers with the clock, how to shape the work, what judges look for, and three next steps. You can also add a competition record and get a rough win chance.

There is no account, no login, no payment, and no tracking. Prompts are not stored. A competition record stays in this browser (`localStorage`) and is never sent anywhere.

This copy is a static site. Buddy’s coach runs in the browser. No server is required.

## GitHub Pages

Publish the **main** branch, folder **`/`** (the repository root). `index.html` is in that folder.

The `CNAME` file at the root contains `forensicscalculator.com`, so Pages serves the site at that domain. DNS for the apex and `www` is already pointed at GitHub Pages.

Asset paths such as `/styles.css` and `/buddy.svg` are written for the domain root.

To preview locally, serve this folder over HTTP. Opening `index.html` as a file will not load the coach, because the page uses JavaScript modules.

```bash
python3 -m http.server 4173
```

Then open http://127.0.0.1:4173

## Grade windows

| Grades | Window |
| --- | --- |
| 6th, 7th, and 8th | 3:00–6:00 for every event |
| 9th | 3:00–7:00 for every event |
| 10th, 11th, and 12th | That event’s high school window |

High school times follow the MIFA individual-events list checked in December 2026: Informative, Oratory, and Sales are 5:00–8:00; Broadcasting is up to 5:00; Duo Commentary and Extemp are 4:00–7:00; Impromptu is up to 6:00 including prep; Dramatic Interpretation, Poetry, Program Oral Interpretation, Prose, and Storytelling are 5:00–8:00; Duo is 7:00–10:00; Multiple is 10:00–15:00.

For 2026–27, the 9/10 sections are Sales Speaking and Dramatic Interpretation. Invitationals can change procedures. Your coach and [themifa.org](https://www.themifa.org/individual-events.html) win if something here disagrees.

## Rough chance

Every experience line is optional. You can type totals, or use Add a competition and record one meet at a time: name, date, event, field size, a 1–2–3–4 rank for each preliminary round, and whether you made finals (1st is a win). The summary above the log is counted from those entries. A win in a larger field counts for more than a win in a smaller one, and average preliminary rank moves the guess too.

If you enter at least two people in the upcoming field, Buddy starts from 1 divided by that number, then moves the percent for your record compared with what you know about the room. A win stays between 3% and 70%. A top-3 finish stays at or above the win chance and no higher than 85%. It is a sketch of what you typed, not a prediction.

## Optional language model

GitHub Pages cannot run a server, so this site does not call a language model and does not read an API key. Buddy always uses the built-in coach in the browser.

A separate Node host could add a richer model later. That key would have to stay on the server. Do not put an API key in these pages or in browser code.

## Tests

```bash
node --test
```
