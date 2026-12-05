import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Clock } from '@/components/Clock';
import { HelpButton, HowToPlay, useFirstTimeHelp } from '@/components/HowToPlay';
import { IsraelMap } from '@/components/IsraelMap';
import { useGame } from '@/lib/game';
import { forceName, policyName, regionName } from '@/lib/names';
import { nationalHadata } from '@/sim/engine';
import type { GameMessage } from '@/sim/types';
import { colors, fonts, hadataColor } from '@/theme';

/** Turn a sim message into a sentence in the current language. */
export function useMessageText() {
  const { t, i18n } = useTranslation();
  // Hebrew templates write ב{{region}}: "ב" + "הצפון" must read "בצפון".
  const inName = (id: string) => {
    const n = regionName(id);
    return i18n.language === 'he' && n.startsWith('ה') ? n.slice(1) : n;
  };
  return (m: GameMessage) => {
    const p: Record<string, string | number> = { ...m.params };
    if (typeof p.region === 'string') p.region = inName(p.region);
    if (typeof p.regions === 'string') p.regions = p.regions.split(',').map(inName).join(i18n.language === 'he' ? ' וב' : ' and ');
    if (typeof p.force === 'string') p.force = forceName(p.force);
    if (typeof p.policy === 'string') p.policy = policyName(p.policy);
    if (typeof p.why === 'string') p.why = t(p.why);
    return t(m.key, p);
  };
}

export default function Game() {
  const { t } = useTranslation();
  const { state } = useGame();
  const text = useMessageText();
  const [help, setHelp] = useFirstTimeHelp();
  const national = nationalHadata(state);
  const recent = state.messages.slice(-3).reverse();

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <Clock />
      <HowToPlay visible={help} onClose={() => setHelp(false)} />
      <View style={styles.resources}>
        <Text style={styles.res}>
          {t('res.budget')} <Text style={[styles.resValue, { color: colors.gold }]}>{Math.floor(state.budget)}</Text>
        </Text>
        <HelpButton onPress={() => setHelp(true)} />
        <Text style={styles.res}>
          {t('res.pc')} <Text style={[styles.resValue, { color: colors.sky }]}>{Math.floor(state.pc)}</Text>
        </Text>
      </View>
      <View style={styles.national}>
        <Text style={styles.nationalLabel}>{t('map.national')}</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${national}%`, backgroundColor: hadataColor(national) }]} />
        </View>
        <Text style={styles.nationalValue}>{Math.round(national)}%</Text>
      </View>
      <View style={styles.mapArea}>
        <IsraelMap state={state} onSelect={(id) => router.push({ pathname: '/region/[id]', params: { id } })} />
      </View>
      <View style={styles.news}>
        <Text style={styles.newsTitle}>{t('msg.title')}</Text>
        {recent.length ? (
          recent.map((m, i) => (
            <Text key={`${m.day}-${m.key}-${i}`} style={[styles.newsText, i > 0 && styles.newsOld]} numberOfLines={i === 0 ? 4 : 2}>
              {text(m)}
            </Text>
          ))
        ) : (
          <Text style={styles.newsText}>{t('msg.empty')}</Text>
        )}
        <Text style={styles.hint}>{t('map.hint')}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0F1418' },
  national: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingBottom: 6 },
  nationalLabel: { fontFamily: fonts.bodyBold, color: colors.paper, fontSize: 15 },
  track: { flex: 1, height: 10, backgroundColor: colors.faint, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%' },
  nationalValue: { fontFamily: fonts.title, color: colors.paper, fontSize: 16, minWidth: 40, textAlign: 'right' },
  mapArea: { flex: 1, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
  news: { backgroundColor: colors.paper, marginHorizontal: 12, marginBottom: 8, padding: 12, borderRadius: 2, transform: [{ rotate: '-0.6deg' }] },
  newsTitle: { fontFamily: fonts.title, fontSize: 17, color: colors.deep, textAlign: 'left' },
  newsText: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.ink, textAlign: 'left', marginTop: 2 },
  newsOld: { fontSize: 14, opacity: 0.6 },
  resources: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 6 },
  res: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.paperDim },
  resValue: { fontFamily: fonts.title, fontSize: 18, color: colors.paper },
  hint: { fontFamily: fonts.body, fontSize: 14, color: colors.deep, marginTop: 6, textAlign: 'left', opacity: 0.8 },
});
