# Explain Question Trainer

Practice for explain, justify and open-ended questions in SQA Physics (National 5, Higher, Advanced Higher).

- `index.html` — the home page: choose the type of question to train (Explain, Open-ended, Mark the answer, Flashcards).
- `explain.html` — the Explain trainer: pick the key principle, link it to the explanation, then answer the full question and check the mark scheme.
- `flashcards.html` — flip cards, situation → principle, sort & match, spot the flaw, and a confidence/weak-spots page.
- `openended.html` — 3-mark open-ended questions: plan, write, judge. Both this and `explain.html` have a "Mark an answer" tab.
- `markit.html` — forwards old links to the Mark an answer tab in `explain.html`.

Pupils' progress is saved only in their own browser; each page can download it and load it on another device.

## Editing
Questions live in `src/data_n5.js`, `src/data_higher.js` and `src/data_ah.js`. After editing, run `python3 build.py` to regenerate all the pages.
