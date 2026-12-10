# Explain Question Trainer

Practice for explain, justify and open-ended questions in SQA Physics (National 5, Higher, Advanced Higher).

- `index.html` — the trainer: pick the key principle, link it to the explanation, then answer the full question and check the mark scheme.
- `flashcards.html` — flip cards, situation → principle, sort & match, spot the flaw, and a confidence/weak-spots page.

Pupils' progress is saved only in their own browser; each page can download it and load it on another device.

## Editing
Questions live in `src/data_n5.js`, `src/data_higher.js` and `src/data_ah.js`. After editing, run `python3 build.py` to regenerate `index.html` and `flashcards.html`.
