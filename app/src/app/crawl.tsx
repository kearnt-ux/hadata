import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts } from '@/theme';

/** How long the opening crawl runs before the game starts on its own. Kearn (Dec 5): slower so it can be read; Skip is always there. */
const CRAWL_MS = 30000;

/**
 * Star Wars-style opening crawl, shown when a new game starts.
 * Tilted text rolls up and away; tap anywhere or "Skip" to go straight to the game.
 * (Later: a different text per difficulty, an easy start as a warning, a hard one as an emergency.)
 */
export default function Crawl() {
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  const progress = useRef(new Animated.Value(0)).current;
  const done = useRef(false);
  // Original music made for the crawl (assets/crawl-music.mp3, ~32 s).
  // v0.1 binary has no audio module: music comes with the v0.2.0 APK.
  const music = { pause() {}, play() {}, volume: 1 };

  const finish = () => {
    if (done.current) return;
    done.current = true;
    progress.stopAnimation();
    try {
      music.pause();
    } catch {}
    router.replace('/game');
  };

  useEffect(() => {
    try {
      music.volume = 0.8;
      music.play();
    } catch {}
    Animated.timing(progress, {
      toValue: 1,
      duration: CRAWL_MS,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start(({ finished }) => finished && finish());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [height * 0.55, -height * 1.05] });
  const opacity = progress.interpolate({ inputRange: [0, 0.08, 0.8, 1], outputRange: [0, 1, 1, 0] });
  const body = t('crawl.body', { returnObjects: true }) as string[];

  return (
    <Pressable style={styles.screen} onPress={finish}>
      <View style={styles.stage} pointerEvents="none">
        <Animated.View
          style={[
            styles.crawl,
            { opacity, transform: [{ perspective: 600 }, { rotateX: '28deg' }, { translateY }] },
          ]}
        >
          <Text style={styles.chapter}>{t('crawl.chapter')}</Text>
          <Text style={styles.title}>{t('crawl.title')}</Text>
          {body.map((line, i) => (
            <Text key={i} style={styles.line}>
              {line}
            </Text>
          ))}
        </Animated.View>
      </View>
      <SafeAreaView style={styles.skipRow} pointerEvents="box-none">
        <Pressable onPress={finish} style={styles.skip} hitSlop={12}>
          <Text style={styles.skipText}>{t('crawl.skip')}</Text>
        </Pressable>
      </SafeAreaView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ink },
  stage: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  crawl: { width: '64%', alignItems: 'center' },
  chapter: { fontFamily: fonts.hand, fontSize: 30, color: colors.signal, marginBottom: 4, textAlign: 'center' },
  title: { fontFamily: fonts.title, fontSize: 64, color: colors.signal, marginBottom: 20, textAlign: 'center' },
  line: { fontFamily: fonts.bodyBold, fontSize: 21, lineHeight: 31, color: colors.paper, textAlign: 'center', marginBottom: 16 },
  skipRow: { position: 'absolute', bottom: 0, left: 0, right: 0, alignItems: 'center' },
  skip: { backgroundColor: colors.ink, borderWidth: 2, borderColor: colors.paperDim, paddingHorizontal: 22, paddingVertical: 8, borderRadius: 4, marginBottom: 24 },
  skipText: { fontFamily: fonts.bodyBold, color: colors.paperDim, fontSize: 18 },
});
