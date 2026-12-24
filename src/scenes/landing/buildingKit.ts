import { BoxGeometry, CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { seededRandom, type Building } from './skyline';

/** World metres covered by one repeat of the window texture (16 cells x 1.6 m). */
export const TEX_WORLD = 25.6;
const CELLS = 16;
const CELL_PX = 16;

/** 16x16 grid of windows; roughly a third are lit. Cell (0,0) is always dark (used for roofs). */
export function makeWindowTexture(): CanvasTexture {
  const rand = seededRandom(1234);
  const size = CELLS * CELL_PX;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, size, size);
    for (let cy = 0; cy < CELLS; cy++) {
      for (let cx = 0; cx < CELLS; cx++) {
        if (cx === 0 && cy === 0) continue;
        const r = rand();
        if (r > 0.34) continue;
        ctx.fillStyle = r < 0.05 ? '#8fd3d9' : r < 0.2 ? '#ffcf7a' : '#ffe2a8';
        ctx.fillRect(cx * CELL_PX + 3, cy * CELL_PX + 3, CELL_PX - 6, CELL_PX - 7);
      }
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Box whose UVs are scaled to world size so windows keep a constant size on any building. */
export function makeBuildingGeometry(b: Building): BoxGeometry {
  const g = new BoxGeometry(b.w, b.h, b.d);
  const uv = g.attributes.uv!;
  // BoxGeometry face order: +x, -x, +y, -y, +z, -z (4 vertices each)
  const faceU = [b.d, b.d, 0, 0, b.w, b.w];
  for (let face = 0; face < 6; face++) {
    for (let k = 0; k < 4; k++) {
      const i = face * 4 + k;
      if (face === 2 || face === 3) {
        uv.setXY(i, 0.01, 0.01); // roof and base: the always-dark texel
      } else {
        uv.setXY(
          i,
          uv.getX(i) * (faceU[face]! / TEX_WORLD) + b.uOffset,
          uv.getY(i) * (b.h / TEX_WORLD) + b.vOffset,
        );
      }
    }
  }
  uv.needsUpdate = true;
  g.translate(0, b.h / 2, 0);
  return g;
}
