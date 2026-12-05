import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useState } from 'react';

import { HowToPlay } from '@/components/HowToPlay';
import { lang, setLanguage } from '@/i18n';
import { game } from '@/lib/game';
import { colors, fonts } from '@/theme';

/** Title screen. New game opens the story crawl, then the map. (Tutorial and difficulty choice come in later steps.) */
export default function Title() {
  const { t } = useTranslation();
  const [help, setHelp] = useState(false);
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.top}>
        <Pressable onPress={() => setLanguage(lang() === 'he' ? 'en' : 'he')} style={styles.lang} hitSlop={8}>
          <Text style={styles.langText}>{t('menu.language')}</Text>
        </Pressable>
      </View>
      <View style={styles.center}>
        {/* Kearn's posters (Dec 5), Hebrew or English by language: they already carry the title and tagline. */}
        <Image source={lang() === 'he' ? require('../../assets/poster-he.jpg') : require('../../assets/poster.jpg')} style={styles.poster} resizeMode="contain" accessibilityLabel={t('appName')} />
      </View>
      <HowToPlay visible={help} onClose={() => setHelp(false)} />
      <Pressable style={styles.howBtn} onPress={() => setHelp(true)}>
        <Text style={styles.howText}>{t('help.button')}</Text>
      </Pressable>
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
  screen: { flex: 1, backgroundColor: colors.ink, paddingHorizontal: 20, paddingBottom: 8 },
  top: { flexDirection: 'row', justifyContent: 'flex-end', paddingTop: 8 },
  lang: { borderWidth: 2, borderColor: colors.paper, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 4 },
  langText: { fontFamily: fonts.serifBold, color: colors.paper, fontSize: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', marginVertical: 10 },
  poster: { width: '100%', height: '100%', borderRadius: 3 },
  title: { fontFamily: fonts.title, fontSize: 84, color: colors.paper, letterSpacing: 1 },
  tagline: { fontFamily: fonts.hand, fontSize: 30, color: colors.paper, textAlign: 'center', marginTop: 8, transform: [{ rotate: '-2deg' }] },
  play: { backgroundColor: colors.signal, paddingVertical: 18, borderRadius: 4, alignItems: 'center', marginBottom: 24, borderWidth: 3, borderColor: colors.paper },
  howBtn: { borderWidth: 2, borderColor: colors.gold, paddingVertical: 12, borderRadius: 4, alignItems: 'center', marginBottom: 12 },
  howText: { fontFamily: fonts.title, fontSize: 18, color: colors.gold },
  playText: { fontFamily: fonts.title, fontSize: 24, color: colors.paper },
});
