import { WorldCanvas } from '@/core/WorldCanvas';
import { HudLayer } from '@/ui/hud/HudLayer';
import { MobileNotice } from '@/ui/mobile/MobileNotice';

/**
 * Intentionally tiny. Phase 0 owner only. It should never need editing:
 * Workstream A fills WorldCanvas, Workstream D fills HudLayer, and scenes/floors/activities
 * register themselves through src/core/registry.ts.
 */
export default function App() {
  return (
    <>
      <WorldCanvas />
      <HudLayer />
      <MobileNotice />
    </>
  );
}
