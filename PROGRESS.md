# PROGRESS TRACKER

> Companion to `PROJECT_HANDOFF.md` (the **spec**). This file is the **live status**.
> Task details, dependencies and "Done when" criteria live in the handoff file, section 9. Do not copy them here.
> Project: `{{PROJECT_NAME}}` · Tracker created 23 Oct 2026

---

## HOW TO UPDATE (read once)

1. **Edit only your own workstream's section** (Phase 0, A, B, C, D or X). Git then merges everyone's edits without conflicts.
2. **Statuses:** `[ ]` todo · `[~]` in progress (add your name or session after the title) · `[x]` done.
3. Tick `[x]` only when the task's **"Done when"** (handoff section 9) is met and the work is merged to `main`. Add the PR number if you can.
4. **Log a row at the end of every session**, including half-finished work and the exact next step. This is what lets the next person or LLM resume without asking.
5. **Never hand-edit numbers.** Run `node scripts/progress.mjs` to see the dashboard (per stream, per slice, in progress, blocked).
6. **Splitting a task:** add sub-tasks as `A-04a`, `A-04b` right under it, and tick the parent when all are done.
7. **New task discovered:** append it at the end of your stream with the next free ID, note it in your log, and (if it touches others) file a CCR below.
8. **Chat-only session (no repo access)?** Output the exact updated lines for your section and a log row, so the human can paste them in.
9. **Blocked?** Write `BLOCKED:` plus the reason on the task line and in your stream's Blockers line.

**CCR IDs** use the requesting stream: `CCR-B-1`, `CCR-A-2`. This avoids numbering clashes between people.

---

## PHASE 0: Foundation (single owner, do first)

**Owner:** Claude session 1 (Phase 0) · **Blockers:** 0-07 needs a human to create the GitHub repo and link Vercel (see H-07)

- [x] **0-01** Scaffold repo (Vite + React + TS, deps, scripts)
- [x] **0-02** Folder structure + governance (CODEOWNERS, PR template)
- [x] **0-03** Contracts + event bus + store skeleton
- [x] **0-04** Self-registration loaders (floors, activities, copy)
- [x] **0-05** Brand config + `useBrand()` + brand check script
- [x] **0-06** Design tokens
- [~] **0-07** CI + Vercel preview (config written; needs a GitHub repo + Vercel link by a human to see the green check and preview URL)

**Session log (Phase 0)**

| Date | Who | Tasks | Status | Notes / next step |
|---|---|---|---|---|
| 2026-10-25 | Claude (session 1, Phase 0) | 0-01 to 0-06 done, 0-07 partial | Foundation built, verified | Repo is in `next-station/`. Verified: typecheck, lint, 30 tests, production build, `check:brand` (no-list / clean / planted leak), self-registration proven in the production bundle, dev server renders canvas + HUD. NOT done: 0-07 green CI check and Vercel preview (needs GitHub + Vercel accounts). Nothing is committed yet. Next: assign owners, fill CODEOWNERS, start Slice 1 (B-01, B-02, A-01, A-02, D-01, D-02 can run in parallel). |

---

## WORKSTREAM A: Engine and World

**Owner:** _unassigned_ · **Blockers:** none

- [x] **A-01** Canvas shell + scene manager
- [x] **A-02** World clock
- [x] **A-03** Day/night rig (`core/SkyRig.tsx` + `core/sky.ts`; no street-lamp/window helper hook yet: scenes read `glowFactor`; rain is A-13)
- [x] **A-04** Player controller + camera (`core/player/`)
- [x] **A-05** Collisions (`core/collision.ts`)
- [x] **A-06** Interactable system (`core/interactables.ts`, `core/InteractPrompt.tsx`)
- [x] **A-07** NPC system (`core/npc/`: walking routes, face-the-player, E to talk, Hinglish speech bubble; 11 NPCs in district, lobby, chai lounge; route/position tests against each layout)
- [x] **A-08** District environment (walkable station, skywalk, plaza, sculpture, carts, autos, lamps, ring of buildings, 7 NPCs, 6 easter eggs, rain)
- [x] **A-09** Tower exterior + entrance (tower, lit door, E to enter the lobby; logo slot is a generic placeholder shape)
- [x] **A-10** Tower shell + lift (floor loader, lift panel, ride caption, `floor.entered`, stamped outline; stairs dropped, the lift reaches every floor and the roof once 8 stamps are held)
- [x] **A-11** Perf + quality presets (Low/Medium/High cap pixel ratio at 1/1.5/2; PerfProbe shows draw calls in the debug panel; measured, see session log)
- [x] **A-12** District Easter eggs (6 spots with random Hinglish lines and a found counter)
- [x] **A-13** Rain mode (`core/Rain.tsx`, toggle in Help; outdoors and on the roof)
- [x] **A-14** MapDef pipeline (each layout builds its own MapDef from its colliders and points of interest, checked by layout tests and drawn by the minimap)

**Session log (A)**

| Date | Who | Tasks | Status | Notes / next step |
|---|---|---|---|---|
| 2026-11-05 | Claude (session 2) | A-01, A-02 | Done, verified | Scene manager (`core/sceneManager.ts`: fade out, commit, `scene.entered`, fade in; ignores overlapping/duplicate/invalid requests; instant under reduced motion), `SceneHost`, error boundary, dev-only `DebugPanel` (backtick toggles). World clock (`core/clock.ts`): precise time outside React (`getWorldHours()` in `useFrame`), coarse store sync every 0.25 s, `?time=` / `?speed=`, 20 min day. Next: A-03 should extend `core/sky.ts`. |
| 2026-11-05 | Claude (session 2) | A-03, A-08, A-09 (+ A-04/05/06 found in repo) | Verified in browser | NOTE: `core/collision.ts`, `core/interactables.ts`, `core/player/*` and `InteractPrompt` were already in the repo when this session resumed (written outside this conversation, 20 passing tests); reviewed and reused unchanged. Added `core/SkyRig.tsx` (sky, fog, ambient, sun by day, moon by night, stars) and sun/moon helpers in `core/sky.ts`; platform and train now use it. District: `scenes/district/` (`layout.ts` is pure data plus tests: colliders, anchors, props, lamps, MapDef; `DistrictScene.tsx`; overlay with controls hint and distance to the tower). Door interactable goes to `tower`, which has no module yet, so the player cannot come back from there until A-10. Copy in `copy/district.json`. Next: A-10 tower shell + lift and the lobby (00-lobby), A-07 NPCs, D-01 HUD. |
| 2026-11-05 | Claude (session 2) | A-10 (partial), C-01, C-02 (partial) | Verified in browser | Tower shell (`scenes/tower/shell/`): one floor mounted at a time, supplies `PlayerController`, registers the RIDE prompt at each floor's `lift` anchor, lift panel (Esc closes; unavailable floors show "Renovation chal rahi hai"; stamped floors outlined), ride caption, floor banner, `goToFloor` / `enterTower` with a unit-tested transitioner, `world.commitFloor`. District door now calls `enterTower()`; lobby exit returns to the district `tower-door` anchor, so the dead end is gone. Lobby is floor `G` (flag on). Floors 1 to roof are hidden by flags. Next: stairs, A-07 NPCs, D-01 HUD, D-04 passport, then the quiz floor. |

---

## WORKSTREAM B: Journey and Avatar

**Owner:** _unassigned_ · **Blockers:** none

- [x] **B-01** Stations data (`verified:false` list for human check)
- [x] **B-02** Landing
- [x] **B-03** Station picker
- [x] **B-04** Avatar model + catalog
- [x] **B-05** Avatar 3D
- [x] **B-06** Avatar creator UI
- [x] **B-07** Platform scene (train pulls in, doors open, board button; deliberately not walkable)
- [x] **B-08** Train ride
- [x] **B-09** Arrival transition (Goregaon banner, then district `from-train` anchor; player gets control with no camera pop)
- [ ] **B-10** Emotes (dropped for v1: no audio, no multiplayer, little value; revisit only if the batch asks)
- [x] **B-11** Skip commute

**Session log (B)**

| Date | Who | Tasks | Status | Notes / next step |
|---|---|---|---|---|
| 2026-11-05 | Claude (session 2) | B-01, B-02 | Done, verified | `stations.json` has 147 entries, ALL `verified:false` (from memory, ride minutes estimated; see `docs/VERIFY_STATIONS.md`, human task H-01). Helpers in `scenes/stationPicker/stationData.ts`. Landing: procedural night skyline + glass tower, Hinglish headline variants, `?name=` invite pill (Hindi names OK), CTA goes to `stationPicker` (still a placeholder). Next: B-03 station picker. |
| 2026-11-05 | Claude (session 2) | B-03 | Done, verified in browser | Picker: search (Enter picks first hit), line tabs, list, confirm saves `homeStation` and goes to `avatar` (placeholder until B-04..B-06). Reuses the landing skyline as backdrop; HUD hidden on this scene. Returning visitors see their saved station preselected. Next: A-03 day/night rig or B-04 avatar model. |
| 2026-11-05 | Claude (session 2) | B-04, B-05, B-06 | Done, verified in browser | Catalog in `scenes/avatar/catalog.ts` (indices into lists: append only, never reorder; `sanitiseAvatar`, `randomAvatar`). `<Avatar config animation/>` is a procedural low-poly character (animations idle/walk/run/wave; feet at y=0, faces +z) that A's player controller can mount. Creator: live 3D preview, drag to spin, Surprise me, auto-saved, confirm goes to `platform` (not built yet). Emotes (B-10) still to do. Next: B-07 platform scene. |
| 2026-11-05 | Claude (session 2) | B-07, B-08, B-09, B-11 | Done with the gaps listed on the tasks; verified in browser | Platform (`scenes/commute/platform`): station sign, funny announcement, train pulls in and doors open, Board button. Train (`scenes/commute/train`): carriage interior, scrolling invented city, route from `route.ts` (direct, Dadar change for Central, Wadala Road change for Panvel side, Andheri change for Metro 1, road trip for Other), 60 to 90 s, next-stop banner, captions in `commute.json`, line-change banner. `rideClock.ts` holds ride time outside React. After arrival: sets `commuteSeen`, emits `train.arrived`, goes to `district` (placeholder). Skip buttons appear once `commuteSeen`. Shared helper: `scenes/landing/buildingKit.ts`. Next: A-03 sky rig, A-04 player controller, A-08 district (they unblock walking the platform and the arrival hand-off). |

---

## WORKSTREAM C: Floors and Activities

**Owner:** _unassigned_ (split option: C1 = C-01 to C-08, C2 = C-09 to C-13) · **Blockers:** none

- [x] **C-01** Floor template (`docs/FLOOR_TEMPLATE.md`, `tower/shell/FloorRoom.tsx`, `roomKit.ts`, working example `00-lobby`)
- [x] **C-02** Lobby (G) (room, reception desk with NPC, security NPC, directory wall, lift, passport kiosk, street exit)
- [x] **C-03** Quiz engine + data (64 questions in `src/data/quiz.json`, all `verified:false`, needs human fact-check; pure engine in `activities/quiz/engine.ts`, 14 tests)
- [x] **C-04** Quiz Arena (floor 1 studio, podium E to PLAY, 4 rounds, lifelines, rapid timer, results rank, stamp on finish)
- [x] **C-05** Chart toolkit (`activities/charts/toolkit.ts`: seeded simulated candles, trend reading, SMA, 5 candlestick patterns + detector; `CandleChart.tsx` SVG; 10 tests)
- [x] **C-06** Chart Academy (floor 2 room with 3D candle wall + chart table, E to STUDY; 12 seeded challenges: trend, pattern, next move; rank + stamp; copy in `copy/charts.json`)
- [~] **C-07** History Gallery (floor 6 live: three era panels, timeline table, 3 eras x 4 events + lesson question, stamp; **fact-check still a human task**, see `docs/history-sources.md`; copy is rounded and flagged)
- [x] **C-08** Chai Lounge (floor 7 live: memories board via consent-gated `core/members.ts` with placeholder members, inside-jokes wall, local guestbook, vending machine; stamp when all four corners visited)
- [x] **C-09** Trading Floor scene (floor 3 flag on: scrolling simulated ticker wall, desk clusters, glass wall, F&O terminal, brass bell that emits `bell.rung`)
- [x] **C-10** F&O engine (`activities/fno/engine.ts`: seeded market, Black-Scholes premium with decay, lots, brokerage, wallet floor at 0, takeaways; 13 tests)
- [x] **C-11** F&O game UI (`FnoActivity`: setup, live candle-by-candle round, result with honest takeaway + decay cost, simulation label, refill when broke, opt-in nickname board stored locally; one round grants the stamp)
- [x] **C-12** Risk Lab (floor 4: payoff relief wall, diversification tank, flickering light, console; 3 experiments each locked in with a takeaway, stamp when all done; engine 9 tests)
- [x] **C-13** Chaos Floor (floor 5: neon arcade with meme-chart frames; Fat Finger, Rumour Mill, Bull vs Bear (wall-clock driven), meme gallery; stamp when all four played; headlines in `copy/chaos.json` are invented, `verified` n/a)

**Session log (C)**

| Date | Who | Tasks | Status | Notes / next step |
|---|---|---|---|---|
| 2026-11-10 | Claude (session 2) | D-01, D-02, D-04, C-03, C-04 | Verified in browser (full quiz run, stamp, passport 1/8) | HUD, activity host, toasts, passport, quiz engine/data/UI and Quiz Arena (floor 1, flag on). Debug panel has a floor-jump row. Quiz questions need human fact-check. Next: lobby passport kiosk, C-05/C-06 charts, A-07 NPCs, stairs. |
| 2026-11-10 | Claude (session 2) | C-05, C-06 | Verified in browser (full 12-challenge run, stamp saved) | Floor 2 flag on. Toolkit is reusable for the Trading Floor (C-09/C-11). Next: C-10 F&O engine, C-09 Trading Floor, C-11 UI. |
| 2026-11-10 | Claude (session 2) | C-09, C-10, C-11 | Verified in browser (full round, stamp, wallet saved, bell) | Floor 3 live. Quiz/activity cards now scroll on short screens. Next: C-12 Risk Lab, C-13 Chaos Floor, C-07 History, C-08 Chai Lounge. |
| 2026-11-13 | Claude (session 2) | C-12, C-13 | Verified in browser (Risk Lab full run + stamp; Chaos hub, all 4 games + stamp) | Floors 4 and 5 live. Bull vs Bear is timing-based, so tuned by unit tests (headless browser too slow to mash). Next: C-07 History Gallery, C-08 Chai Lounge. |
| 2026-11-13 | Claude (session 2) | C-07, C-08 | Verified in browser (both full runs, stamps, guestbook persisted) | All eight stamp floors now exist. Fixed a core copy bug: `t('a.b.0')` now indexes into arrays (plus a guard test that every literal copy key exists). Next: roof Hall of Fame (D-07..D-11), NPCs, stairs. |

---

## WORKSTREAM D: UI, Hall of Fame, Content, Delivery

**Owner:** _unassigned_ · **Blockers:** none

- [x] **D-01** HUD shell (location pill, clock, passport button + P key, controls tip; hidden on landing/picker/avatar/platform/train)
- [x] **D-02** Dialog system + activity overlay host (`ui/dialogs`: `openActivityById`, `ActivityHost`, toasts)
- [x] **D-03** Minimap UI (`ui/minimap`: MapDef walls, POIs, heading arrow, M to fold)
- [x] **D-04** Passport (booklet 8 stamps, persisted; roof secret flag not built yet, belongs with D-07)
- [x] **D-05** Help + settings (H or ?; controls, tips, graphics quality applied to pixel ratio, two-step reset of all `ns.*` data)
- [x] **D-06** Photo mode (O; hides all UI, PNG download with optional caption strip)
- [x] **D-07** Roof scene (open-air terrace, lift tower, skyline, stars; unlocks after 8 stamps)
- [x] **D-08** Plaques + member data (32 placeholder members, consent-gated cards, "Private" plaques)
- [x] **D-09** Constellation (keyboard-accessible SVG, pods as clusters)
- [x] **D-10** Awards, time capsule, Closing Bell (capsule sealed to 2031 in localStorage, text export; confetti finale, reduced-motion safe)
- [x] **D-11** Name search + teleport (fuzzy, consented names only; key F)
- [x] **D-12** Member pipeline (`npm run members:import -- file.csv`, consent enforced and warnings printed; guide in `docs/members-guide.md`; the form itself is a human task)
- [x] **D-13** Copy bank + style check (`core/copyQuality.test.ts` flags leftovers, stray spaces, broken placeholders; tone review by a human is still worth doing)
- [~] **D-14** Accessibility + polish (focus ring, reduced-motion, screen-reader location announcements, modal focus and Esc, keyboard constellation; a full audit with a screen reader and a contrast tool is still to do)
- [x] **D-15** Meta + SEO + footer (OG/Twitter tags with placeholders, robots.txt and noindex kept until public launch, About/disclaimer in Help)
- [x] **D-16** Mobile prep (honest "best on a laptop" notice with Continue anyway; real touch controls are out of scope for v1)

**Session log (D)**

| Date | Who | Tasks | Status | Notes / next step |
|---|---|---|---|---|
| 2026-11-16 | Claude (session 2) | D-07..D-11 | Verified in browser (search, teleport, card, constellation, capsule); 267 tests pass | CCR-A-2: added `requestTeleport` to the player slice and handled it in PlayerController. Lift shows the roof as locked until all 8 stamps. Dev-panel "roof" scene button mounts the roof without the tower shell; reach it as a tower floor. Real members/photos still need consent (D-12). Next: NPCs (A-07), minimap (D-03), help/settings (D-05), photo mode (D-06). |
| 2026-11-16 | Claude (session 2) | A-07, D-03, D-05, D-06 | Verified in browser (talk to Guard Dada, controls freeze and release, minimap fold, help, quality saved, photo PNG download, roof finale/awards/constellation back-navigation, smoke over every scene and floor with no console errors); 288 tests pass | Passport and help now freeze movement while open (`ui/help/modalFreeze.ts`). Canvas uses `preserveDrawingBuffer` for photo mode. Debug panel no longer lists the `roof` scene (it is a tower floor; use the floor row). Real photos or NPC names are not needed. Next: stairs, lobby passport kiosk (D-04 extension), vendor jokes/easter eggs (A-12), rain (A-13), D-12 member pipeline, D-13 copy style check, D-14 accessibility, D-15 SEO/meta/footer, D-16 mobile fallback, X-pass. |
| 2026-11-17 | Claude (session 2) | A-12, A-13, D-12..D-16, kiosk | Verified in browser (egg toast and counter, rain with toggle, lobby kiosk opens the passport, mobile notice on a 390px touch viewport, none on desktop); 306 tests pass, tsc and eslint clean | Lobby has a passport kiosk (E). Rain is off by default; toggle in Help. Stairs were dropped: the lift covers floor travel. Remaining: stations/quiz/history fact-check, real members and photos with consent, privacy review, deploy (all human), then a final QA and polish pass. |
| 2026-11-18 | Claude (session 2) | Final polish pass | Walked the real journey with no debug jumps: landing, station pick, avatar, platform, 74 s train ride, district with NPCs, no console errors | Brand defaults are now readable ("Next Station: Goregaon", "Our Company", "Our Campus") instead of `{{...}}`; still generic, edit `brand.config.ts` to rename. Removed a promise of a "pause menu" avatar editor that does not exist. Remaining items are human tasks (fact-check quiz/history/stations, real members and photos with consent, privacy review, deploy). |
| 2026-11-18 | Claude (session 2) | A-11, A-14, X-01..X-03 | Perf measured per scene (district 201 calls, 8.3k triangles; floors 56 to 116 calls; roof 112); QA checklist items 1, 2, 3, 4, 7 run in the browser, no console errors | Added `PerfProbe` (debug panel only) and `core/perf.ts` with soft budgets (450 calls, 400k triangles). Stale tracker lines corrected. Stairs and emotes dropped for v1. Remaining work is human: H-01..H-07, X-04..X-06, and the last QA items above. |

---

## CROSS-CUTTING (X): rotating owner, after slices land

**Owner:** _unassigned_ · **Blockers:** none

- [x] **X-01** Integration pass (real journey landing to district; district door to lobby to lift to floor 1; roof locked until 8 stamps, then reachable by lift; all five station lines reach the platform; reload keeps avatar and stamps)
- [x] **X-02** Performance pass (busiest scene is the district at about 200 calls and 8k triangles; every floor under 120 calls; no growth when moving between floors)
- [~] **X-03** QA checklist run (items 1, 2, 3, 4, 7 and 10-partial done by script; 5, 6, 8 and 9 are covered by unit tests and earlier browser runs; a human should still do the keyboard-only, reduced-motion and 1920x1080 passes, and run `check:brand` with the local denylist)
- [ ] **X-04** Content review with the batch (humour, consent, removals)
- [ ] **X-05** Approval check with programme team / manager (human)
- [ ] **X-06** Launch (private link first)

**Session log (X)**

| Date | Who | Tasks | Status | Notes / next step |
|---|---|---|---|---|
| | | | | |

---

## HUMAN-ONLY CHECKS (an LLM cannot complete these)

- [ ] **H-01** Verify `stations.json` against official timetables (clear every `verified:false`)
- [ ] **H-02** Fact-check quiz questions and history rooms (clear `verified:false`, sources in `docs/`)
- [ ] **H-03** Fill `scripts/brand-denylist.txt` locally (never commit to a public repo)
- [ ] **H-04** Collect batch photos, quotes and consent via the form
- [ ] **H-05** Get approval from the programme team / manager before sharing beyond the batch
- [ ] **H-06** Decide final project name and tagline (edit `brand.config.ts`)
- [ ] **H-07** Create the GitHub repo, push `next-station/`, protect `main`, link Vercel, then fill `.github/CODEOWNERS` with real usernames (completes 0-07)

---

## CONTRACT CHANGE REQUESTS (CCR)

Append new requests here, newest at the bottom. Format:

```
CCR-<stream>-<n> | <date> | affects <files/contracts>
Need: <one line>
Proposed change: <exact type/code>
Workaround until merged: <stub you are using>
Status: open | accepted | rejected (decided by: <owner(s)>)
```

CCR-A-1 | 2026-11-05 | `src/contracts/scene.ts`
Need: scenes need DOM UI (landing text, pickers) above the canvas.
Proposed change: optional `Overlay?: ComponentType` on `SceneModule`.
Workaround until merged: none needed.
Status: accepted (additive, no existing scene affected; decided by: Phase 0 owner)

---

## DECISIONS MADE DURING BUILD (append only)

| Date | Decision | Reason | Who |
|---|---|---|---|
| 2026-10-25 | Scene/floor `index.ts` must stay light: static data plus `React.lazy` for heavy components | The registry loads every `index.ts` eagerly (so it can read anchors/colliders/map synchronously); lazy components keep 3D code split by floor | Phase 0 |
| 2026-10-25 | Vitest `fsModuleCache` is disabled in `vite.config.ts` | Its persistent cache froze the `import.meta.glob` file list, so tests could not see newly added floors. Reproduced and fixed | Phase 0 |
| 2026-10-25 | Registry hides floors whose flag is false in `listFloors()`; `getFloor(id)` still returns them | Lets unfinished floors merge to main while the lift only shows enabled floors | Phase 0 |
| 2026-10-25 | Missing copy keys render as `⟦scope.key⟧` and warn once in dev | Makes missing text obvious during QA instead of silently blank | Phase 0 |
| 2026-10-25 | Floor folders are named `00-lobby`, `01-quiz`, `02-charts`, `03-trading`, `04-risk`, `05-chaos`, `06-history`, `07-lounge`, `roof` | Gives C a fixed folder per floor; ids stay `G,1..7,roof` inside each `index.ts` | Phase 0 |
| 2026-11-05 | `core/sky.ts` is a minimal sky-colour helper (`skyRgbAt`, `glowFactor`) | Landing needed a sky now; A-03 extends it instead of replacing it | Session 2 |
| 2026-11-05 | Debug panel is dev-only, collapsed by default, bottom-right, backtick toggles | It covered the landing CTA at 1366x768 | Session 2 |

**Known benign console messages (not bugs):**
- `THREE.Clock: This module has been deprecated` comes from a dependency (react-three-fiber with three r186). Revisit when upgrading r3f.
- Google Fonts requests fail only in restricted/offline sandboxes. The CSS falls back to system fonts.

## Session log: district visual pass (2026-12-14)
- Skywalk completed: glass tube with roof, bridge into the station's north wall (lit door), stair tower with street-level door at the plaza end, pillars.
- Five building styles around the district (apartment, office, heritage, mall, construction) with their own facade textures, tints, roof extras and billboards (`facades.ts`, `DistrictBuildings.tsx`). The glass tower is now the only glass tower.
- Life added: trees, lawn, traffic on the road, pigeons, bunting, flower/fruit stalls, bus stop, bins, kerb railing, 3 new NPCs (`DistrictLife.tsx`).
- Brighter day and night lighting (hemisphere light, higher ambient and moon) and lighter ground colours.
- Spawn moved to (-30, 0, 13) so the first view is clear of the skywalk pillars.
- Windows case-clash renames (ToastHost, MinimapView, RainLayer, BullBearGame, FatFingerGame) are included.

## Session log: stakeholder feedback tickets (2026-12-15)
- **T4 camera:** left/right (A/D, arrows) now steer, forward/back walk; the camera swings back behind the avatar about 0.9 s after a mouse look; wall pull-in kept. Help controls list updated. Tests in `movement.test.ts`.
- **T1 photo pass:** Photo mode has "Download pass" and "Copy image": a 1080x1350 procedural commuter-pass PNG with station and line, stamp progress and a run highlight (`passCard.ts`, `runStats.ts`, key `ns.run.v1`). Highlight order: worst F&O loss, Fat Finger, quiz, easter eggs, then a default joke.
- **T2 monsoon:** with rain on, outdoor NPCs open umbrellas, puddles appear, the station board shows "Indefinitely delayed", NPCs with `rain` lines use them, and the sky greys with closer fog and softer light. Helpers in `core/rain.ts`.
- **T3 density:** measured instead of shrinking. Station exit to tower door is about 15 s of walking and the longest stretch with nothing in sight (5 m) is under 2 s. `pacing.ts` and `pacing.test.ts` keep it that way (max 8 s gap, max 45 s walk, clear lane). Two bins moved off the walking lane.

## Session log: cafeterias, pantries and terrace garden (2026-12-17)
- Tower is now 10 floors plus the terrace: G, 1 Brunch Court (cafeteria), 2 Quiz, 3 Charts, 4 Trading, 5 Thali Terrace (cafeteria), 6 Risk, 7 Chaos, 8 History, 9 Chai Lounge, R Terrace Garden (Hall of Fame).
- Floor ids are unchanged for old floors (saves keep their stamps); new ids `cafe1` and `cafe2`. The number players see comes from lift order via `floorLabel()` in `core/floors.ts`.
- Cafeterias (`floors/cafe-shared`, `01a-cafe-brunch`, `03a-cafe-thali`): four food counters each, dining tables, a chai point in one corner, two NPCs, jokes on every counter (press E). No stamps, so the roof still needs 8.
- Every floor, including the terrace, has a pantry (coffee machine and fruit counter) placed on a free wall slot by `findPantrySpot` (`shell/pantry.ts`, tested for all floors).
- Terrace: flower beds, trees, benches and string lights added to the roof (`08-roof/Garden.tsx`); the Hall of Fame is unchanged.

## Engagement pass: events, quests, bingo, mobile

- **Day and night events** (`core/worldEvents.ts`, `ui/hud/EventsHost.tsx`): each day is festival, monsoon or clear, from the visitor's date plus the in-game day count. Monsoon 15:00 to 19:00 switches the rain on by itself; festival 18:30 to 22:30 lights lanterns over the district and gives NPCs festival lines. `?event=festival|monsoon` forces one for demos. HUD chip shows the event.
- **Journal** (`core/journal.ts`, key `ns.journal.v1`): quests, carried items, collectibles, found eggs, meals.
- **Cafeteria ordering**: E at any counter or chai point now orders. The item is eaten (order count in the toast), or packed when a quest needs it.
- **Quests** (`core/quests.ts`, `questActions.ts`, copy `quests.json`): Raju wants a cutting chai from a cafeteria Chai Point; the dabbawala wants the Brunch Court tiffin delivered to Analyst on Break on Thali Terrace; the constable's whistle lies near the bus stop. Each pays a collectible. HUD tracker, dialog button, Passport shelf.
- **Batch bingo**: 12 squares (6 district, 6 hidden in tower corners: `floorEggs.ts`), card in the Passport, row toasts, Explorer's trophy on the roof (glows at 12/12).
- **Mobile**: touch stick (up walks, sideways turns), Use and Run buttons, minimap moves to the top right. Shown on coarse pointers or `?touch=1`. Notice copy updated.
- Checks: tsc, eslint, 371 tests, build all clean.

## Responsive pass

- New `src/config/responsive.css` (loaded last): phone (<=640px), landscape/short (<=520px tall), tablet (641-1100px), large monitors (>=1800px, text scales up).
- Phones: compact HUD (buttons share a row, centre chip below), panels fill the width and scroll, avatar builder becomes a bottom sheet, quest card, toasts and minimap move clear of the thumbs, safe-area insets for notches.
- Touch: keyboard hints are hidden; stick, Use and Run adapt per size. `100vh` replaced by `100dvh` so mobile browser bars do not cut panels.
- Checked at 390x844, 844x390, 820x1180 and 2560x1300.

## Touch without a keyboard

- Touch detection is broader (coarse or any-pointer, no hover, touch screen on a narrow window) and switches on at the first real finger touch, so no device is missed. `?touch=1` still forces it.
- On touch: the "E" chip becomes a tappable button, Use works for anything in reach without aiming, key letters on buttons are hidden, stick is high-contrast.
- Every action has a button: Passport, Help, Photo, map fold, lift, roof tools, dialogs, quests, games (Bull vs Bear has a push button).
