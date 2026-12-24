// Run once from the project folder:  node fix-case.mjs
// Renames component files whose names clashed with a logic file differing only by capitals
// (a problem on Windows/macOS), and updates the imports.
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';

const renames = [
  ['src/ui/dialogs/Toasts.tsx', 'src/ui/dialogs/ToastHost.tsx'],
  ['src/ui/minimap/Minimap.tsx', 'src/ui/minimap/MinimapView.tsx'],
  ['src/core/Rain.tsx', 'src/core/RainLayer.tsx'],
  ['src/activities/chaos/BullBear.tsx', 'src/activities/chaos/BullBearGame.tsx'],
  ['src/activities/chaos/FatFinger.tsx', 'src/activities/chaos/FatFingerGame.tsx'],
];
const edits = [
  ['src/ui/hud/HudLayer.tsx', "'@/ui/dialogs/Toasts'", "'@/ui/dialogs/ToastHost'"],
  ['src/ui/hud/HudLayer.tsx', "'@/ui/minimap/Minimap'", "'@/ui/minimap/MinimapView'"],
  ['src/scenes/tower/floors/08-roof/RoofScene.tsx', "'@/core/Rain'", "'@/core/RainLayer'"],
  ['src/core/SkyRig.tsx', "'./Rain'", "'./RainLayer'"],
  ['src/activities/chaos/ChaosActivity.tsx', "'./BullBear'", "'./BullBearGame'"],
  ['src/activities/chaos/ChaosActivity.tsx', "'./FatFinger'", "'./FatFingerGame'"],
];

for (const [from, to] of renames) {
  if (existsSync(from)) {
    renameSync(from, to);
    console.log('renamed', from, '->', to);
  } else console.log('skip (already done?)', from);
}
for (const [file, a, b] of edits) {
  const s = readFileSync(file, 'utf8');
  if (s.includes(a)) {
    writeFileSync(file, s.split(a).join(b));
    console.log('updated', file);
  }
}
console.log('Done. Restart `npm run dev`.');
