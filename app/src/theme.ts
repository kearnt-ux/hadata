// Poster palette (see brief section 10).
export const colors = {
  signal: '#D12B2B',
  deep: '#8E1B1B',
  oxblood: '#4A0A0F',
  ink: '#140A0B',
  paper: '#F3E9DC',
  paperDim: '#D9CBB8',
  faint: 'rgba(243,233,220,0.12)',
  // Second palette (Kearn, Dec 5: "only red is too much"): red stays for danger, the rest gets colour.
  sea: '#13304A', // game background: the sea around the map
  seaLight: '#24506F',
  teal: '#2A9D8F', // secular / healthy
  green: '#7FB069', // good things (mood)
  gold: '#E9B949', // budget
  sky: '#7CB7E8', // political capital
  orange: '#E07A3F', // ignorance / warning
  violet: '#9A7FC6', // laws
};

/** One colour per policy type, used on tags and buttons. */
export const kindColors = { education: '#2F7FB8', culture: '#3E9B6E', media: '#C98A1B', law: '#7A5BA8' } as const;

export const fonts = {
  title: 'Heebo_900Black',
  serif: 'FrankRuhlLibre_500Medium',
  serifBold: 'FrankRuhlLibre_800ExtraBold',
  hand: 'AmaticSC_700Bold',
  // Clear, readable sans for everything the player has to read (Kearn, Dec 5: text too small/unclear).
  body: 'Heebo_500Medium',
  bodyBold: 'Heebo_700Bold',
};

/** Map fill for a hadata level 0..100: secular teal -> sand -> orange -> signal red -> oxblood. */
const STOPS: [number, [number, number, number]][] = [
  [0, [0x3f, 0xb0, 0x9c]],
  [20, [0xa8, 0xd0, 0x8d]],
  [35, [0xf0, 0xd3, 0x7a]],
  [50, [0xe8, 0x8a, 0x3c]],
  [65, [0xd1, 0x2b, 0x2b]],
  [82, [0x8e, 0x1b, 0x1b]],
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
  return level < 58 ? colors.ink : colors.paper;
}
