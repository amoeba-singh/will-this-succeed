import { useEffect, useRef } from 'react';
import { CanvasTexture, SRGBColorSpace, type MeshStandardMaterial } from 'three';

function draw(text: string, bg: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d');
  if (!g) return c;
  g.fillStyle = bg;
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = 'rgba(255,255,255,0.85)';
  g.lineWidth = 6;
  g.strokeRect(6, 6, c.width - 12, c.height - 12);
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = 54;
  g.font = `800 ${size}px sans-serif`;
  while (g.measureText(text).width > c.width - 50 && size > 22) {
    size -= 3;
    g.font = `800 ${size}px sans-serif`;
  }
  g.fillText(text, c.width / 2, c.height / 2 + 2);
  return c;
}

/** A glowing name board. The text is painted on a canvas, so no font files are needed. */
export function Sign({
  text,
  colour,
  width = 3.2,
  position,
  rotationY = 0,
}: {
  text: string;
  colour: string;
  width?: number;
  position: [number, number, number];
  rotationY?: number;
}) {
  const mat = useRef<MeshStandardMaterial>(null);
  useEffect(() => {
    const tex = new CanvasTexture(draw(text, colour));
    tex.colorSpace = SRGBColorSpace;
    const m = mat.current;
    if (m) {
      m.map = tex;
      m.emissiveMap = tex;
      m.needsUpdate = true;
    }
    return () => tex.dispose();
  }, [text, colour]);
  return (
    <mesh position={position} rotation={[0, rotationY, 0]}>
      <planeGeometry args={[width, width / 4]} />
      <meshStandardMaterial ref={mat} color="#ffffff" emissive="#ffffff" emissiveIntensity={0.55} />
    </mesh>
  );
}
