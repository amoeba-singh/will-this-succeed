import { useMemo } from 'react';
import { sma, type Candle } from './toolkit';

interface CandleChartProps {
  candles: readonly Candle[];
  /** Candles drawn after the main ones, in a dimmer style. Pass [] to hide. */
  reveal?: readonly Candle[];
  /** Draw a moving average of this window. */
  smaWindow?: number;
  /** Ring the last N candles of `candles`. */
  highlightLast?: number;
  label: string;
  height?: number;
}

const W = 640;
const PAD = 14;

/** Candlestick chart in plain SVG (C-05). Reused by Chart Academy and later floors. */
export function CandleChart({
  candles,
  reveal = [],
  smaWindow,
  highlightLast = 0,
  label,
  height = 240,
}: CandleChartProps) {
  const all = useMemo(() => [...candles, ...reveal], [candles, reveal]);
  const geo = useMemo(() => {
    const hi = Math.max(...all.map((c) => c.h));
    const lo = Math.min(...all.map((c) => c.l));
    const span = Math.max(hi - lo, 0.01);
    const y = (v: number) => PAD + ((hi - v) / span) * (height - PAD * 2);
    const slot = (W - PAD * 2) / Math.max(all.length, 1);
    const x = (i: number) => PAD + slot * i + slot / 2;
    return { y, x, slot };
  }, [all, height]);

  const average = useMemo(() => (smaWindow ? sma(all, smaWindow) : []), [all, smaWindow]);
  const linePoints = average
    .map((v, i) => (v === undefined ? '' : `${geo.x(i)},${geo.y(v)}`))
    .filter(Boolean)
    .join(' ');
  const bodyW = Math.max(geo.slot * 0.58, 3);
  const firstHighlight = candles.length - highlightLast;

  return (
    <svg
      className="candle-chart"
      viewBox={`0 0 ${W} ${height}`}
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} className="cc-grid" x1={PAD} x2={W - PAD} y1={height * f} y2={height * f} />
      ))}
      {highlightLast > 0 && (
        <rect
          className="cc-highlight"
          x={geo.x(firstHighlight) - geo.slot / 2}
          y={4}
          width={geo.slot * highlightLast}
          height={height - 8}
          rx={6}
        />
      )}
      {all.map((c, i) => {
        const up = c.c >= c.o;
        const top = geo.y(Math.max(c.o, c.c));
        const bottom = geo.y(Math.min(c.o, c.c));
        const isReveal = i >= candles.length;
        return (
          <g
            key={i}
            className={`cc-candle ${up ? 'is-up' : 'is-down'}${isReveal ? ' is-reveal' : ''}`}
          >
            <line x1={geo.x(i)} x2={geo.x(i)} y1={geo.y(c.h)} y2={geo.y(c.l)} />
            <rect
              x={geo.x(i) - bodyW / 2}
              y={top}
              width={bodyW}
              height={Math.max(bottom - top, 1.5)}
            />
          </g>
        );
      })}
      {linePoints && <polyline className="cc-sma" points={linePoints} />}
      {reveal.length > 0 && (
        <line
          className="cc-divider"
          x1={geo.x(candles.length - 1) + geo.slot / 2}
          x2={geo.x(candles.length - 1) + geo.slot / 2}
          y1={4}
          y2={height - 4}
        />
      )}
    </svg>
  );
}
