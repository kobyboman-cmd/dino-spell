# Dino Spell Hatchery

An offline, kid-friendly spelling bee practice game built with **Anki-style SM-2 spaced repetition**, synthesized Web Audio fanfares, confetti & fireworks, and **30 collectible animated SVG dinosaurs**.

## Features
- **True Spaced Repetition (SM-2):** First-try spellings automatically graduate to longer review intervals (`1d → 4d → interval × ease`), while missed words reset to `1d` and return later in the same study round.
- **No Word-Length Hints:** Free-length typing tray without blank letter-count boxes so learners practice real spelling bee recall.
- **30 Collectible Dinosaurs & Difficulty-Weighted Points:**
  - **One Bee (Tier 1):** `10` pts clean (`5` pts after retry)
  - **Two Bee (Tier 2):** `25` pts clean (`15` pts after retry)
  - **Three Bee (Tier 3):** `50` pts clean (`30` pts after retry)
  - **Streak Bonus:** `+25` pts every 5 clean words in a row!
  - Points persist across sessions and hatch 30 unique dinosaurs across 5 rarity tiers (`200` to `1,000` pts), plus Golden Star editions afterward.
- **Three Ways to Spell:**
  - **Keyboard Mode** (default)
  - **Letter Tiles Mode** (scrambled tiles with extra distractor letters)
  - **Voice Letter-Spelling (`🎤 Speak Letters`):** Strict letter-only parser that accepts individually spoken letters (plus `"undo"`, `"clear"`, `"check"`) and rejects saying the whole word.
- **Keyboard Shortcuts:** `1` or `Tab` (Hear Word), `2` (Slow `0.72x`), `3` (Read Clue), `4` (Toggle Voice Mic).
- **⚙️ Parent Corner:** View SRS mastery stats, switch word tiers, adjust round length (`5`, `10`, or `15`), fast-forward past Tier 1, review tricky words, and export/import JSON progress backups.

## How to Run
- **Standard play:** Double-click `index.html` to open in Chrome or Edge (uses built-in browser speech when no MP3s are provided).
- **With Microphone Voice Spelling (Windows):** Double-click `Play Dino Spell.bat` to launch a local `http://127.0.0.1:8765/` server so Chrome/Edge permits microphone access reliably.

## Using Your Own Word List & Audio
This public repository includes a 12-word demo list in `words_data.example.js` (`words_data.js` and `audio/` are `.gitignore`d). To supply your own word list and MP3s:
1. Copy `words_data.example.js` to `words_data.js`.
2. Populate `window.SPELLING_WORDS` with your words (`id`, `tier`, `tierLabel`, `word`, `accepted`, `altNote`, `pos`, `definition`, `audio`).
3. Place matching MP3 files in `audio/` (e.g., `"audio": "audio/word_001.mp3"`), or leave `"audio": ""` to use the browser's built-in text-to-speech.
