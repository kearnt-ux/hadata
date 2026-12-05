import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Pattern, Polygon, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { FORCES } from '@/data/forces';
import {
  CITIES, GRID_STEP, gulfPath, LABELS, LAKES, LAT_RANGE, LEADERS, LON_RANGE, project, regionPath, seaPath, VIEW_H, VIEW_W,
} from '@/data/mapShapes';
import type { RegionId } from '@/data/regions';
import { cityName, regionName } from '@/lib/names';
import type { GameState } from '@/sim/types';
import { colors, fonts, hadataColor, labelColor } from '@/theme';

import { ForceShape } from './ForceSymbol';

/** Force symbol appears on a region once the force is uncovered and active there. */
const SYMBOL_MIN = 20;
/** Regions at or above this hadata level pulse red on the map. */
const HOT = 50;

const PAD = 14; // a little neighbouring land/sea around the country
const VB = `${-PAD} ${-PAD} ${VIEW_W + PAD * 2} ${VIEW_H + PAD * 2}`;
const W = VIEW_W + PAD * 2;
const H = VIEW_H + PAD * 2;
const FULL = `M${-PAD} ${-PAD} H${VIEW_W + PAD} V${VIEW_H + PAD} H${-PAD} Z`;

/** Looping 0..1..0 animation value (runs on the native thread). */
function useLoop(ms: number) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [ms, v]);
  return v;
}

export function IsraelMap({ state, onSelect }: { state: GameState; onSelect: (id: RegionId) => void }) {
  const wave = useLoop(4200);
  const pulse = useLoop(1100);
  const hot = state.regions.filter((r) => r.hadata >= HOT);

  return (
    <View style={styles.frame}>
      <View style={styles.wrap}>
        {/* 1. The sea with a survey grid */}
        <Svg viewBox={VB} width="100%" height="100%" style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="sea" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#1D4E6E" />
              <Stop offset="1" stopColor="#0C2236" />
            </LinearGradient>
          </Defs>
          <Rect x={-PAD} y={-PAD} width={W} height={H} fill="url(#sea)" />
          <Grid />
        </Svg>

        {/* 2. Slowly moving waves */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.waves,
            {
              transform: [
                { translateX: wave.interpolate({ inputRange: [0, 1], outputRange: [-6, 6] }) },
                { translateY: wave.interpolate({ inputRange: [0, 1], outputRange: [2, -2] }) },
              ],
            },
          ]}
        >
          <Svg viewBox={VB} width="100%" height="100%">
            <Waves />
          </Svg>
        </Animated.View>

        {/* 3. Neighbouring land, the country, cities, labels (tappable) */}
        <Svg viewBox={VB} width="100%" height="100%" style={StyleSheet.absoluteFill}>
          <Defs>
            <Pattern id="dots" width="3" height="3" patternUnits="userSpaceOnUse">
              <Circle cx="1.5" cy="1.5" r="0.45" fill="#140A0B" opacity="0.16" />
            </Pattern>
            <Pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <Line x1="0" y1="0" x2="0" y2="4" stroke="#F3E9DC" strokeWidth="0.35" opacity="0.08" />
            </Pattern>
            <RadialGradient id="vignette" cx="50%" cy="50%" r="75%">
              <Stop offset="0.6" stopColor="#000" stopOpacity="0" />
              <Stop offset="1" stopColor="#000" stopOpacity="0.45" />
            </RadialGradient>
          </Defs>

          {/* land outside the country: everything that is not sea */}
          <Path d={`${FULL} ${seaPath()} ${gulfPath()}`} fillRule="evenodd" fill="#2C2925" />
          <Path d={`${FULL} ${seaPath()} ${gulfPath()}`} fillRule="evenodd" fill="url(#hatch)" />
          {/* coastline glow */}
          <Path d={seaPath()} fill="none" stroke="#7FB8D6" strokeWidth={1.6} opacity={0.25} />

          {state.regions.map((r) => {
            const d = regionPath(r.id);
            return (
              <G key={r.id} onPress={() => onSelect(r.id)}>
                <Path d={d} fill={hadataColor(r.hadata)} stroke="#0E1216" strokeWidth={1.1} strokeLinejoin="round" />
                <Path d={d} fill="url(#dots)" />
              </G>
            );
          })}

          {LAKES.map((l, i) => {
            const [cx, cy] = project(l.c);
            const [ex] = project([l.c[0] + l.rx, l.c[1]]);
            const [, ey] = project([l.c[0], l.c[1] - l.ry]);
            return <Ellipse key={i} cx={cx} cy={cy} rx={ex - cx} ry={ey - cy} fill="#2F6E93" stroke="#7FB8D6" strokeWidth={0.5} opacity={0.95} />;
          })}

          {CITIES.map((c) => {
            const [x, y] = project(c.at);
            const dx = c.anchor === 'end' ? -3 : 3;
            return (
              <G key={c.id} pointerEvents="none">
                {c.capital ? (
                  <Polygon points={star(x, y, 2.6)} fill={colors.paper} stroke={colors.ink} strokeWidth={0.4} />
                ) : (
                  <Circle cx={x} cy={y} r={1.3} fill={colors.ink} stroke={colors.paper} strokeWidth={0.5} />
                )}
                <SvgText x={x + dx} y={y + 1.6} fontSize={5.4} fontFamily={fonts.bodyBold} fill={colors.ink} stroke={colors.paper} strokeWidth={1.1} strokeOpacity={0.7} textAnchor={c.anchor ?? 'start'}>
                  {cityName(c.id)}
                </SvgText>
                <SvgText x={x + dx} y={y + 1.6} fontSize={5.4} fontFamily={fonts.bodyBold} fill={colors.ink} textAnchor={c.anchor ?? 'start'}>
                  {cityName(c.id)}
                </SvgText>
              </G>
            );
          })}

          {state.regions.map((r) => {
            const [x, y] = project(LABELS[r.id]);
            const shown = FORCES.filter((f) => state.revealed[f.id] && r.forces[f.id] >= SYMBOL_MIN);
            const leader = LEADERS[r.id];
            // Labels out at sea sit on dark water: always light text there.
            const fill = leader ? colors.paper : labelColor(r.hadata);
            const end = leader && project(leader);
            return (
              <G key={`l-${r.id}`} onPress={() => onSelect(r.id)}>
                {end && <Line x1={x + 16} y1={y - 3} x2={end[0]} y2={end[1]} stroke={colors.paper} strokeWidth={0.7} strokeDasharray="2 1.5" />}
                {end && <Circle cx={end[0]} cy={end[1]} r={1.4} fill={colors.paper} />}
                <SvgText x={x} y={y} fontSize={r.id === 'jerusalem' ? 7 : 9} fontFamily={fonts.title} fill={fill} textAnchor="middle">
                  {regionName(r.id)}
                </SvgText>
                <SvgText x={x} y={y + 9} fontSize={7} fontFamily={fonts.title} fill={fill} textAnchor="middle" opacity={0.85}>
                  {Math.round(r.hadata)}%
                </SvgText>
                {shown.map((f, i) => {
                  const sx = x + (i - (shown.length - 1) / 2) * 9;
                  return <ForceShape key={f.id} id={f.id} x={sx} y={y - 12} size={7} color={colors.paper} />;
                })}
              </G>
            );
          })}

          <Compass x={VIEW_W - 4} y={4} />
          <ScaleBar x={-PAD + 6} y={VIEW_H + PAD - 6} />
          <Rect x={-PAD} y={-PAD} width={W} height={H} fill="url(#vignette)" pointerEvents="none" />
        </Svg>

        {/* 4. Hot spots pulse red */}
        {hot.length > 0 && (
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.9] }) }]}>
            <Svg viewBox={VB} width="100%" height="100%">
              {hot.map((r) => (
                <G key={r.id}>
                  <Path d={regionPath(r.id)} fill="none" stroke={colors.signal} strokeWidth={5} opacity={0.35} strokeLinejoin="round" />
                  <Path d={regionPath(r.id)} fill="none" stroke="#FF6B5B" strokeWidth={1.6} strokeLinejoin="round" />
                </G>
              ))}
            </Svg>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

/** Latitude/longitude lines with small coordinates, like a survey map. */
function Grid() {
  const lines = [];
  for (let lon = LON_RANGE[0]; lon <= LON_RANGE[1]; lon += GRID_STEP) {
    const [x] = project([lon, 31]);
    lines.push(<Line key={`x${lon}`} x1={x} y1={-PAD} x2={x} y2={VIEW_H + PAD} stroke="#BFD9E8" strokeWidth={0.3} opacity={0.22} />);
    lines.push(
      <SvgText key={`xt${lon}`} x={x + 1} y={-PAD + 5} fontSize={3.6} fill="#BFD9E8" opacity={0.5} fontFamily={fonts.body}>
        {`${lon.toFixed(1)}°E`}
      </SvgText>,
    );
  }
  for (let lat = LAT_RANGE[0]; lat <= LAT_RANGE[1]; lat += GRID_STEP) {
    const [, y] = project([34.5, lat]);
    lines.push(<Line key={`y${lat}`} x1={-PAD} y1={y} x2={VIEW_W + PAD} y2={y} stroke="#BFD9E8" strokeWidth={0.3} opacity={0.22} />);
    lines.push(
      <SvgText key={`yt${lat}`} x={-PAD + 1.5} y={y - 1} fontSize={3.6} fill="#BFD9E8" opacity={0.5} fontFamily={fonts.body}>
        {`${lat.toFixed(1)}°N`}
      </SvgText>,
    );
  }
  return <G>{lines}</G>;
}

/** Short wave strokes scattered over the water. */
function Waves() {
  const items = [];
  for (let row = 0; row < 26; row++) {
    for (let col = 0; col < 4; col++) {
      const x = -PAD + 4 + col * 22 + (row % 2) * 11;
      const y = -PAD + 8 + row * 16;
      items.push(<Path key={`${row}-${col}`} d={`M${x} ${y} q3 -2.2 6 0 t6 0`} fill="none" stroke="#A9D3EA" strokeWidth={0.55} opacity={0.35} strokeLinecap="round" />);
    }
  }
  return <G>{items}</G>;
}

function Compass({ x, y }: { x: number; y: number }) {
  return (
    <G pointerEvents="none" opacity={0.85}>
      <Circle cx={x} cy={y + 8} r={6.5} fill="none" stroke={colors.paper} strokeWidth={0.4} opacity={0.6} />
      <Polygon points={`${x},${y + 1} ${x + 2.2},${y + 8} ${x},${y + 6.5} ${x - 2.2},${y + 8}`} fill={colors.signal} />
      <Polygon points={`${x},${y + 15} ${x + 2.2},${y + 8} ${x},${y + 9.5} ${x - 2.2},${y + 8}`} fill={colors.paper} />
      <SvgText x={x} y={y - 1} fontSize={4} fill={colors.paper} textAnchor="middle" fontFamily={fonts.title}>
        N
      </SvgText>
    </G>
  );
}

function ScaleBar({ x, y }: { x: number; y: number }) {
  const len = 0.5 * 100 * 0.94; // ~50 km
  return (
    <G pointerEvents="none" opacity={0.75}>
      <Rect x={x} y={y - 1.5} width={len / 2} height={1.5} fill={colors.paper} />
      <Rect x={x + len / 2} y={y - 1.5} width={len / 2} height={1.5} fill="none" stroke={colors.paper} strokeWidth={0.4} />
      <SvgText x={x + len + 2} y={y} fontSize={3.8} fill={colors.paper} fontFamily={fonts.body}>
        50 km
      </SvgText>
    </G>
  );
}

function star(cx: number, cy: number, r: number) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
}

const styles = StyleSheet.create({
  frame: {
    flex: 1, aspectRatio: W / H, alignSelf: 'center', maxHeight: '100%',
    padding: 3, backgroundColor: '#D9CBB8', borderRadius: 3, transform: [{ rotate: '-0.4deg' }],
  },
  wrap: { flex: 1, overflow: 'hidden', borderRadius: 2, backgroundColor: '#0C2236' },
  waves: { position: 'absolute', top: -10, bottom: -10, left: -10, right: -10 },
});
