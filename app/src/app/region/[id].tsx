import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg from 'react-native-svg';

import { Bar } from '@/components/Bar';
import { ForceShape } from '@/components/ForceSymbol';
import { FORCES } from '@/data/forces';
import { useGame } from '@/lib/game';
import { forceName, forceTactic, regionName } from '@/lib/names';
import { POLICIES, type Policy } from '@/data/policies';
import type { RegionId } from '@/data/regions';
import { lang } from '@/i18n';
import { game } from '@/lib/game';
import { effectiveness, hadataGrowth, isEnacted } from '@/sim/engine';
import { colors, fonts, hadataColor, kindColors } from '@/theme';

/** Region dashboard: live bars for hadata, ignorance, mood, each force, and active policies. */
export default function RegionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { state } = useGame();
  const r = state.regions.find((x) => x.id === id);
  if (!r) return null;
  const growth = hadataGrowth(r, state.enacted, state.day);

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
      <Bar label={t('region.ignorance')} value={r.ignorance} color={colors.orange} />
      <Bar label={t('region.mood')} value={r.mood} good note={t('region.effect', { pct: Math.round(effectiveness(r) * 100) })} />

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

      <Text style={styles.section}>{t('policy.title')}</Text>
      <Text style={styles.empty}>{t('policy.hint')}</Text>
      {POLICIES.map((p) => (
        <PolicyCard key={p.id} policy={p} region={r.id} />
      ))}

      <Pressable style={styles.close} onPress={() => router.back()}>
        <Text style={styles.closeText}>{t('region.close')}</Text>
      </Pressable>
    </ScrollView>
  );
}

/** One policy: what it does, its catch, and a button to enact it (or what it has done so far). */
function PolicyCard({ policy: p, region }: { policy: Policy; region: RegionId }) {
  const { t } = useTranslation();
  const { state } = useGame();
  const l = lang();
  const national = p.scope === 'national';
  const owned = isEnacted(state, p.id, national ? null : region);
  const entry = state.enacted.find((e) => e.policy === p.id && (national || e.region === region));
  const impact = Math.round(entry?.impact[region] ?? 0);
  const missing = state.budget < p.cost.budget ? t('policy.missingBudget') : state.pc < p.cost.pc ? t('policy.missingPc') : null;
  const force = { transparency: 'money', coreCurriculum: 'politics', banGroups: 'schools', restrictStands: 'street' }[p.id as string];
  const impactText =
    p.id === 'libraries' || p.id === 'science'
      ? t('policy.impactIgnorance', { n: impact })
      : p.id === 'arts'
        ? t('policy.impactMood', { n: impact })
        : force
          ? t('policy.impactForce', { n: impact, force: state.revealed[force as keyof typeof state.revealed] ? forceName(force) : t('region.unknownForce') })
          : null;
  const cost = [p.cost.budget ? `${t('res.budget')} ${p.cost.budget}` : null, p.cost.pc ? `${t('res.pc')} ${p.cost.pc}` : null].filter(Boolean).join(' · ');

  return (
    <View style={[styles.card, owned && styles.cardOwned]}>
      <View style={[styles.stripe, { backgroundColor: kindColors[p.kind] }]} />
      <Text style={[styles.cardTag, { color: kindColors[p.kind] }]}>
        {t(`policy.kind.${p.kind}`)}
        {national ? ` · ${t('policy.national')}` : ''}
      </Text>
      <Text style={styles.cardName}>{p.name[l]}</Text>
      <Text style={styles.cardDoes}>{p.does[l]}</Text>
      <Text style={styles.cardRisk}>{t('policy.risk', { text: p.risk[l] })}</Text>
      {owned ? (
        <View style={styles.ownedRow}>
          <Text style={[styles.badge, entry?.backfired && styles.badgeBad]}>{entry?.backfired ? t('policy.backfired') : t('policy.active')}</Text>
          {impactText && impact > 0 ? <Text style={styles.impact}>{impactText}</Text> : null}
        </View>
      ) : (
        <Pressable
          disabled={!!missing}
          onPress={() => game.buy(p.id, region)}
          style={({ pressed }) => [styles.buy, { backgroundColor: kindColors[p.kind] }, missing && styles.buyOff, pressed && styles.buyPressed]}
        >
          <Text style={[styles.buyText, missing && styles.buyTextOff]}>{missing ?? `${t('policy.buy')} · ${cost}`}</Text>
          {missing ? <Text style={styles.buyCost}>{cost}</Text> : null}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stripe: { position: 'absolute', top: 0, bottom: 0, start: 0, width: 6 },
  card: { backgroundColor: colors.paper, padding: 12, paddingLeft: 16, overflow: 'hidden', marginBottom: 10, borderRadius: 2, borderWidth: 2, borderColor: colors.ink },
  cardOwned: { backgroundColor: colors.paperDim },
  cardTag: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.deep, textAlign: 'left' },
  cardName: { fontFamily: fonts.title, fontSize: 19, color: colors.ink, textAlign: 'left' },
  cardDoes: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.ink, textAlign: 'left', marginTop: 4 },
  cardRisk: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.deep, textAlign: 'left', marginTop: 2 },
  ownedRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, flexWrap: 'wrap' },
  badge: { fontFamily: fonts.title, fontSize: 14, color: colors.paper, backgroundColor: colors.ink, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 2 },
  badgeBad: { backgroundColor: colors.signal },
  impact: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink },
  buy: { marginTop: 8, backgroundColor: colors.deep, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 2, alignItems: 'center' },
  buyOff: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.paperDim },
  buyPressed: { opacity: 0.7 },
  buyText: { fontFamily: fonts.title, fontSize: 17, color: colors.paper },
  buyTextOff: { color: '#8A7B6A' },
  buyCost: { fontFamily: fonts.body, fontSize: 14, color: colors.deep },

  screen: { flex: 1, backgroundColor: '#14202B' },
  content: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  swatch: { width: 28, height: 28, borderWidth: 2, borderColor: colors.paper },
  title: { fontFamily: fonts.title, fontSize: 34, color: colors.paper },
  section: { fontFamily: fonts.title, fontSize: 24, color: colors.paper, marginTop: 10, marginBottom: 8, textAlign: 'left' },
  forceRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  symbol: { marginTop: 2 },
  question: { fontFamily: fonts.title, fontSize: 18, color: colors.paperDim, width: 18, textAlign: 'center', marginTop: 0 },
  flex: { flex: 1 },
  empty: { fontFamily: fonts.body, fontSize: 16, color: colors.paperDim, textAlign: 'left' },
  close: { marginTop: 24, borderWidth: 2, borderColor: colors.paper, paddingVertical: 12, alignItems: 'center', borderRadius: 4 },
  closeText: { fontFamily: fonts.title, fontSize: 18, color: colors.paper },
});
