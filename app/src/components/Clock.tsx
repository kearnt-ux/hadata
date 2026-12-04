import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { game, useGame } from '@/lib/game';
import { CONFIG } from '@/sim/config';
import { colors, fonts } from '@/theme';

/** Day counter + pause / 1x / 2x / 4x. */
export function Clock() {
  const { t } = useTranslation();
  const { state, speed } = useGame();
  return (
    <View style={styles.row}>
      <Text style={styles.day}>{speed === 0 ? t('clock.paused') : t('clock.day', { day: state.day })}</Text>
      <View style={styles.buttons}>
        {CONFIG.speeds.map((s) => (
          <Pressable
            key={s}
            onPress={() => game.setSpeed(s)}
            accessibilityLabel={s === 0 ? t('clock.pause') : `${s}x`}
            style={[styles.btn, speed === s && styles.btnOn]}
            hitSlop={6}
          >
            <Text style={[styles.btnText, speed === s && styles.btnTextOn]}>{s === 0 ? 'II' : `${s}x`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 },
  day: { fontFamily: fonts.title, fontSize: 20, color: colors.paper, minWidth: 90 },
  buttons: { flexDirection: 'row', gap: 6 },
  btn: { minWidth: 44, height: 40, borderRadius: 4, borderWidth: 2, borderColor: colors.paper, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  btnOn: { backgroundColor: colors.paper },
  btnText: { fontFamily: fonts.title, fontSize: 16, color: colors.paper },
  btnTextOn: { color: colors.deep },
});
