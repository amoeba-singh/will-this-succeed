# PROJECT HANDOFF & TASK BOARD

> **Project:** `{{PROJECT_NAME}}`: an open-world 3D batch memory (working title: *Next Station: Goregaon*)
> **Batch:** TAP Grads 2026 (~32 people) · **Platform:** desktop first, mobile later
> **Doc version:** 1.1 · created 23 Oct 2026 · **Status:** planning complete, no code written yet · live status is tracked in `PROGRESS.md`
>
> This file is the **single source of truth**. It is written so that:
> 1. a **new LLM session** can read it and continue the project with zero other context,
> 2. **3 to 4 people** (humans or LLM sessions) can split the work and not collide.
>
> If this file and any chat history disagree, **this file wins**. This file is the *spec* (it changes rarely). **Live status** (ticks, session logs, CCRs) lives in `PROGRESS.md` so people don't conflict.

---

## 0. HOW TO USE THIS FILE

**If you are an LLM session picking this up:**
1. Read sections 1 to 8 of this file (concept, decisions, rules, contracts, ownership) and all of `PROGRESS.md` (statuses, logs, CCRs).
2. Find which **workstream** you were assigned (A, B, C or D). If none was given, ask the human once, or default to the workstream with the most unblocked tasks.
3. Open `PROGRESS.md`, find the **first unchecked task in your workstream**, then read that task's spec and dependencies in section 9 of this file. Start it only if its dependencies are done (or stubbed as the task says).
4. Do only that task (and any directly adjacent ones if tiny). Obey the **file ownership** rules in section 7.
5. Before finishing: run the checks in section 11, tick the task in **your section of `PROGRESS.md`**, and add a row to **your stream's session log** there.
6. Use the ready-made prompts in section 13 if the human has not given you one.

**If you are a human contributor:**
1. Pick a workstream (section 7). One person per workstream avoids conflicts.
2. Read each task's spec in section 9, and track status in `PROGRESS.md` (your section only), top to bottom within your workstream.
3. Follow the git rules in section 8.
4. If you need something from another workstream, check the **contracts** (section 6). Don't edit their files; raise a **Contract Change Request** (section 17).

**Golden rules (never break these):**
- Stay inside your workstream's folders.
- Never change a shared contract without a Contract Change Request.
- Never put a real company name, logo, real workplace photo, or real market data in the repo (section 5).
- Small PRs, one task per PR, task ID in the title.

---

## 1. CONCEPT IN ONE PAGE

A browser-based, **open-world 3D** experience. The visitor:
1. Picks their **own Mumbai suburban station** (Western / Central / Harbour / Metro, or "Other").
2. Builds a **customisable avatar** (third-person camera).
3. Watches a short **train ride** (60 to 90 seconds, capped) to **Goregaon**, with funny commuter captions.
4. Arrives and **roams a compact outdoor district** (station exit, skywalk, autorickshaw stand, chai carts, plaza with a bull-and-bear sculpture, side lanes with Easter eggs). A tall **glass tower** is always visible ("Follow the lights").
5. **Enters the tower** and explores floors freely by lift or stairs. Each floor is a themed activity zone.
6. Ends on the **roof Hall of Fame** (night terrace) with plaques for the batch of 2026, a star **Constellation**, awards wall, time capsule and a **Closing Bell** finale.

**Tone:** funny, Hinglish, **text only** (no audio in v1; audio hooks exist for later).
**Time:** one continuous day/night cycle drives the whole world.
**Inspiration:** a 3D Dussehra mela website (personal invitation, no login, night atmosphere, a world you wander instead of a menu you click, a finale). We reuse the *philosophy*, not the layout or theme.

**Reference HUD patterns worth borrowing:** compact top bar with small icon buttons, a location label, an `E` interaction prompt showing verb and object, a collapsible minimap, a one-line walk tip, a run toggle, an invite button.

---

## 2. LOCKED DECISIONS (do not re-litigate)

| Topic | Decision |
|---|---|
| Camera | Third-person with a visible character |
| Avatar | Customisable: body, hair (~8), outfit (formal shirt, kurta Friday, hoodie, saree, blazer), accessories (lanyard colour, backpack, specs, tie or none, chai cup), idle animations, emotes on keys 1 to 4. Saved in browser |
| Time | Continuous day/night cycle (world clock). Starts from visitor's real local time by default |
| Floors | 9 zones: G Lobby, 1 Quiz Arena, 2 Chart Academy, 3 Trading Floor, 4 Risk Lab, 5 Chaos Floor, 6 History Gallery, 7 Chai Lounge, Roof Hall of Fame. New floors can be added later |
| Tone | Funny, Hinglish, text only. Jokes about *situations* (commute, Excel, chai, stand-ups), never about individuals unless they agree |
| Sound | **None in v1.** An event bus exists so audio can be plugged in later |
| Brand | **No real brand names anywhere.** All names are variables in `brand.config.ts`. Placeholders: `{{COMPANY}}`, `{{CAMPUS}}`, `{{TAGLINE}}`, `{{PROJECT_NAME}}` |
| Interiors | Invented by us around the activities. No real architecture, no workplace photographs |
| Data | All market data **simulated**. No live feeds. No tips or recommendations |
| Platform | Desktop first. HUD and input are modular so mobile is a re-skin, not a rewrite |
| Batch | ~32 people. Photos collected *after* the site is built. Placeholders (avatar/initials) until then |
| Hosting | Vercel |
| Stack | Vite + React + TypeScript, Three.js + `@react-three/fiber` + `@react-three/drei`, Zustand, Framer Motion, Vitest |
| Assets (v1) | **Procedural low-poly geometry in code** (boxes, cylinders, emissive materials). No Blender dependency. Optional GLB upgrade later |

**Still open (recommendations in brackets; accept unless told otherwise):**
1. Final name/tagline [decide later; lives in config].
2. Avatar extras [current list is enough; raincoat optional].
3. F&O leaderboard visibility [opt-in nickname, visible to batch, private toggle].
4. Station list scope [full Western, Central, Harbour, Metro lists + "Other"].
5. Review before Slice 1 [share the PDF design doc with the batch].

---

## 3. TECH STACK AND ARCHITECTURE

```
EXPERIENCE LAYER (DOM / HUD)   React · Zustand · Framer Motion
        ↓ events + store
WORLD LAYER (WebGL)            Three.js · r3f · drei · scenes: Commute, District, Tower, Roof
        ↓
SIMULATION LAYER               world clock · day/night · F&O engine · quiz engine · event bus · collisions
        ↓
DATA & CONFIG LAYER            brand.config.ts · members.json · quiz.json · stations.json · copy/*.json
        ↓
DELIVERY                       Vite build · Vercel · (later) Draco + KTX2 for GLB
```

**Key choices**
- **Framework:** Vite + React + TS (Next.js adds nothing for a client-only 3D app).
- **State:** Zustand (usable outside React render loops: clock, player position).
- **Physics:** capsule vs AABB only. No Rapier unless a toy truly needs it.
- **Scenes:** commute + district load first; each tower floor mounts on entry behind the lift animation; only one floor mounted at a time.
- **Self-registration:** floors, activities and copy files register themselves via `import.meta.glob`, so **adding one never edits a shared file** (this is what prevents merge conflicts).
- **Feature flags:** `src/config/flags.ts` lets unfinished floors be merged but hidden.
- **Performance budget:** 60 fps on an office laptop with integrated graphics; first load under ~5 MB; instancing for repeated props; quality toggle (render scale, shadows, effects) from day one.

**Proposed folder structure (final; do not rename folders without a CCR)**

```
src/
  config/        brand.config.ts, flags.ts, tokens.css
  contracts/     TYPES ONLY, shared interfaces (section 6)
  core/          clock.ts, events.ts, store.ts, player.ts, collisions.ts, interactables.ts,
                 sceneManager.tsx, quality.ts            [Workstream A]
  data/          stations.json, members.json, quiz.json, copy/<scope>.json
  scenes/
    landing/ stationPicker/ avatar/ commute/             [Workstream B]
    district/                                            [Workstream A]
    tower/  shell/ lift/                                 [Workstream A]
            floors/00-lobby ... 07-lounge                [Workstream C]
            floors/roof                                  [Workstream D]
  activities/    quiz/ charts/ fno/ risk/ chaos/ history/   [Workstream C]
  ui/            hud/ dialogs/ minimap/ passport/ search/ photo/   [Workstream D]
  assets/        models/ textures/ (optional, compressed)
scripts/         importMembers.ts, checkBrand.ts, validateConsent.ts, progress.mjs   [Workstream D]
docs/            this file's companions, PDF design doc, decisions
PROGRESS.md      live status tracker (repo root); each workstream edits only its own section
```

---

## 4. PRODUCT SPEC (WHAT EACH PART MUST DO)

### 4.1 Player journey
Landing → Station picker → Avatar creator → Platform → Train ride → Arrive Goregaon → Roam district → Enter tower → Floors → Roof.
- Repeat visitors get a **Skip commute** button after the first completed ride.
- Invite links `?from=<name>` show a personal welcome line ("Rahul ne bulaya hai").

### 4.2 District (open roam, compact)
Station exit and skywalk · autorickshaw stand (NPC, "meter se chalunga") · chai and vada pav carts (NPC gives a one-line finance proverb) · plaza with bull-and-bear sculpture (photo spot) · side lanes with Easter eggs (e.g. a pigeon that "predicts" the market) · glass tower landmark · optional random rain.

### 4.3 Floors

| Floor | Name | Interior concept | Activities |
|---|---|---|---|
| G | Lobby | Atrium, directory wall, reception, passport kiosk | Onboarding; issue Passport; stamps per floor |
| 1 | Quiz Arena | Game-show studio, stage, buzzers, audience gallery | Rounds: Basics, Indian Markets, Rapid Fire, Guess the Acronym. Lifelines: Audience Poll, Phone a Friend (chaotic text reply), 50-50. Funny anchor commentary |
| 2 | Chart Academy | Classroom-meets-observatory, giant holographic charts | Lessons: candlesticks, trends, support/resistance, volume. **Spot the Pattern** challenge with score and rank |
| 3 | Trading Floor | Hero floor: desk clusters, ticker wall, bell | **Mock F&O**: Up/Down call, strike, expiry, live premium and decay. Virtual money, labelled simulation. Honest takeaway each round. Opt-in nickname leaderboard. Ring the bell |
| 4 | Risk Lab | Clean lab, glass-walled experiments | Payoff diagrams as walkable terrain (call = slide, put = cliff); market-shock slider (city lights flicker, risk number changes); diversification tank |
| 5 | Chaos Floor | Arcade, neon, slightly absurd | Fat Finger (type order fast, avoid the extra zero); Rumour Mill (guess headline impact); Bull vs Bear arcade; meme-chart gallery |
| 6 | History Gallery | Museum corridors, immersive rooms | 1992, 2008, 2020: short, factual, funny, with a "what we learned" plaque |
| 7 | Chai Lounge | Warm, cosy, wood and soft light | Batch memories board, inside jokes, guestbook, vending machine of funny "tips" |
| Roof | Hall of Fame | Open-air night terrace with skyline | ~32 plaques; Constellation (each person is a star; click for card; group by desk/city); awards wall; time capsule ("open in 2031"); Closing Bell finale with confetti; name search/teleport |

### 4.4 Open-world rules
No fixed order, all floors open from the start · one **passport stamp** per floor with a visible progress glow (HUD and lift buttons) · collecting all stamps unlocks a hidden item on the roof · hints not tutorials (glowing doors, signage, NPC one-liners) · photo mode with avatar and placeholder-branded frame.

### 4.5 HUD and controls (desktop)
`WASD`/arrows move · `Shift` run · mouse drag orbit · `E` interact · `1` to `4` emotes · top bar (title, world clock, passport, photo, help) · location label · interaction prompt · collapsible minimap that switches map per scene · typewriter dialog/captions · batchmate name search. Audio button hidden until sound exists.

### 4.6 Mock F&O engine requirements
- Seeded random-walk price generator (adjustable volatility; same seed gives the same path).
- Premium from a simplified Black-Scholes-style model with **time decay** so theta is felt.
- Virtual wallet, lot size, P&L ledger.
- Round summary ends with an honest takeaway (e.g. *"Leverage dono taraf kaatta hai."*).
- **No live data, no recommendations, clearly labelled as an educational simulation.**

### 4.7 Hinglish voice samples (match this style)
- Loading: *"Signal red hai, train ruki hui hai..."*
- Wrong quiz answer: *"Itna confidence? Market bhi itna nahi rakhta."*
- Lift: *"Lift mein 7 log, 2 meetings, 1 chai."*
- F&O loss: *"Premium gaya, par lesson baaki hai."*
- Commute: *"Uncle ne bag seat pe rakh diya hai."*
- Reception: *"Visitor pass hai? Nahi? Koi baat nahi."*

Rules: short, dry, situational. Facts stay correct (humour is in the framing). No jokes at a named batchmate's expense. All strings live in `src/data/copy/<scope>.json`, never hard-coded in components.

---

## 5. GUARDRAILS (NON-NEGOTIABLE)

| Area | Rule |
|---|---|
| Brand | No real company/campus name, logo or trademarked wording in code, assets, copy, commit messages or docs. Use `useBrand()` and the placeholders. `npm run check:brand` must pass (it reads `scripts/brand-denylist.txt`, which the human fills in locally and does **not** commit to a public repo) |
| Interiors | Invented layouts only. No real floor plans, no photos of the workplace |
| Data | Simulated markets only. No internal tools, clients, products or live exchange data |
| Advice | Educational and labelled as simulation. No tips, ratings, "buy/sell" recommendations |
| People | Consent flags (`name`, `photo`, `quote`) must all be true to display a member field. Anyone can be removed on request. Jokes target situations, not people |
| Approval | Before sharing beyond the batch, the human checks with the programme team/manager |
| Privacy | No login, no personal-data tracking by default. Save lives in the browser. Leaderboard uses opt-in nicknames only |
| Audience | Private link first (batch + leadership). Footer: "Made by TAP Grads 2026, a batch memory project" |
| Accuracy | Station lists, quiz facts and history facts **must be marked `verified: false`** until a human checks them |

---

## 6. SHARED CONTRACTS (agree first, change only via CCR)

These live in `src/contracts/` and are created in Phase 0. **They are types only.** Everyone codes against them in parallel.

```ts
// src/contracts/ids.ts
export type FloorId = 'G' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | 'roof';
export type SceneId =
  | 'landing' | 'stationPicker' | 'avatar' | 'platform' | 'train'
  | 'district' | 'tower' | 'roof';
export type Vec3 = [number, number, number];            // metres, Y up, -Z forward
export interface AABB { min: Vec3; max: Vec3 }

// src/contracts/events.ts: all cross-system signalling goes through the bus
export type GameEvent =
  | { type: 'train.arrived'; station: string }
  | { type: 'scene.entered'; scene: SceneId }
  | { type: 'floor.entered'; floor: FloorId }
  | { type: 'passport.stamped'; floor: FloorId }
  | { type: 'quiz.correct' } | { type: 'quiz.wrong' }
  | { type: 'trade.opened'; side: 'up' | 'down' }
  | { type: 'trade.closed'; pnl: number }
  | { type: 'bell.rung' }
  | { type: 'emote.played'; emote: 1 | 2 | 3 | 4 }
  | { type: 'photo.taken' };
// src/core/events.ts exposes: emit(e), on(type, handler) → unsubscribe

// src/contracts/interactable.ts
export interface Interactable {
  id: string;
  position: Vec3;
  radius: number;          // metres
  verb: string;            // "TALK", "RIDE", "ENTER"
  label: string;           // object name shown in the E prompt
  onInteract: () => void;
}

// src/contracts/scene.ts: what every scene/floor must provide
export interface SceneAnchor { id: string; position: Vec3; rotationY: number }
export interface MapDef {                 // consumed by the minimap UI (Workstream D)
  bounds: [number, number, number, number];     // minX, minZ, maxX, maxZ
  walls: AABB[];
  pois: { id: string; label: string; position: Vec3; kind: 'door' | 'npc' | 'activity' | 'landmark' }[];
}
export interface SceneModule {
  id: SceneId | FloorId;
  Scene: React.ComponentType;
  anchors: SceneAnchor[];                 // must include 'spawn'
  colliders: AABB[];
  map: MapDef;
}

// src/contracts/activity.ts
export interface ActivityResult {
  score?: number; maxScore?: number;
  stamp: boolean;                         // true grants the floor's passport stamp
  takeaway?: string;                      // shown in the result card
}
export interface ActivityProps {
  onComplete: (r: ActivityResult) => void;
  onExit: () => void;
}
export interface ActivityModule {
  id: string;                             // e.g. 'quiz', 'fno'
  floor: FloorId;
  title: string;
  Component: React.ComponentType<ActivityProps>;   // rendered by the UI host as an overlay
}

// src/contracts/data.ts
export interface Station { id: string; name: string; line: 'western'|'central'|'harbour'|'metro'|'other';
  order: number; rideMinutesToGoregaon: number; interchange?: string; verified: boolean }
export interface BatchMember { id: string; name: string; nickname?: string; desk: string; rotation?: string;
  oneLiner?: string; favouriteMemory?: string; award?: string; photo?: string; avatarConfig?: AvatarConfig;
  consent: { name: boolean; photo: boolean; quote: boolean } }
export interface QuizQuestion { id: string; round: 'basics'|'indian'|'rapid'|'acronym'; difficulty: 1|2|3;
  text: string; options: [string,string,string,string]; answerIndex: 0|1|2|3;
  explanation: string; wrongLine: string; tags: string[]; verified: boolean }
export interface AvatarConfig { body: number; skin: number; hairStyle: number; hairColor: number;
  outfit: 'shirt'|'kurta'|'hoodie'|'saree'|'blazer'; lanyard: string;
  accessories: { backpack: boolean; specs: boolean; tie: boolean; chai: boolean } }
export interface PlayerSave { avatar: AvatarConfig; homeStation?: string; stamps: FloorId[];
  fnoWallet: number; nickname?: string; lastFloor?: FloorId; settings: { quality: 'low'|'med'|'high' };
  commuteSeen: boolean }

// src/config/brand.config.ts (values are placeholders on purpose)
export const brand = {
  projectName: '{{PROJECT_NAME}}', companyName: '{{COMPANY}}', campusName: '{{CAMPUS}}',
  batchName: 'TAP Grads 2026', tagline: '{{TAGLINE}}',
  palette: { primary: '#0d131a', accent: '#efb65d', glass: '#8fd3d9' }, logo: null,
};
```

**Conventions**
- Units: **metres**. Y up. Player capsule height 1.7 m, radius 0.35 m. Walk 2.0 m/s, run 4.2 m/s.
- Every scene must export an anchor named `spawn`. Doors/lifts use anchors named `from-<sceneId>` for arrivals.
- Floors and activities **register themselves**: each `index.ts` default-exports its `SceneModule` / `ActivityModule`; `import.meta.glob` finds them. Never edit a registry to add one.
- The **store** (`src/core/store.ts`) has slices owned as follows: `world` (A), `player` (A), `avatar` (B), `journey` (B), `passport` (D), `activity` (C, local state only), `ui` (D). Read any slice, **write only your own** (use the slice's actions).
- All user-visible strings come from `src/data/copy/<scope>.json`.

---

## 7. WORKSTREAMS AND FILE OWNERSHIP

> One owner per workstream. **You may create and edit only files you own.** For anything else, raise a CCR (section 17).

### Workstream A: Engine and World
**Owns:** `src/core/**`, `src/scenes/district/**`, `src/scenes/tower/shell/**`, `src/scenes/tower/lift/**`, `src/config/flags.ts`, `src/assets/**` (shared props)
**Delivers:** canvas, scene manager, clock, day/night, player, collisions, interactables, NPC system, district, tower exterior, lift, quality/perf tools, minimap data (`MapDef`).

### Workstream B: Journey and Avatar
**Owns:** `src/scenes/landing/**`, `src/scenes/stationPicker/**`, `src/scenes/avatar/**`, `src/scenes/commute/**`, `src/data/stations.json`, `src/data/copy/journey.json`, `src/data/copy/commute.json`
**Delivers:** landing, station picker, avatar model + creator, platform, train ride, arrival, emotes, invite link, skip commute.

### Workstream C: Floors and Activities
**Owns:** `src/scenes/tower/floors/00-lobby` to `07-lounge/**`, `src/activities/**`, `src/data/quiz.json`, `src/data/copy/floors.*.json`
**Delivers:** lobby, quiz, charts, history, lounge, trading floor, F&O, risk lab, chaos floor.
*Split option for 2 people:* **C1** = Lobby, Quiz, Charts, History, Lounge · **C2** = Trading Floor, F&O, Risk Lab, Chaos. Each activity is its own folder, so the split is conflict-free.

### Workstream D: UI, Hall of Fame, Content and Delivery
**Owns:** `src/ui/**`, `src/scenes/tower/floors/roof/**`, `src/data/members.json`, `src/data/copy/ui.json`, `src/data/copy/roof.json`, `src/config/tokens.css`, `scripts/**`, `docs/**`, `index.html`, Vercel/CI config
**Delivers:** HUD, dialogs, minimap UI, passport, search, photo mode, roof, plaques, constellation, awards, time capsule, closing bell, member data pipeline, copy bank, accessibility, SEO, deploy.

### Phase 0 owner (Foundation)
One person (any) does Phase 0 **first**, then rejoins their workstream. Phase 0 owns the repo root, `package.json`, `src/contracts/**`, `.github/**`, `CODEOWNERS`. `PROGRESS.md` is shared, but each workstream edits **only its own section**.

### Team-size mapping

| Team | Assignment |
|---|---|
| 4 people | P1 = A · P2 = B · P3 = C · P4 = D |
| 3 people | P1 = A · P2 = B + D(UI parts) · P3 = C + D(roof/content) |
| 2 people | P1 = A + B · P2 = C + D |
| 1 person / sequential LLM sessions | Follow slice order (section 10) |
| 5+ people | Split C into C1 and C2 |

### Shared-file hotspots (high conflict risk, so controlled)
| File | Rule |
|---|---|
| `package.json`, lockfile | Dependency additions need a PR labelled `deps` and a one-line reason. On lockfile conflict, take main's lockfile and re-run install |
| `src/contracts/**` | CCR only; all owners review |
| `src/App.tsx` | Phase 0 owner only; it should be tiny and never need edits (self-registration) |
| `src/core/store.ts` | A owns the file; slices are in separate files per owner (`store/world.ts`, `store/avatar.ts`, ...) |
| `PROGRESS.md` | Edit only your own workstream's section (checklist + session log). Never hand-edit counts; run `node scripts/progress.mjs` |

---

## 8. GIT AND COLLABORATION RULES

- **Branches:** `main` is protected and always builds. Work on `ws-<a|b|c|d>/<TASK-ID>-<slug>` (e.g. `ws-a/A-04-player-controller`).
- **PRs:** one task per PR, title `[A-04] Player controller`. Fill the PR template: what, how to test, screenshots/GIF for visuals, files touched.
- **Commits:** `[A-04] message`. Small and frequent.
- **Rebase daily** from `main`. Resolve conflicts in your own files only; if the conflict is in someone else's file, you changed something you don't own: revert it and file a CCR.
- **Review:** another workstream owner reviews each PR (30-minute turnaround target). Contract PRs need all owners.
- **Merge order for dependencies:** merge the *provider* before the *consumer*. Until a provider lands, consumers use the stub that Phase 0 created.
- **Feature flags:** unfinished floors/features ship behind `flags.ts` so `main` stays demoable.
- **CODEOWNERS** maps each folder in section 7 to its owner so GitHub auto-requests the right reviewer.
- **No force-push to main.** No secrets in the repo.

---

## 9. TASK BOARD

This section is the **spec** for every task. Status is **not** tracked here: tick tasks in `PROGRESS.md`.
**Deps** = tasks that must be done first (or stubbed). **Done when** = acceptance criteria.

### PHASE 0: Foundation (one person, do first, about 1 day)

- **0-01 Scaffold repo.** Vite + React + TS, install `three @react-three/fiber @react-three/drei zustand framer-motion`, dev deps `vitest eslint prettier typescript`. Path alias `@/` → `src/`. Scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `check:brand`, `progress` (runs `node scripts/progress.mjs`).
  *Done when:* `npm run dev` shows a blank canvas; all scripts run green.
- **0-02 Folder structure + governance.** Create every folder from section 3 with a `.gitkeep`, `CODEOWNERS`, PR template, `docs/` containing this file, and commit `PROGRESS.md` (repo root) plus `scripts/progress.mjs`.
  *Done when:* structure matches section 3 exactly.
- **0-03 Contracts + bus + store skeleton.** Create `src/contracts/*` exactly as in section 6; implement `src/core/events.ts` (`emit`, `on`); create store with empty slices in separate files.
  *Done when:* types compile; a Vitest test proves `emit`/`on`/unsubscribe.
- **0-04 Self-registration.** `import.meta.glob` loaders for scenes/floors (`SceneModule`), activities (`ActivityModule`) and copy JSON; helper `getFloor(id)`, `getActivities(floor)`, `t('scope.key')`.
  *Done when:* adding a dummy floor folder shows up with zero edits to shared files.
- **0-05 Brand config.** `brand.config.ts`, `useBrand()`, placeholder `<Logo/>` shape, `scripts/checkBrand.ts` reading `scripts/brand-denylist.txt`.
  *Done when:* changing `companyName` changes every place it is shown; check script fails on a denylisted word.
- **0-06 Design tokens.** `tokens.css` with the night palette (`#0d131a`, `#111b24`, marigold `#efb65d`, gold `#f5dbab`, glass `#8fd3d9`, ground `#1f2d2b`), type scale (DM Sans + a serif accent), spacing, z-index layers.
  *Done when:* a sample HUD button renders with tokens.
- **0-07 CI + deploy.** GitHub Action: lint, typecheck, test, build. Vercel preview per PR.
  *Done when:* a PR shows a green check and a preview URL.

### WORKSTREAM A: Engine and World

- **A-01 Canvas shell + scene manager.** State machine over `SceneId`, fade transitions, mounts the active `SceneModule`. *Deps:* 0-04. *Done when:* switching scene ids via a debug panel works with a fade.
- **A-02 World clock.** 0 to 24h value in store, time scale, starts from real local time, debug fast-forward. *Deps:* 0-03. *Done when:* unit tests cover wrap-around and scaling; `useWorldTime()` hook works.
- **A-03 Day/night rig.** Sky gradient, sun/moon, ambient + directional light, fog, star field, window-emissive and street-lamp factors from the clock. *Deps:* A-02. *Done when:* a full cycle looks good and runs at 60 fps; exports `useSkyState()` for other scenes.
- **A-04 Player controller + camera.** WASD/arrows, run, acceleration, third-person follow camera, mouse-drag orbit, camera collision. *Deps:* A-01, A-05 stub. *Done when:* feels smooth; avatar slot accepts any `Object3D`.
- **A-05 Collisions.** Capsule vs AABB, scene colliders registered from `SceneModule.colliders`, sliding along walls. *Deps:* 0-03. *Done when:* Vitest covers corner cases; no tunnelling at run speed.
- **A-06 Interactable system.** Nearest-in-range + facing check, exposes current `Interactable` to the HUD, `E` triggers `onInteract`. *Deps:* A-04. *Done when:* two overlapping interactables pick the nearest one.
- **A-07 NPC system.** `<Npc>` with idle animation, nameplate, lines from copy JSON, cycles lines on interact, emits events. *Deps:* A-06. *Done when:* used by at least 3 NPCs in the district.
- **A-08 District environment.** Station exit, skywalk, autorickshaw stand, chai/vada pav carts, plaza + bull-and-bear sculpture (procedural), roads, lamps, side lanes. Exports `SceneModule` with colliders, anchors (`spawn`, `from-train`, `tower-door`), `MapDef`. *Deps:* A-03, A-05, A-07. *Done when:* a full walkaround works; the tower is visible from everywhere.
- **A-09 Tower exterior + entrance.** Glass tower with logo slot, emissive windows tied to the clock, door interactable that transitions into the lobby. *Deps:* A-08. *Done when:* the door loads floor G.
- **A-10 Tower shell + lift.** Floor loader (one mounted, others unloaded, cache visited), lift cabin with floor selector UI hook, ride animation that hides loading, stair portals between floors, `floor.entered` event. *Deps:* A-01, 0-04. *Done when:* any registered floor is reachable from any other; passport glow state is read from the store.
- **A-11 Perf + quality.** Instancing helpers, quality presets (render scale, shadows, effects), dev FPS overlay. *Deps:* A-01. *Done when:* the low preset holds 60 fps on integrated graphics.
- **A-12 District Easter eggs.** Pigeon "predictor", vendor proverbs, hidden interactables. Copy in `copy/district.json`. *Deps:* A-08. *Done when:* at least 5 discoverable gags.
- **A-13 Rain mode.** Random rain with particles, wet-ground tint, lamp glow. *Deps:* A-03. *Done when:* toggled by the clock RNG and a setting.
- **A-14 MapDef pipeline.** Helper to derive `MapDef` from colliders + POIs, so every scene's minimap data is consistent. *Deps:* A-05. *Done when:* Workstream D's minimap renders district and one floor from it.

### WORKSTREAM B: Journey and Avatar

- **B-01 Stations data.** `stations.json` for all Western, Central (incl. Trans-Harbour if sensible), Harbour and Metro lines in order, with `rideMinutesToGoregaon`, interchanges, `verified:false`. *Deps:* 0-03. *Done when:* schema-validated; human has a "verify me" list. *(LLM caution: do not invent; flag uncertainty.)*
- **B-02 Landing.** Funny line + CTA *"Station chuno, boss"*, animated skyline backdrop, invite-link welcome. *Deps:* 0-06. *Done when:* looks good at 1366x768 and 1920x1080; `?from=` works.
- **B-03 Station picker.** Stylised map, line tabs, search, "Other / by road". Saves `homeStation`. *Deps:* B-01. *Done when:* every station is selectable by mouse and keyboard.
- **B-04 Avatar model + catalog.** `AvatarConfig` catalog (options listed in section 2). *Deps:* 0-03. *Done when:* catalog documented in `copy/journey.json`.
- **B-05 Avatar 3D.** Procedural low-poly character parameterised by `AvatarConfig`; animations: idle (phone, tie fix, facepalm), walk, run, emotes. Exposes `<Avatar config animation/>`. *Deps:* B-04. *Done when:* A's player controller can mount it.
- **B-06 Avatar creator UI.** Live preview, randomise, save to localStorage, "looks good" CTA. *Deps:* B-05. *Done when:* config persists across reloads.
- **B-07 Platform scene.** Platform, tracks, benches, vendors, NPC commuters (uses A-07), captions. *Deps:* A-07 (stub OK), B-03. *Done when:* walkable, with the train arriving.
- **B-08 Train ride.** Window view, scrolling stations from chosen station to Goregaon, duration scaled and capped (60 to 90 s), sky from world clock, commuter captions, interchange beat for lines that need one. *Deps:* B-01 (A-03 optional: use a placeholder sky until it lands). *Done when:* works for the farthest station in under 90 s.
- **B-09 Arrival transition.** Doors open, spawn at district `from-train` anchor, "Follow the lights" hint. *Deps:* B-08, A-08. *Done when:* the player gets control with no camera pop.
- **B-10 Emotes.** Keys 1 to 4, short bubble text, emits `emote.played`. *Deps:* B-05, A-04. *Done when:* works in every scene.
- **B-11 Skip commute.** After the first completed ride set `commuteSeen`; show Skip. *Deps:* B-08. *Done when:* skip lands at the district spawn.

### WORKSTREAM C: Floors and Activities

- **C-01 Floor template.** Documented scaffold: room shell, windows (sky from A-03), spawn anchor, colliders, `MapDef`, theme tokens, interactable placement. Others copy it. *Deps:* A-05 stub, 0-04. *Done when:* `docs/FLOOR_TEMPLATE.md` + a working empty floor.
- **C-02 Lobby (G).** Directory wall (floors as a funny menu), reception NPC, passport kiosk interactable (calls D's passport API). *Deps:* C-01, A-07, D-04. *Done when:* the player can issue the passport and see stamps.
- **C-03 Quiz engine + data.** Rounds, lifelines (Audience Poll, Phone a Friend text reply, 50-50), scoring, streaks; `quiz.json` with **at least 60 questions** across the four rounds (`verified:false`). *Deps:* 0-03. *Done when:* Vitest covers scoring and lifelines.
- **C-04 Quiz Arena.** Game-show studio scene + quiz UI as `ActivityModule`; anchor commentary from copy. *Deps:* C-01, C-03. *Done when:* a full run grants the stamp.
- **C-05 Chart toolkit.** Seeded candle generator + candle renderer (canvas/SVG) reused by C-06, C-11. *Deps:* 0-03. *Done when:* same seed gives the same chart; unit tested.
- **C-06 Chart Academy.** Observatory-classroom scene, 4 lessons, **Spot the Pattern** with score and rank. *Deps:* C-01, C-05. *Done when:* a full run grants the stamp.
- **C-07 History Gallery.** Three rooms (1992, 2008, 2020), timelines, "what we learned" plaques, short funny factual copy with sources noted in `docs/history-sources.md`. *Deps:* C-01. *Done when:* a human fact-check pass is recorded.
- **C-08 Chai Lounge.** Cosy scene, memories board (reads from `members.json` consent-gated), inside-jokes wall, guestbook (local first), vending machine tips (copy). *Deps:* C-01 (use a fake member list until D-08 lands). *Done when:* walkable with all four interactions.
- **C-09 Trading Floor scene.** Desk clusters, ticker wall (simulated tape), bell interactable (emits `bell.rung`). *Deps:* C-01. *Done when:* the hero floor reads as the centrepiece.
- **C-10 F&O engine.** Seeded price sim, premium model with decay, wallet, lots, P&L ledger, round resolution. *Deps:* 0-03. *Done when:* Vitest proves determinism, decay direction and P&L math.
- **C-11 F&O game UI.** Up/Down, strike, expiry, live chart (C-05), result card with honest takeaway, simulation label, opt-in nickname leaderboard (local stub). *Deps:* C-10, C-05, C-09. *Done when:* a full round plays; the stamp is granted after one completed round.
- **C-12 Risk Lab.** Payoff-as-terrain walkway (call = slide, put = cliff), shock slider (lights flicker, risk number), diversification tank. *Deps:* C-01. *Done when:* all three experiments run and each ends with a one-line takeaway.
- **C-13 Chaos Floor.** Arcade scene + Fat Finger, Rumour Mill, Bull vs Bear, meme-chart gallery. *Deps:* C-01. *Done when:* each game has a score and a funny result line.

### WORKSTREAM D: UI, Hall of Fame, Content, Delivery

- **D-01 HUD shell.** Top bar (title from brand, world clock, passport, photo, help), location label, E prompt (reads A-06), walk tip. *Deps:* 0-06. *Done when:* HUD works over any scene; no audio button shown.
- **D-02 Dialog system.** Typewriter dialog/captions, toasts, modal primitives, activity overlay host (renders `ActivityModule.Component`). *Deps:* 0-04. *Done when:* an activity can be opened and closed from any interactable.
- **D-03 Minimap UI.** Collapsible, per-scene `MapDef`, player marker and POIs. *Deps:* A-14 (stub with a fake `MapDef` until then). *Done when:* it switches map on scene change.
- **D-04 Passport.** Store slice, `stamp(floor)` API (listens to `ActivityResult.stamp`), booklet UI, glow state exposed to the lift, "all stamps" secret-unlock flag. *Deps:* D-02. *Done when:* stamps persist and unlock the roof secret.
- **D-05 Help + settings.** Controls overlay, quality setting, reduced-motion toggle. *Deps:* D-01. *Done when:* the quality setting changes A's preset.
- **D-06 Photo mode.** Hide HUD, capture canvas, placeholder-branded frame with avatar, download PNG, emits `photo.taken`. *Deps:* D-01. *Done when:* the PNG downloads at the right resolution.
- **D-07 Roof scene.** Night terrace, skyline, stars. Exports `SceneModule`. *Deps:* C-01 (template), A-03. *Done when:* looks good and the player can walk the terrace.
- **D-08 Plaques + member data.** 32 placeholder members in `members.json`, plaque meshes with initials/avatar, interaction card UI, consent gate. *Deps:* D-07, D-02. *Done when:* all 32 plaques show, and a member with `consent.name=false` shows "Private".
- **D-09 Constellation.** Stars mapped to members, hover/click card, grouping by desk/city. *Deps:* D-08. *Done when:* 32 stars are selectable with no performance drop.
- **D-10 Awards, time capsule, Closing Bell.** Awards wall, time capsule (note saved locally, export as text), Closing Bell finale with confetti and the final text. *Deps:* D-08. *Done when:* the finale plays and can be replayed.
- **D-11 Name search + teleport.** Search batchmates; teleport to the plaque anchor with a fade. *Deps:* D-08, A-10. *Done when:* fuzzy search works for typos.
- **D-12 Member pipeline.** Form template (Google Form/Tally fields), `scripts/importMembers.ts` (CSV → `members.json`, image resize/optimise), `scripts/validateConsent.ts`. *Deps:* 0-03. *Done when:* a sample CSV produces valid JSON; invalid consent fails.
- **D-13 Copy bank + style check.** Collect/normalise all `copy/*.json`, add a lint that flags missing keys and banned words. *Deps:* 0-04. *Done when:* the lint runs in CI.
- **D-14 Accessibility + polish.** Keyboard navigation for all UI, focus management, contrast, reduced motion, text scaling. *Deps:* D-01..D-06. *Done when:* a keyboard-only run of the journey is possible.
- **D-15 Meta + SEO + footer.** Title, description, OG image (generic), favicon, footer credit, `noindex` until approval. *Deps:* 0-05. *Done when:* link previews render.
- **D-16 Mobile prep (later phase).** Touch joystick, drag-look area, responsive HUD. *Deps:* Slice 6. *Done when:* playable on a phone.

### CROSS-CUTTING (after slices land)

- **X-01 Integration pass.** Full run-through; fix seams. *(Phase owner rotates.)*
- **X-02 Performance pass.** Profile each floor; budget check.
- **X-03 QA checklist** (section 12).
- **X-04 Content review with the batch** (humour check, consent, removals).
- **X-05 Approval check** with the programme team/manager (human).
- **X-06 Launch.** Private link, then wider if approved.

---

## 10. SLICE PLAN (ORDER OF DELIVERY)

| Slice | Goal | Tasks |
|---|---|---|
| **0** | Foundation | 0-01 to 0-07 |
| **1** | Visitor can pick a station, build an avatar and arrive at the platform exit | B-01 to B-09, A-01, A-02, D-01, D-02 (placeholder sky until A-03 lands) |
| **2** | Outdoor district and tower exterior feel good | A-03 to A-09, A-11, A-12, A-14, D-03, D-05 |
| **3** | Lobby, lift, Trading Floor (F&O) and Quiz Arena playable | A-10, C-01 to C-05, C-09 to C-11, D-04 |
| **4** | Remaining floors | C-06 to C-08, C-12, C-13, A-13, B-10, B-11 |
| **5** | Hall of Fame with 32 placeholders | D-07 to D-11, D-12 |
| **6** | Polish, perf, photos in, mobile | D-06, D-13 to D-16, X-01 to X-06 |

*The slice mapping is mirrored in `scripts/progress.mjs` (`SLICES`). Update both together.*

**Critical path:** 0-03 → A-01/A-05 → A-04 → A-08 → A-10 → floors → D-08 → finale.
**Parallel from day 1 after Phase 0:** B-01..B-06, C-03, C-05, C-10, D-01, D-02, D-12 (all independent of the 3D engine).

---

## 11. DEFINITION OF DONE (RUN BEFORE EVERY PR)

- [ ] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run check:brand` all pass.
- [ ] Pure logic (clock, collisions, F&O, quiz, chart seed, search) has Vitest tests.
- [ ] No hard-coded user-facing strings (all in `copy/*.json`).
- [ ] No console errors/warnings in the browser.
- [ ] 60 fps on the `low` quality preset in the scene you touched (note the machine).
- [ ] Only files in your workstream changed (or CCR filed).
- [ ] For visual work: screenshot or GIF attached to the PR.
- [ ] Task ticked in `PROGRESS.md` + a row added to your stream's session log there; `node scripts/progress.mjs` runs clean (no warnings).
- [ ] Guardrails (section 5) respected, especially brand, data and tone.

---

## 12. QA CHECKLIST (X-03)

1. Cold start → landing → station → avatar → train → arrival without a refresh, for a Western, Central, Harbour and Metro station and "Other".
2. Reload mid-journey: avatar and passport persist.
3. Walk the whole district; no stuck points; tower visible; rain on/off.
4. Visit every floor by lift and by stairs; passport stamps accumulate; the secret unlocks at full stamps.
5. Each activity: start, quit midway, finish, replay.
6. F&O: determinism with the same seed, wallet cannot go negative, takeaway shows every round.
7. Roof: 32 plaques, constellation, search/teleport, time capsule, Closing Bell.
8. Consent: toggle each flag off and confirm the field disappears.
9. Keyboard-only run; reduced-motion; 1366x768 and 1920x1080.
10. `check:brand` clean; no real photos or names of the workplace anywhere.

---

## 13. READY-TO-USE PROMPTS FOR OTHER LLM SESSIONS

> Paste the **entire contents of this file AND `PROGRESS.md`** first, then one of the prompts below. "Session Log entry" in any prompt means a row in your stream's log in `PROGRESS.md`.

### 13.1 Universal pickup prompt (use when a session limit ran out)

```
You are a senior software engineer and designer continuing an existing project.
The file above (PROJECT_HANDOFF.md) is the single source of truth: concept, decisions,
contracts, ownership and task board. Nothing else is known to you.

Your assignment: Workstream <A|B|C|D> (if I did not specify, ask once, then proceed).

Do this:
1. Read sections 1 to 8 of the handoff file and all of PROGRESS.md (statuses, logs, CCRs).
   Summarise in 5 lines what is already done.
2. In PROGRESS.md find the FIRST unchecked task in my workstream, then read its spec and
   "Deps" in section 9 of the handoff file (deps must be done or stubbed). State its ID and
   your plan in under 10 lines.
3. Implement it completely. Provide FULL file contents for every file you create or change
   (path + code), not diffs, so I can paste them. Use TypeScript, React, react-three-fiber.
4. Obey section 7 ownership strictly. If you need a change in a file you don't own,
   do NOT edit it: write a Contract Change Request (section 17 format) and continue with a stub.
5. Obey section 5 guardrails (no real brand names, no real photos, simulated data only,
   Hinglish funny text-only tone, no audio in v1, no investment advice).
6. Put every user-visible string in the right src/data/copy/<scope>.json.
7. Add Vitest tests for pure logic. Provide commands to run lint, typecheck, test, build.
8. Finish with: (a) a checklist against the task's "Done when", (b) the exact row to
   append to my stream's session log in PROGRESS.md, (c) my stream's updated checkbox
   lines in PROGRESS.md, (d) the next recommended task ID.
Do not expand scope. Do not rename folders. Do not change contracts silently.
If a requirement is ambiguous, pick the recommendation in this file and note it.
```

### 13.2 Workstream A prompt (Engine and World)

```
Act as a real-time 3D engineer (React Three Fiber, Three.js, performance-minded).
You own Workstream A in PROJECT_HANDOFF.md: src/core/**, src/scenes/district/**,
src/scenes/tower/shell/**, src/scenes/tower/lift/**.
Build the next unchecked A-task. Priorities: smooth third-person movement, robust
capsule-vs-AABB collisions, a world clock that drives sky/lights/windows, a compact
and charming Mumbai-style district built from procedural low-poly geometry with
emissive materials, and a lift/floor loader that hides interior loading.
Constraints: 60 fps on integrated graphics, instancing for repeated props, no external
assets required, units in metres, anchors named per section 6, export SceneModule.
Write unit tests for clock and collisions. Output full files, then the Session Log entry.
```

### 13.3 Workstream B prompt (Journey and Avatar)

```
Act as a product-minded front-end/3D developer with a good sense of humour.
You own Workstream B in PROJECT_HANDOFF.md: landing, station picker, avatar, commute
scenes and stations data. Build the next unchecked B-task.
Priorities: a delightful first 90 seconds. Landing with a funny Hinglish line, a clear
station picker (every Mumbai suburban line + Metro + Other), a fast playful avatar
creator with live 3D preview saved to localStorage, a short capped train ride with funny
commuter captions and a sky that follows the world clock, and a clean arrival handoff.
Never invent station data silently: mark uncertain items verified:false and list them
for a human to check. All text goes to copy JSON. Output full files and the Session Log entry.
```

### 13.4 Workstream C prompt (Floors and Activities)

```
Act as a game designer + educator + developer. You own Workstream C in
PROJECT_HANDOFF.md: floors 00-lobby to 07-lounge and src/activities/**.
Build the next unchecked C-task. Every floor starts from the floor template (C-01) and
exports a SceneModule; every activity exports an ActivityModule and returns an
ActivityResult (with stamp:true on completion). Each activity runs 60 to 90 seconds and
ends with one honest, funny takeaway (e.g. "Leverage dono taraf kaatta hai.").
Finance content must be accurate and educational; mark unverified facts verified:false.
F&O is a clearly labelled simulation using seeded price paths and a decaying-premium
model, never advice. Put pure logic in testable modules with Vitest tests.
Output full files and the Session Log entry.
```

### 13.5 Workstream D prompt (UI, Hall of Fame, Content, Delivery)

```
Act as a UI engineer + accessibility-minded designer + data-pipeline author. You own
Workstream D in PROJECT_HANDOFF.md: src/ui/**, the roof scene, members data, scripts, docs,
SEO and deploy config. Build the next unchecked D-task.
Priorities: a HUD inspired by compact game HUDs (top bar, location label, E prompt,
collapsible minimap), a passport system driven by ActivityResult.stamp, and a heartfelt
Hall of Fame roof (32 plaques, constellation, awards, time capsule, Closing Bell) that is
consent-gated and looks complete with placeholders. Keyboard accessibility and reduced
motion are required. Scripts must validate consent and never publish a field whose
consent flag is false. Output full files and the Session Log entry.
```

### 13.6 Phase 0 prompt (Foundation)

```
You are bootstrapping the repo described in PROJECT_HANDOFF.md. Complete tasks 0-01 to 0-07
in order. Create exactly the folder structure in section 3 and the contract files in section 6
verbatim. Implement the event bus and the self-registration loaders (import.meta.glob).
Give me the full package.json, config files, GitHub Action, CODEOWNERS, PR template and every
source file. Then give the Session Log entry and tick the boxes.
```

### 13.7 Review prompt (for a second LLM or human reviewer)

```
Review the attached PR/diff against PROJECT_HANDOFF.md. Check: (1) only the owner's files
changed; (2) contracts unchanged; (3) guardrails in section 5 (brand, data, advice, consent,
tone, no audio); (4) Definition of Done in section 11; (5) performance and collision risks;
(6) copy is in JSON; (7) tests exist for pure logic. Output: PASS/FAIL, a bullet list of
blocking issues with file/line, and optional improvements. Be concise and specific.
```

### 13.8 Content-writer prompt (jokes, quiz, copy)

```
Write Hinglish copy for <scope> following section 4.7 of PROJECT_HANDOFF.md: short, dry,
situational, funny, never mocking a named person, facts correct. Output valid JSON only,
keyed as in src/data/copy/<scope>.json, 3 variants per key. For quiz questions use the
QuizQuestion schema with verified:false and a one-line explanation and wrongLine.
```

---

## 14. TECHNICAL NOTES FOR IMPLEMENTERS

- **Procedural-first art:** build props from primitives with emissive materials; keep geometry counts low; use `InstancedMesh` for lamps, windows, desks, stars, candles.
- **Lighting:** exterior from the clock rig; interiors use baked-look ambient + emissive signage; window panes sample the sky colour.
- **Camera:** spring-follow behind the avatar; raycast to the player to push the camera in front of walls.
- **Interactables:** one global system; scenes only declare `Interactable[]`.
- **Activity host:** activities render as DOM overlays (D-02) above the canvas and communicate only via `ActivityProps`. They must not touch the world scene.
- **Lift:** the loading illusion is the contract: show the cabin UI while the next floor mounts; only then open the doors.
- **Persistence:** one `PlayerSave` key in `localStorage`, versioned (`v1`). Wrap reads in try/catch.
- **Event bus:** emit freely, even if nothing listens yet. Audio will subscribe later.
- **Testing:** Vitest for logic; manual QA for visuals (section 12).
- **Station data caution:** do not trust memory for station order or ride times. Mark `verified:false` and have a human check against official timetables.
- **Registry (built in Phase 0):** `src/core/registry.ts` exposes `getScene`, `getFloor`, `listFloors({includeDisabled})`, `getActivities(floor?)`, `getActivity(id)` and `getRegistryIssues()`. It globs `src/scenes/**/index.{ts,tsx}` and `src/activities/**/index.{ts,tsx}` eagerly and expects a **default export**. Keep those `index.ts` files light (static data + `React.lazy` for heavy components). A scene without a `spawn` anchor, a duplicate id or a malformed default export is reported in dev via `console.error` and `getRegistryIssues()`. `listFloors()` hides floors whose flag in `src/config/flags.ts` is false.
- **Copy (built in Phase 0):** `import { t } from '@/core/copy'`; `t('scope.path.key', { name })`. Leaves are a string or an array of variants (one picked at random). Missing keys show as `⟦scope.key⟧`.
- **Persistence (built in Phase 0):** `startPersistence()` runs once in `main.tsx`. It hydrates the store from the versioned save and writes changes back (debounced). Add new persisted fields in `PlayerSave` (contract), `sanitizeSave` and `selectSave` together.
- **Vitest cache gotcha:** `fsModuleCache` is turned off in `vite.config.ts` because the persistent cache froze `import.meta.glob` results. Do not re-enable it.
- **History/quiz caution:** mark facts `verified:false` and keep sources in `docs/`.

---

## 15. RISKS AND MITIGATIONS

| Risk | Mitigation |
|---|---|
| Performance on office laptops | Low-poly, instancing, quality toggle, one floor mounted at a time |
| Scope creep | One working activity per floor first; deepen later |
| Content volume | JSON-first, ask batchmates to contribute questions and jokes |
| Brand/approval trouble | Placeholders, invented interiors, simulated data, early check with the programme team |
| Late consent/photos | Placeholder plaques; consent flags gate everything |
| Merge conflicts | Ownership map, self-registration, per-owner store slices, CCR process |
| LLM drift between sessions | This file + `PROGRESS.md`, contracts, per-stream session logs, small tasks with acceptance criteria |
| Mobile pain later | Modular HUD/input now; touch in D-16 |

---

## 16. LIVE STATUS LIVES IN `PROGRESS.md`

To avoid merge conflicts, this spec file is **not** edited to track progress. Use `PROGRESS.md`:
- per-workstream checklists (tick **your own section only**),
- per-workstream session logs (add a row at the end of every session, including anything half-done and the exact next step),
- the CCR log and the build-time decision log,
- `node scripts/progress.mjs` prints the dashboard (per workstream, per slice, in progress, blocked, next task per stream).

Edit **this** file only when the *spec* changes (scope, contracts, task definitions, guardrails). Do it through a PR and bump the version at the top.

---

## 17. CONTRACT CHANGE REQUESTS (CCR) AND DECISION LOG

**When to file:** you need a new field, event, anchor or slice action that belongs to someone else's files or to `src/contracts/**`.

**Where to file:** append to the CCR section of `PROGRESS.md` (not here), with IDs `CCR-<stream>-<n>` (e.g. `CCR-B-1`) so numbers never clash. **Format:**
```
CCR-<stream>-<n> | <date> | affects <files/contracts>
Need: <one line>
Proposed change: <exact type/code>
Workaround until merged: <stub you are using>
Status: open | accepted | rejected  (decided by: <owner(s)>)
```

**Open CCRs:** see `PROGRESS.md`.

**Planning-phase decision log** (build-time decisions go in `PROGRESS.md`):

| Date | Decision | Reason |
|---|---|---|
| 2026-10-23 | Procedural low-poly assets in v1 | Removes Blender dependency; keeps load small; easy for LLM sessions to produce |
| 2026-10-23 | Self-registering floors/activities/copy | Prevents merge conflicts and shared-file edits |
| 2026-10-23 | No audio in v1 but an event bus | Add sound later with no rework |

---

## 18. GLOSSARY

- **TAP Grads:** the graduate programme batch this project celebrates.
- **F&O:** futures and options. In this project: a *simulated* mock game with virtual money.
- **Passport:** per-floor stamp collection that nudges exploration.
- **Anchor:** a named position/rotation in a scene used for spawns and transitions.
- **CCR:** Contract Change Request (section 17).
- **Slice:** a milestone that delivers something demoable (section 10).
- **Workstream:** a folder-owned area of work (A, B, C, D).

*End of file. Keep this document alive: if reality changes, change it here first.*
