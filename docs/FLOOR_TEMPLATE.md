# Floor template (C-01)

How to add a tower floor. A floor draws its room and registers its props; the **tower shell** supplies
the player, camera, collisions, the E prompt, the lift panel and the floor banner.

## Steps

1. Folder: `src/scenes/tower/floors/<NN-name>/` (names are fixed: `00-lobby`, `01-quiz`, ...). Copy `00-lobby/`.
2. `layout.ts` (pure data, unit testable):
   - `SIZE` (width, depth, height). The room is centred on x = z = 0.
   - `ANCHORS`: required `spawn`, `from-lift` (where the lift drops you) and `lift` (a point 1 to 2 m in
     front of the lift door; the shell puts the "RIDE Lift" prompt there). Facing: forward = (sin yaw, cos yaw).
   - `COLLIDERS`: `...wallColliders(SIZE)` from `shell/roomKit.ts` plus `boxAt(x, z, w, d, h)` for furniture.
   - `MAP`: `{ bounds: roomBounds(SIZE), walls: COLLIDERS, pois: [...] }` for the minimap.
3. `<Name>Scene.tsx`: default-export a component that returns `<Room size={SIZE} windows>` (from
   `shell/FloorRoom.tsx`) with your props as children, plus a `<LiftDoor position=.../>` and a `<SkyRig/>` if
   there are windows. Register interactables with `registerInteractable` inside `useEffect` and return the
   unregister function.
4. `index.ts` (light!): default-export a `SceneModule` with `id` = the floor id (`'G'`, `'1'`..`'7'`,
   `'roof'`), lazy `Scene` (and optional lazy `Overlay`), `anchors`, `colliders`, `map`.
5. Flip `flags.floors.<id>` to `true` in `src/config/flags.ts` in the PR that makes the floor playable.
   Until then the lift shows the floor as "Renovation chal rahi hai".
6. Copy goes in `src/data/copy/floors.<name>.json`; floor names live in `copy/tower.json`.

## Rules

- Do not mount your own `PlayerController`; the shell does.
- Keep one `Room` per floor. Call `goToScene` only for leaving the tower; use `goToFloor` (from
  `shell/floorManager.ts`) for other floors.
- An activity opens as an overlay through the registry's `ActivityModule` (see `contracts/activity.ts`).
- Working example: `00-lobby/`.
