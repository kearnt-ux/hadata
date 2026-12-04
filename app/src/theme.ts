// Poster palette (see brief section 10).
export const colors = {
  signal: '#D12B2B',
  deep: '#8E1B1B',
  oxblood: '#4A0A0F',
  ink: '#140A0B',
  paper: '#F3E9DC',
  paperDim: '#D9CBB8',
  faint: 'rgba(243,233,220,0.12)',
};

export const fonts = {
  title: 'Heebo_900Black',
  serif: 'FrankRuhlLibre_500Medium',
  serifBold: 'FrankRuhlLibre_800ExtraBold',
  hand: 'AmaticSC_700Bold',
};

/** Map fill for a hadata level 0..100: pale paper -> signal red -> deep red -> oxblood. */
const STOPS: [number, [number, number, number]][] = [
  [0, [0xf3, 0xe9, 0xdc]],
  [25, [0xe8, 0x9a, 0x8a]],
  [50, [0xd1, 0x2b, 0x2b]],
  [75, [0x8e, 0x1b, 0x1b]],
  [100, [0x4a, 0x0a, 0x0f]],
];

export function hadataColor(level: number): string {
  const v = Math.max(0, Math.min(100, level));
  for (let i = 1; i < STOPS.length; i++) {
    const [b, cb] = STOPS[i];
    const [a, ca] = STOPS[i - 1];
    if (v <= b) {
      const t = (v - a) / (b - a);
      const c = ca.map((x, k) => Math.round(x + (cb[k] - x) * t));
      return `rgb(${c[0]},${c[1]},${c[2]})`;
    }
  }
  return 'rgb(74,10,15)';
}

/** Dark text on light regions, light text on dark ones. */
export function labelColor(level: number): string {
  return level < 45 ? colors.ink : colors.paper;
}
