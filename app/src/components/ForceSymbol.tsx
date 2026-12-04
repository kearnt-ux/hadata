import { Circle, G, Polygon, Rect } from 'react-native-svg';

import { FORCES, type ForceId } from '@/data/forces';

/** The force's poster shape, drawn inside an SVG at (x, y). */
export function ForceShape({ id, x, y, size = 7, color }: { id: ForceId; x: number; y: number; size?: number; color: string }) {
  const s = size / 2;
  const symbol = FORCES.find((f) => f.id === id)?.symbol;
  const common = { fill: color, stroke: '#140A0B', strokeWidth: 0.8 };
  return (
    <G>
      {symbol === 'diamond' && <Polygon points={`${x},${y - s} ${x + s},${y} ${x},${y + s} ${x - s},${y}`} {...common} />}
      {symbol === 'square' && <Rect x={x - s * 0.8} y={y - s * 0.8} width={s * 1.6} height={s * 1.6} {...common} />}
      {symbol === 'triangle' && <Polygon points={`${x},${y - s} ${x + s},${y + s * 0.8} ${x - s},${y + s * 0.8}`} {...common} />}
      {symbol === 'circle' && <Circle cx={x} cy={y} r={s * 0.85} {...common} />}
    </G>
  );
}
