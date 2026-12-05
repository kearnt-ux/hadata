import { AmaticSC_700Bold } from '@expo-google-fonts/amatic-sc';
import { FrankRuhlLibre_500Medium, FrankRuhlLibre_800ExtraBold } from '@expo-google-fonts/frank-ruhl-libre';
import { Heebo_500Medium, Heebo_700Bold, Heebo_900Black } from '@expo-google-fonts/heebo';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { initI18n } from '@/i18n';
import { game } from '@/lib/game';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Heebo_500Medium, Heebo_700Bold, Heebo_900Black, FrankRuhlLibre_500Medium, FrankRuhlLibre_800ExtraBold, AmaticSC_700Bold });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initI18n().finally(() => setReady(true));
    // Pause the clock while the app is in the background.
    const sub = AppState.addEventListener('change', (s) => (s === 'active' ? game.resume() : game.halt()));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (fontsLoaded && ready) SplashScreen.hideAsync();
  }, [fontsLoaded, ready]);

  if (!fontsLoaded || !ready) return null;
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.ink } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="crawl" options={{ animation: 'fade' }} />
        <Stack.Screen name="game" options={{ animation: 'fade' }} />
        <Stack.Screen name="region/[id]" options={{ presentation: 'formSheet', sheetAllowedDetents: [0.75, 1], sheetGrabberVisible: true, contentStyle: { backgroundColor: '#14202B' } }} />
      </Stack>
    </>
  );
}
