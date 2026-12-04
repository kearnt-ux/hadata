import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Clock } from '@/components/Clock';
import { IsraelMap } from '@/components/IsraelMap';
import { useGame } from '@/lib/game';
import { forceName, regionName } from '@/lib/names';
import { nationalHadata } from '@/sim/engine';
import type { GameMessage } from '@/sim/types';
import { colors, fonts, hadataColor } from '@/theme';

/** Turn a sim message into a sentence in the current language. */
export function useMessageText() {
  const { t } = useTranslation();
  return (m: GameMessage) => {
    const p: Record<string, string | number> = { ...m.params };
    if (typeof p.region === 'string') p.region = regionName(p.region);
    if (typeof p.force === 'string') p.force = forceName(p.force);
    return t(m.key, p);
  };
}

export default function Game() {
  const { t } = useTranslation();
  const { state } = useGame();
  const text = useMessageText();
  const national = nationalHadata(state);
  const last = state.messages[state.messages.length - 1];

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <Clock />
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
        <Text style={styles.newsText} numberOfLines={3}>
          {last ? text(last) : t('msg.empty')}
        </Text>
        <Text style={styles.hint}>{t('map.hint')}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ink },
  national: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingBottom: 6 },
  nationalLabel: { fontFamily: fonts.serifBold, color: colors.paper, fontSize: 14 },
  track: { flex: 1, height: 10, backgroundColor: colors.faint, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%' },
  nationalValue: { fontFamily: fonts.title, color: colors.paper, fontSize: 16, minWidth: 40, textAlign: 'right' },
  mapArea: { flex: 1, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
  news: { backgroundColor: colors.paper, marginHorizontal: 12, marginBottom: 8, padding: 12, borderRadius: 2, transform: [{ rotate: '-0.6deg' }] },
  newsTitle: { fontFamily: fonts.hand, fontSize: 22, color: colors.deep, textAlign: 'left' },
  newsText: { fontFamily: fonts.serif, fontSize: 15, color: colors.ink, textAlign: 'left', minHeight: 40 },
  hint: { fontFamily: fonts.serif, fontSize: 12, color: colors.deep, marginTop: 6, textAlign: 'left', opacity: 0.8 },
});
