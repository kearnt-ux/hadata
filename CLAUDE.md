# Hadata (הדתה) — project notes for Claude

Real-time strategy game for Android (iPhone maybe later), Plague Inc.-style with the mechanic
inverted: the player is the secular Prime Minister of an Israel-like country and must stop
"hadata" (forced religious imposition). Owner: Kearn (not a programmer — explain in plain words,
build in small playable steps, every step must give an installable APK). The full brief lives in
the HADATA project thread (Dec 4 2026); key rules below.

## Hard rules (owner decisions)
- Fun first. Cause and effect must be realistic, and the game must always say WHY something changed.
- Same stack/accounts as Epicourse (kearnt-ux/apikoros): Expo + React Native + TypeScript,
  expo-router, i18next, EAS Build (preview = internal APK) + EAS Update, Expo account "kearn".
  No backend for now (offline game, save on phone). Supabase only if a feature truly needs it, ask first.
- No new accounts, nothing that costs money without asking Kearn.
- EVERY name (regions, forces, parties, people, places) lives in app/src/data/names.ts — never
  hard-coded in logic or art. Before public release all real names are swapped for a fictional country.
- Hebrew + English, RTL, all UI text in app/src/i18n/{he,en}.ts.
- Simulation is plain TypeScript in app/src/sim (no React). Tuning numbers ONLY in app/src/sim/config.ts.
  Tests: `npm test` in app/ (node --test, no extra deps).
- Palette: signal #D12B2B, deep #8E1B1B, oxblood #4A0A0F, ink #140A0B, paper #F3E9DC.
  Fonts: Heebo Black (titles), Frank Ruhl Libre (serif), Amatic SC (handwritten).
- Regions (confirmed): North, Haifa & the coast, Center, Jerusalem, South. Data-driven list.
- Four forces (approved fictional names, in names.ts): Money = Hod VeHadar Foundation (diamond),
  Schools = Netivei Ohr (square), Politics = Covenant of Tradition Party (triangle),
  Street = Or BaRechov Volunteers (circle). Hidden at first; revealed after being active a while,
  or earlier by a player action. Forces stay separate in v1.
- No elections; only way to lose power is to lose. Resources: budget + political capital.

## Build order (brief section 13)
1. App shell — DONE in code (Dec 4 2026): title screen, tappable SVG map with 5 regions colored by
   hadata, region dashboard (hadata/ignorance/mood/4 force bars/policies), real-time clock
   (pause/1x/2x/4x), "What happened" messages, auto-reveal of forces, Hebrew/English + RTL.
2. Core loop — DONE (Dec 4 2026): budget + PC, all 8 starter policies (data/policies.ts, strengths in sim/config.ts), backfire on bans/stands, media fund reveals forces, periodic "what this policy did" reports. Kept all 4 forces active (they already existed in step 1). Opening crawl (app/crawl.tsx) added early at Kearn's request; app defaults to Hebrew.
3. All four forces + backfire + events. 4. Win/lose, difficulty, summary. 5. Full tree + tuning.
6. Polish (crawl, tutorial, end art, sound, share, best runs). 7. Closed beta, name swap, unlock.

## Layout
app/src/app (screens), app/src/components, app/src/data (names, regions, forces, map shapes),
app/src/sim (engine + config + tests), app/src/i18n, app/src/lib (game store, name helpers).

## Builds
Preview APK like Epicourse: in app/, `EXPO_TOKEN=proxy-injected NODE_USE_ENV_PROXY=1 npx eas-cli@latest build -p android --profile preview --non-interactive --no-wait`
(needs a cloud environment with api.expo.dev + the Expo token, i.e. the "Apikoros" environment).
First time: `eas init` creates the EAS project @kearn/hadata and writes its projectId; then add
`"updates": {"url": "https://u.expo.dev/<projectId>"}` to app.json. Free plan: 15 Android builds/month
shared with Epicourse — JS-only changes go out as `eas update --channel preview`.
