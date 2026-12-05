import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

/** A labelled 0..100 bar. `good` = high is good for the player (mood), else high is bad. */
export function Bar({ label, value, good = false, note, hideValue = false, color }: { label: string; value: number; good?: boolean; note?: string; hideValue?: boolean; color?: string }) {
  const v = Math.max(0, Math.min(100, value));
  const fill = color ?? (good ? (v > 50 ? colors.green : colors.gold) : v > 60 ? colors.signal : v > 30 ? colors.orange : colors.gold);
  return (
    <View style={styles.row}>
      <View style={styles.head}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{hideValue ? '?' : Math.round(v)}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${v}%`, backgroundColor: fill }]} />
      </View>
      {note ? <Text style={styles.note}>{note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginBottom: 12 },
  head: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { fontFamily: fonts.serifBold, fontSize: 15, color: colors.paper },
  value: { fontFamily: fonts.title, fontSize: 15, color: colors.paper },
  track: { height: 12, backgroundColor: colors.faint, borderRadius: 2, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(243,233,220,0.3)' },
  fill: { height: '100%' },
  note: { fontFamily: fonts.hand, fontSize: 18, color: colors.paperDim, marginTop: 2, textAlign: 'left' },
});
