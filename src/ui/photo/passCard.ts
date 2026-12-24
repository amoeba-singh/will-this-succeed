/**
 * Draws the shareable "commuter pass" PNG (ticket 1) with plain 2D canvas calls. No external
 * images. All strings arrive ready-made from the caller, so this file holds no UI copy.
 */
export const CARD_W = 1080;
export const CARD_H = 1350;

export interface PassText {
  title: string;
  project: string;
  station: string;
  line: string;
  stamps: string;
  stampsHave: number;
  stampsTotal: number;
  date: string;
  place: string;
  statLabel: string;
  stat: string;
  footer: string;
}

/** Greedy word wrap; never returns an empty list and never splits a word unless it must. */
export function wrapLines(
  text: string,
  maxWidth: number,
  measure: (s: string) => number,
  maxLines = 3,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (measure(next) <= maxWidth || !line) line = next;
    else {
      lines.push(line);
      line = w;
    }
  }
  lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = `${kept[maxLines - 1]!.replace(/[\s.,;:!?]+$/, '')}…`;
  return kept;
}

/** Source rectangle that fills `dw x dh` from `sw x sh` without stretching (cover fit). */
export function coverRect(sw: number, sh: number, dw: number, dh: number) {
  const scale = Math.max(dw / sw, dh / sh);
  const w = dw / scale;
  const h = dh / scale;
  return { sx: (sw - w) / 2, sy: (sh - h) / 2, sw: w, sh: h };
}

const round = (
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};

export function drawPass(
  source: CanvasImageSource & { width: number; height: number },
  text: PassText,
): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = CARD_W;
  out.height = CARD_H;
  const g = out.getContext('2d');
  if (!g) return out;

  // paper
  g.fillStyle = '#f4ead2';
  g.fillRect(0, 0, CARD_W, CARD_H);
  g.fillStyle = '#12100d';
  g.fillRect(0, 0, CARD_W, 150);
  g.fillStyle = '#f0c76a';
  g.fillRect(0, 150, CARD_W, 10);

  g.textBaseline = 'middle';
  g.fillStyle = '#f0c76a';
  g.font = '800 64px sans-serif';
  g.fillText(text.title, 60, 62);
  g.fillStyle = '#e9dcbc';
  g.font = '500 32px sans-serif';
  g.fillText(text.project, 60, 114);

  // photo, cover-fit into a rounded frame
  const px = 60;
  const py = 200;
  const pw = CARD_W - 120;
  const ph = 620;
  g.save();
  round(g, px, py, pw, ph, 24);
  g.clip();
  g.fillStyle = '#222';
  g.fillRect(px, py, pw, ph);
  if (source.width > 0 && source.height > 0) {
    const c = coverRect(source.width, source.height, pw, ph);
    g.drawImage(source, c.sx, c.sy, c.sw, c.sh, px, py, pw, ph);
  }
  g.restore();
  g.strokeStyle = '#12100d';
  g.lineWidth = 6;
  round(g, px, py, pw, ph, 24);
  g.stroke();

  // station and line badge
  const by = 860;
  g.fillStyle = '#12100d';
  g.font = '800 56px sans-serif';
  const stationLines = wrapLines(text.station, 620, (s) => g.measureText(s).width, 2);
  stationLines.forEach((l, i) => g.fillText(l, 60, by + 30 + i * 62));
  g.font = '700 34px sans-serif';
  const badgeW = Math.min(360, g.measureText(text.line).width + 64);
  g.fillStyle = '#c0392b';
  round(g, CARD_W - 60 - badgeW, by, badgeW, 64, 32);
  g.fill();
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.fillText(text.line, CARD_W - 60 - badgeW / 2, by + 33);
  g.textAlign = 'left';

  // stamps
  const sy = by + 150;
  g.fillStyle = '#12100d';
  g.font = '700 36px sans-serif';
  g.fillText(text.stamps, 60, sy);
  for (let i = 0; i < text.stampsTotal; i++) {
    const cx = 480 + i * 66;
    g.beginPath();
    g.arc(cx, sy, 24, 0, Math.PI * 2);
    g.fillStyle = i < text.stampsHave ? '#e07b39' : 'rgba(18,16,13,0.12)';
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = '#12100d';
    g.stroke();
  }

  // run stat
  g.fillStyle = '#12100d';
  g.font = '600 28px sans-serif';
  g.fillText(text.statLabel.toUpperCase(), 60, sy + 70);
  g.font = '800 46px sans-serif';
  const stat = wrapLines(text.stat, CARD_W - 120, (s) => g.measureText(s).width, 3);
  stat.forEach((l, i) => g.fillText(l, 60, sy + 130 + i * 56));

  // footer
  g.fillStyle = '#12100d';
  g.fillRect(0, CARD_H - 70, CARD_W, 70);
  g.fillStyle = '#e9dcbc';
  g.font = '500 28px sans-serif';
  g.fillText(`${text.date} · ${text.place}`, 60, CARD_H - 35);
  g.textAlign = 'right';
  g.fillStyle = '#f0c76a';
  g.fillText(text.footer, CARD_W - 60, CARD_H - 35);
  g.textAlign = 'left';
  return out;
}
