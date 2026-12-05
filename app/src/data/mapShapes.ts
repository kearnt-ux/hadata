// Region outlines as rough [longitude, latitude] points. Deliberately simplified:
// "shaped like Israel, but arguably not exactly Israel". Edit freely.
import type { RegionId } from './regions.ts';

type Pt = [number, number];

// Shared border points (so neighbouring regions meet cleanly)
const AKKO: Pt = [35.07, 32.93];
const HAIFA_IN_N: Pt = [35.13, 32.93];
const HAIFA_IN_M: Pt = [35.17, 32.78];
const HAIFA_IN_S: Pt = [35.1, 32.6];
const HADERA_IN: Pt = [35.03, 32.42];
const HADERA_COAST: Pt = [34.88, 32.42];
const ASHDOD_COAST: Pt = [34.62, 31.75];
const JLM_W: Pt = [34.85, 31.75];
const JLM_N: Pt = [35.05, 31.86];
const JLM_SW: Pt = [34.92, 31.55];
const JLM_S: Pt = [35.1, 31.55];
const JLM_SE: Pt = [35.3, 31.62];

export const SHAPES: Record<RegionId, Pt[]> = {
  north: [
    AKKO, [35.09, 33.0], [35.1, 33.09], [35.5, 33.1], [35.57, 33.28], [35.66, 33.22], [35.66, 32.9],
    [35.65, 32.72], [35.57, 32.68], [35.55, 32.5], [35.2, 32.55], [35.06, 32.46], HADERA_IN,
    HAIFA_IN_S, HAIFA_IN_M, HAIFA_IN_N,
  ],
  haifa: [
    AKKO, HAIFA_IN_N, HAIFA_IN_M, HAIFA_IN_S, HADERA_IN, HADERA_COAST, [34.9, 32.55], [34.95, 32.72],
    [34.96, 32.83], [35.03, 32.84],
  ],
  center: [
    HADERA_COAST, HADERA_IN, [35.0, 32.2], [35.0, 31.95], JLM_N, JLM_W, ASHDOD_COAST, [34.68, 31.9],
    [34.76, 32.08], [34.84, 32.33],
  ],
  jerusalem: [JLM_W, JLM_N, [35.27, 31.87], JLM_SE, JLM_S, JLM_SW],
  south: [
    ASHDOD_COAST, JLM_W, JLM_SW, JLM_S, JLM_SE, [35.4, 31.35], [35.4, 31.1], [35.3, 30.8],
    [35.1, 30.3], [35.0, 29.55], [34.9, 29.49], [34.25, 31.22], [34.37, 31.3], [34.5, 31.5],
    [34.55, 31.62],
  ],
};

// Where the region's label and force symbols sit.
export const LABELS: Record<RegionId, Pt> = {
  north: [35.35, 32.85],
  haifa: [34.45, 32.72],
  center: [34.4, 32.12],
  jerusalem: [35.08, 31.7],
  south: [34.85, 30.75],
};

// Narrow regions get their label out at sea, with a line pointing to the region.
export const LEADERS: Partial<Record<RegionId, Pt>> = {
  haifa: [34.95, 32.68],
  center: [34.85, 32.08],
};

// Simple flat projection to SVG units.
const LON0 = 34.15;
const LAT0 = 33.4;
const K = 100;
const COS = Math.cos((31.5 * Math.PI) / 180);
export const VIEW_W = Math.round((35.8 - LON0) * COS * K);
export const VIEW_H = Math.round((LAT0 - 29.4) * K);

export function project([lon, lat]: Pt): [number, number] {
  return [(lon - LON0) * COS * K, (LAT0 - lat) * K];
}

export function regionPath(id: RegionId): string {
  return SHAPES[id].map((p, i) => {
    const [x, y] = project(p);
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ') + ' Z';
}

// ---- Map decoration (not gameplay) ----

/** The sea: everything west of this coastline line (top-left corner -> coast -> left edge). */
const COAST: Pt[] = [
  [35.1, 33.45], [35.1, 33.09], [35.09, 33.0], AKKO, [35.03, 32.84], [34.96, 32.83], [34.95, 32.72], [34.9, 32.55],
  [34.88, 32.42], [34.84, 32.33], [34.76, 32.08], [34.68, 31.9], [34.62, 31.75], [34.55, 31.62], [34.5, 31.5],
  [34.37, 31.3], [34.25, 31.22], [34.1, 31.16],
];
export function seaPath(): string {
  const pts = COAST.map(project);
  const ly = pts[pts.length - 1][1];
  return `M-20 -20 L${pts[0][0].toFixed(1)} -20 ` + pts.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ` L-20 ${ly.toFixed(1)} Z`;
}

/** Gulf at the southern tip. */
export function gulfPath(): string {
  const pts: Pt[] = [[34.93, 29.52], [34.98, 29.55], [35.0, 29.4], [34.86, 29.0], [34.7, 29.0], [34.9, 29.5]];
  return pts.map((p, i) => { const [x, y] = project(p); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ') + ' Z';
}

/** Lakes, as ellipses: centre, radius in degrees. */
export const LAKES: { c: Pt; rx: number; ry: number }[] = [
  { c: [35.59, 32.82], rx: 0.055, ry: 0.1 }, // the lake in the north
  { c: [35.49, 31.45], rx: 0.07, ry: 0.3 }, // the salt sea
];

/** City dots. Their names live in names.ts (cityNames). */
export const CITIES: { id: string; at: Pt; capital?: boolean; anchor?: 'start' | 'end' }[] = [
  { id: 'telaviv', at: [34.78, 32.08], anchor: 'end' },
  { id: 'haifa', at: [34.99, 32.8], anchor: 'end' },
  { id: 'jerusalem', at: [35.21, 31.77], capital: true, anchor: 'start' },
  { id: 'beersheba', at: [34.79, 31.25], anchor: 'start' },
  { id: 'eilat', at: [34.95, 29.56], anchor: 'start' },
  { id: 'tiberias', at: [35.53, 32.79], anchor: 'end' },
];

/** Grid lines every this many degrees, like a survey map. */
export const GRID_STEP = 0.5;
export const LON_RANGE: [number, number] = [34.0, 36.0];
export const LAT_RANGE: [number, number] = [29.0, 33.5];
