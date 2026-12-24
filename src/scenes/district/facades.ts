import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { seededRandom } from '@/scenes/landing/skyline';
import type { BlockStyle } from './layout';

/**
 * Facade textures for the district's buildings (one pair per style: colour map and night glow map).
 * Both are 16x16 grids of 1.6 m cells so they line up with `makeBuildingGeometry`. Cell (0,0) is
 * the roof and base texel, so it stays plain. Pure drawing code: no React, no Three scene.
 */
const CELLS = 16;
const PX = 16;
const SIZE = CELLS * PX;

type Painter = (
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  lit: boolean,
  r: () => number,
) => void;

const rect = (
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c: string,
) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};

const PAINTERS: Record<BlockStyle, { wall: string; lit: number; paint: Painter }> = {
  // Homes: small windows, a balcony ledge on every floor and the odd line of washing.
  apartment: {
    wall: '#f1ebe0',
    lit: 0.42,
    paint: (g, x, y, lit, r) => {
      rect(g, x + 3, y + 3, 10, 8, lit ? '#ffd98a' : '#3d4756');
      rect(g, x + 2, y + 2, 12, 1, '#c9bba6');
      rect(g, x, y + 11, PX, 2, '#b6a893');
      rect(g, x, y + 13, PX, 1, '#8d806e');
      if (!lit && r() > 0.8)
        rect(
          g,
          x + 4 + Math.floor(r() * 6),
          y + 8,
          3,
          3,
          ['#d9534f', '#f0ad4e', '#4aa3df', '#5cb85c'][Math.floor(r() * 4)]!,
        );
    },
  },
  // Offices: ribbon windows with a thin mullion every half cell.
  office: {
    wall: '#cdd7df',
    lit: 0.5,
    paint: (g, x, y, lit) => {
      rect(g, x, y + 3, PX, 9, lit ? '#e9f6ff' : '#5b7f95');
      rect(g, x + 7, y + 3, 1, 9, '#aebdc7');
      rect(g, x, y + 12, PX, 2, '#9fb0bd');
    },
  },
  // Old buildings: cream walls, arched windows and green shutters.
  heritage: {
    wall: '#f3e8c9',
    lit: 0.28,
    paint: (g, x, y, lit) => {
      rect(g, x, y, PX, 2, '#d8c79b');
      rect(g, x + 2, y + 5, 2, 9, '#4f7a52');
      rect(g, x + 12, y + 5, 2, 9, '#4f7a52');
      rect(g, x + 5, y + 7, 6, 7, lit ? '#ffcf7a' : '#4a4036');
      g.fillStyle = lit ? '#ffcf7a' : '#4a4036';
      g.beginPath();
      g.arc(x + 8, y + 7, 3, Math.PI, 0);
      g.fill();
    },
  },
  // Shops and a mall: big panes under an orange band.
  mall: {
    wall: '#dcd6e4',
    lit: 0.58,
    paint: (g, x, y, lit) => {
      rect(g, x, y, PX, 2, '#e07b39');
      rect(g, x + 1, y + 3, 14, 11, lit ? '#fff1c4' : '#2c3a4a');
      rect(g, x + 8, y + 3, 1, 11, '#5d6a79');
    },
  },
  // A building site: bare concrete frame with open floors.
  construction: {
    wall: '#bdbab0',
    lit: 0.05,
    paint: (g, x, y, lit) => {
      rect(g, x + 2, y + 3, 12, 9, lit ? '#ffe9a8' : '#3a3a3a');
      rect(g, x, y, PX, 2, '#8f8c84');
      rect(g, x, y, 2, PX, '#98958c');
    },
  },
};

export interface Facade {
  map: CanvasTexture;
  glow: CanvasTexture;
}

function texture(canvas: HTMLCanvasElement): CanvasTexture {
  const t = new CanvasTexture(canvas);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Colour map and glow map for one style. The glow map lights a seeded share of the windows. */
export function makeFacade(style: BlockStyle): Facade {
  const { wall, lit, paint } = PAINTERS[style];
  const make = (glow: boolean): HTMLCanvasElement => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    const g = canvas.getContext('2d');
    if (!g) return canvas;
    const pick = seededRandom(901 + style.length * 31);
    const detail = seededRandom(77 + style.length);
    rect(g, 0, 0, SIZE, SIZE, glow ? '#000' : wall);
    for (let cy = 0; cy < CELLS; cy++) {
      for (let cx = 0; cx < CELLS; cx++) {
        const isLit = pick() < lit;
        if (cx === 0 && cy === 0) {
          if (!glow) rect(g, 0, 0, PX, PX, '#5c6068');
          continue;
        }
        if (glow) {
          if (!isLit) continue;
          // Paint only the lit cell in colour; everything else stays black.
          const cell = document.createElement('canvas');
          cell.width = cell.height = PX;
          const cg = cell.getContext('2d');
          if (!cg) continue;
          cg.fillStyle = '#000';
          cg.fillRect(0, 0, PX, PX);
          paint(cg, 0, 0, true, detail);
          g.drawImage(cell, cx * PX, cy * PX);
        } else {
          paint(g, cx * PX, cy * PX, false, detail);
        }
      }
    }
    return canvas;
  };
  return { map: texture(make(false)), glow: texture(make(true)) };
}

/** Tints multiplied into the colour map, so two blocks of one style do not look cloned. */
export const TINTS: Record<BlockStyle, string[]> = {
  apartment: ['#ffffff', '#f6c9a8', '#cfe3c2', '#f4dd8f', '#c3d3ee', '#eab0be', '#dccfba'],
  office: ['#ffffff', '#b9cfe0', '#d6dde3', '#a9c1c9'],
  heritage: ['#ffffff', '#f6d7a8', '#e9c4c4', '#d9e3c1'],
  mall: ['#ffffff', '#e8c9f0', '#c9e8f0', '#f0e2c9'],
  construction: ['#ffffff', '#e0ddd2'],
};
