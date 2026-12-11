# Daily Indian History Quiz

Static standalone game intended for a new repository only. To test locally, run `python3 -m http.server` in this directory and open the local address with `?practice=1`. Practice makes no network analytics or Quizbook calls. Do not complete a normal daily round in a test environment without blocking the live result and analytics endpoints.

The dates are test fixtures. Once launch is approved, set the approved first puzzle date in `build-bank.py`, `app.js`, and `quizbook.js`, run `python3 build-bank.py`, and use that same start date for the new Quizbook card and its archive. Keep previously released question order stable. Build does not repeat a question when the bank is exhausted. The new game needs fresh questions before the 14-day starter set runs out.

Live site payload: index.html, style.css, app.js, quizbook.js, questions.json, practice.json. No dependencies or build commands on GitHub Pages. The JSON files intentionally contain answer keys for a browser-only game; they are not private after public deployment.
