/** Render statistics for the debug panel and perf checks (A-11). Written by PerfProbe, read anywhere. */
export interface PerfStats {
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
}

let stats: PerfStats = { calls: 0, triangles: 0, geometries: 0, textures: 0 };
export const setPerf = (s: PerfStats): void => {
  stats = s;
};
export const getPerf = (): PerfStats => stats;

/** Soft budgets per scene on an ordinary laptop. Over budget is a warning in the QA script. */
export const BUDGET = { calls: 450, triangles: 400_000 } as const;
