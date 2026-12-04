import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, Path, Pattern, Text as SvgText } from 'react-native-svg';

import { FORCES } from '@/data/forces';
import { LABELS, LEADERS, project, regionPath, VIEW_H, VIEW_W } from '@/data/mapShapes';
import type { RegionId } from '@/data/regions';
import { regionName } from '@/lib/names';
import type { GameState } from '@/sim/types';
import { colors, fonts, hadataColor, labelColor } from '@/theme';

import { ForceShape } from './ForceSymbol';

/** Force symbol appears on a region once the force is uncovered and active there. */
const SYMBOL_MIN = 20;

export function IsraelMap({ state, onSelect }: { state: GameState; onSelect: (id: RegionId) => void }) {
  return (
    <View style={styles.wrap}>
      <Svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} width="100%" height="100%">
        <Defs>
          {/* halftone dots for a printed feel */}
          <Pattern id="dots" width="3" height="3" patternUnits="userSpaceOnUse">
            <Circle cx="1.5" cy="1.5" r="0.45" fill="#140A0B" opacity="0.18" />
          </Pattern>
        </Defs>
        {state.regions.map((r) => {
          const d = regionPath(r.id);
          return (
            <G key={r.id} onPress={() => onSelect(r.id)}>
              <Path d={d} fill={hadataColor(r.hadata)} stroke={colors.ink} strokeWidth={1.2} strokeLinejoin="round" />
              <Path d={d} fill="url(#dots)" />
            </G>
          );
        })}
        {state.regions.map((r) => {
          const [x, y] = project(LABELS[r.id]);
          const shown = FORCES.filter((f) => state.revealed[f.id] && r.forces[f.id] >= SYMBOL_MIN);
          const leader = LEADERS[r.id];
          // Labels out at sea sit on dark background: always light text there.
          const fill = leader ? colors.paper : labelColor(r.hadata);
          const end = leader && project(leader);
          return (
            <G key={`l-${r.id}`} onPress={() => onSelect(r.id)}>
              {end && <Line x1={x + 16} y1={y - 3} x2={end[0]} y2={end[1]} stroke={colors.paper} strokeWidth={0.8} strokeDasharray="2 1.5" />}
              {end && <Circle cx={end[0]} cy={end[1]} r={1.6} fill={colors.paper} />}
              <SvgText x={x} y={y} fontSize={r.id === 'jerusalem' ? 7 : 9} fontFamily={fonts.title} fill={fill} textAnchor="middle">
                {regionName(r.id)}
              </SvgText>
              <SvgText x={x} y={y + 9} fontSize={7} fontFamily={fonts.title} fill={fill} textAnchor="middle" opacity={0.85}>
                {Math.round(r.hadata)}%
              </SvgText>
              {shown.map((f, i) => {
                const sx = x + (i - (shown.length - 1) / 2) * 9;
                return <ForceMark key={f.id} id={f.id} x={sx} y={y - 12} />;
              })}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

function ForceMark({ id, x, y }: { id: (typeof FORCES)[number]['id']; x: number; y: number }) {
  return <ForceShape id={id} x={x} y={y} size={7} color={colors.paper} />;
}

const styles = StyleSheet.create({
  wrap: { flex: 1, aspectRatio: VIEW_W / VIEW_H, alignSelf: 'center', maxHeight: '100%' },
});
