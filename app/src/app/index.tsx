import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { lang, setLanguage } from '@/i18n';
import { game } from '@/lib/game';
import { colors, fonts } from '@/theme';

/** Title screen. New game opens the story crawl, then the map. (Tutorial and difficulty choice come in later steps.) */
export default function Title() {
  const { t } = useTranslation();
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.top}>
        <Pressable onPress={() => setLanguage(lang() === 'he' ? 'en' : 'he')} style={styles.lang} hitSlop={8}>
          <Text style={styles.langText}>{t('menu.language')}</Text>
        </Pressable>
      </View>
      <View style={styles.center}>
        <Text style={styles.title}>{t('appName')}</Text>
        <Text style={styles.tagline}>{t('tagline')}</Text>
      </View>
      <Pressable
        style={styles.play}
        onPress={() => {
          game.start();
          router.push('/crawl');
        }}
      >
        <Text style={styles.playText}>{t('menu.newGame')}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.deep, padding: 24 },
  top: { flexDirection: 'row', justifyContent: 'flex-end' },
  lang: { borderWidth: 2, borderColor: colors.paper, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 4 },
  langText: { fontFamily: fonts.serifBold, color: colors.paper, fontSize: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontFamily: fonts.title, fontSize: 84, color: colors.paper, letterSpacing: 1 },
  tagline: { fontFamily: fonts.hand, fontSize: 30, color: colors.paper, textAlign: 'center', marginTop: 8, transform: [{ rotate: '-2deg' }] },
  play: { backgroundColor: colors.paper, paddingVertical: 18, borderRadius: 4, alignItems: 'center', marginBottom: 24, borderWidth: 3, borderColor: colors.ink },
  playText: { fontFamily: fonts.title, fontSize: 24, color: colors.deep },
});
