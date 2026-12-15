# Orbital Overlap: Bonding Theories (CHEM 1A · 1B)

Study game for OpenStax Chemistry 2e Chapter 8 (§8.1–8.4: valence bond theory, hybridization, σ and π bonds, molecular orbital theory), with §7.6 VSEPR as the on-ramp. Live at https://itsdrdan.github.io/bondingtheories/

Current version: v25.2 (2026-12-15: Desktop layout (1100 px and wider: laptops and desktops). The topic picker runs down the left and the play card sits beside it, so a question shows on the first screen (the card starts at about 300 px instead of 800 to 1,060). Skill Check Prep, "practice missed" and ?topic= links now scroll through the shared ddView helper, so they also move the page inside Canvas. Phones and tablets are unchanged.)

Earlier: v25.1 (v25.1, 2026-12-09: no regex lookbehind, so the game loads on iPhones older than iOS 16.4; mfHide and the ΣD/BO line finder (mfLines) test the text before a match in code, same output as before; tools/check-mathfmt.js fails if a lookbehind comes back. v25, 2026-12-08: OpenStax-style equations via the shared games/brand/mathfmt.v1.js; see INSTRUCTORS.md)

- `index.html`: the whole game (standalone; no build step). Loads the brand kit (`games/brand/itsdrdan.css`, `icons.js`, `embed.js`) and `games/track.js` for anonymous stats.
- 4 tiles students can mix: Overlap Basics, Hybrid Workshop, Sigma & Pi, MO Builder. Modes: Learn (Professor Tips + worked examples), Practice, Challenge (10 mixed, no hints).
- `?course=1A` (default) or `?course=1B`.
- Also: Daily 5, Skill Check Prep (typed answers) and the Theory Face-Off boss round. Direct links: `?mode=daily`, `?mode=skill`, `?mode=challenge`, `?mode=faceoff`.
- Checks: `tools/check-deeplink.js` (Playwright) and `tools/check-mathfmt.js` (equation display: wording unchanged, no empty or misplaced equation lines, only D, n and the H of ΔH italic). Run with `node run-checks.js bondingtheories` from the github folder.
- `INSTRUCTORS.md`: instructor notes, sources, slip catalog and the build plan.
- `ASSETS.md`: the art list (mascot Pip, logo, tile icons, badges). Stand-ins show until the files exist in `assets/`.

Game design and chemistry by ItsDrDan. Code written with AI assistance (Claude) and checked by the author. © ItsDrDan, all rights reserved; free to play, reuse by permission only (see LICENSE).
