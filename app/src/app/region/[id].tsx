import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg from 'react-native-svg';

import { Bar } from '@/components/Bar';
import { ForceShape } from '@/components/ForceSymbol';
import { FORCES } from '@/data/forces';
import { useGame } from '@/lib/game';
import { forceName, forceTactic, regionName } from '@/lib/names';
import { hadataGrowth } from '@/sim/engine';
import { colors, fonts, hadataColor } from '@/theme';

/** Region dashboard: live bars for hadata, ignorance, mood, each force, and active policies. */
export default function RegionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { state } = useGame();
  const r = state.regions.find((x) => x.id === id);
  if (!r) return null;
  const growth = hadataGrowth(r);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={[styles.swatch, { backgroundColor: hadataColor(r.hadata) }]} />
        <Text style={styles.title}>{regionName(r.id)}</Text>
      </View>

      <Bar
        label={t('region.hadata')}
        value={r.hadata}
        note={t('region.trend', { sign: growth >= 0 ? '+' : '', value: growth.toFixed(2) })}
      />
      <Bar label={t('region.ignorance')} value={r.ignorance} />
      <Bar label={t('region.mood')} value={r.mood} good />

      <Text style={styles.section}>{t('region.forces')}</Text>
      {FORCES.map((f) =>
        state.revealed[f.id] ? (
          <View key={f.id} style={styles.forceRow}>
            <Svg width={18} height={18} viewBox="0 0 18 18" style={styles.symbol}>
              <ForceShape id={f.id} x={9} y={9} size={14} color={colors.paper} />
            </Svg>
            <View style={styles.flex}>
              <Bar label={forceName(f.id)} value={r.forces[f.id]} note={forceTactic(f.id)} />
            </View>
          </View>
        ) : (
          <View key={f.id} style={styles.forceRow}>
            <Text style={styles.question}>?</Text>
            <View style={styles.flex}>
              <Bar label={t('region.unknownForce')} value={r.forces[f.id]} note={t('region.unknownHint')} hideValue />
            </View>
          </View>
        ),
      )}

      <Text style={styles.section}>{t('region.policies')}</Text>
      <Text style={styles.empty}>{t('region.noPolicies')}</Text>

      <Pressable style={styles.close} onPress={() => router.back()}>
        <Text style={styles.closeText}>{t('region.close')}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.oxblood },
  content: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  swatch: { width: 28, height: 28, borderWidth: 2, borderColor: colors.paper },
  title: { fontFamily: fonts.title, fontSize: 30, color: colors.paper },
  section: { fontFamily: fonts.hand, fontSize: 28, color: colors.paper, marginTop: 10, marginBottom: 8, textAlign: 'left' },
  forceRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  symbol: { marginTop: 2 },
  question: { fontFamily: fonts.title, fontSize: 18, color: colors.paperDim, width: 18, textAlign: 'center', marginTop: 0 },
  flex: { flex: 1 },
  empty: { fontFamily: fonts.serif, fontSize: 15, color: colors.paperDim, textAlign: 'left' },
  close: { marginTop: 24, borderWidth: 2, borderColor: colors.paper, paddingVertical: 12, alignItems: 'center', borderRadius: 4 },
  closeText: { fontFamily: fonts.title, fontSize: 18, color: colors.paper },
});
