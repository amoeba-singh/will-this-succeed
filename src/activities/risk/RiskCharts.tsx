import { SPOT_MAX, SPOT_MIN, payoff, payoffCurve, type PositionKind } from './engine';

const W = 560;
const H = 200;
const PAD = 16;

interface PayoffChartProps {
  kind: PositionKind;
  spot: number;
  label: string;
}

/** Payoff-at-expiry line with a marker for the chosen price (C-12). */
export function PayoffChart({ kind, spot, label }: PayoffChartProps) {
  const curve = payoffCurve(kind, 5);
  const lo = Math.min(...curve.map((p) => p.pnl), -50);
  const hi = Math.max(...curve.map((p) => p.pnl), 50);
  const x = (s: number) => PAD + ((s - SPOT_MIN) / (SPOT_MAX - SPOT_MIN)) * (W - PAD * 2);
  const y = (v: number) => PAD + ((hi - v) / (hi - lo)) * (H - PAD * 2);
  const points = curve.map((p) => `${x(p.spot)},${y(p.pnl)}`).join(' ');
  const here = payoff(kind, spot);
  return (
    <svg className="risk-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <line className="risk-zero" x1={PAD} x2={W - PAD} y1={y(0)} y2={y(0)} />
      <line className="risk-strike" x1={x(1000)} x2={x(1000)} y1={PAD} y2={H - PAD} />
      <polyline className="risk-line" points={points} />
      <line className="risk-spot" x1={x(spot)} x2={x(spot)} y1={PAD} y2={H - PAD} />
      <circle
        className={here >= 0 ? 'risk-dot is-up' : 'risk-dot is-down'}
        cx={x(spot)}
        cy={y(here)}
        r={6}
      />
    </svg>
  );
}

interface HistogramProps {
  counts: readonly number[];
  label: string;
}

/** Bars for the diversification tank. The middle bin is a 0% year. */
export function Histogram({ counts, label }: HistogramProps) {
  const max = Math.max(...counts, 1);
  const bw = (W - PAD * 2) / counts.length;
  return (
    <svg className="risk-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {counts.map((c, i) => {
        const h = (c / max) * (H - PAD * 2);
        return (
          <rect
            key={i}
            className="risk-bar"
            x={PAD + i * bw + 1}
            y={H - PAD - h}
            width={bw - 2}
            height={h}
            rx={2}
          />
        );
      })}
      <line className="risk-zero" x1={W / 2} x2={W / 2} y1={PAD} y2={H - PAD} />
    </svg>
  );
}
