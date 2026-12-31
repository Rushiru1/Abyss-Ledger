# AGENTS.md

Instructions for AI coding agents working on **Lantern Abyss**, a browser action RPG written in plain JavaScript. The full picture is in [README.md](README.md); this file is the short list of rules. Symbol and registry index: [docs/SYMBOLS.md](docs/SYMBOLS.md).

## Orient yourself in three steps
1. Read the README sections "Build order", "How the game works" and "Conventions and gotchas".
2. `grep` `docs/SYMBOLS.md` for the function or table you need, then open only that line range in `src/`.
3. Run the build and one relevant test before and after your change.

## Commands
```bash
npm install                      # once: three@0.128.0 (and playwright)
npx playwright install chromium  # once, for the tests
python3 tools/build.py           # REQUIRED after every edit in src/
python3 tools/index.py           # refresh docs/SYMBOLS.md after adding or moving functions
cd test && node t_music5.js      # run a test from inside test/ (they load ./test.html)
```

## Rules
- Edit only `src/`, `tools/`, `test/` and docs. **Never hand-edit** `docs/index.html`, `dist/`, `test/test.html` (generated).
- There are no modules. All `src/*.js` files are concatenated in the order in `tools/order.py` into one script with one global scope. A file can only use, at load time, what earlier files declared. Pick unique global names (search first).
- `G` and `P` are `const`/`let` globals, not `window` properties. In Playwright use `page.evaluate(() => G...)`.
- Keep it dependency-free and asset-free: no sample files, no images, no frameworks. Sprites, textures, sounds and music are generated in code. three.js stays at **r128**.
- Wrap every `localStorage` access in try/catch. Never use `alert`, `confirm` or `prompt` (the page may run in a sandboxed iframe); build in-page UI instead.
- Web Audio may only start after a user gesture. `sfx()` is already a safe no-op before that.
- Do not put sustained pure tones in the ambience (`buildAmbience()` in `09a_audio.js`). They were heard as "ringing". Use noise or short decaying events.
- Changes to gear, tree, gems or level must go through `recalc()`.
- Do not change the owner's balance numbers without asking: drop weights `DROP_BASE` (epic 1%, legendary 0.9%, mythic 0.4%), XP -50%, enemy damage +50%, gold penalty 15%, buyback 15 minutes.
- When you wrap a game function in `09b_audiohooks.js` and later change that function's arguments, update the wrapper too.
- Use plain, direct wording in UI text.

## Testing notes
- Tests are Node scripts using Playwright Chromium with software WebGL. Add `--autoplay-policy=no-user-gesture-required` for audio tests. `page.evaluate` takes one argument.
- Audio is tested by offline rendering and measurement (`OfflineAudioContext`), not by ear. Say so when you report audio work, and do not claim something "sounds good" that you only measured.
- `t_audio` takes about 4.5 minutes. `t_cot3` and the `door_open:long` flag in `t_audio` are known flaky; re-run before concluding anything.
- Take screenshots at a stable viewport (1100x680 or 1366x768) and look at them before reporting visual work.

## Before you finish
Rebuild, run the tests for the area you touched, confirm no page errors in the console output, and regenerate `docs/SYMBOLS.md` if you changed top-level declarations. Commit `docs/index.html` together with the source change so the playable build stays in sync.
