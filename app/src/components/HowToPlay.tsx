import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { game } from '@/lib/game';
import { colors, fonts, kindColors } from '@/theme';

const SEEN_KEY = 'hadata.seenHowToPlay';
const SECTION_COLORS = [colors.signal, colors.teal, colors.gold, kindColors.education, colors.orange, kindColors.law];

/** "How to play" pop-up. Pauses the game clock while open. */
export function HowToPlay({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const sections = t('help.sections', { returnObjects: true }) as { title: string; text: string }[];

  useEffect(() => {
    if (!visible) return;
    game.halt();
    return () => game.resume();
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>{t('help.title')}</Text>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
            {sections.map((s, i) => (
              <View key={i} style={styles.section}>
                <View style={[styles.dot, { backgroundColor: SECTION_COLORS[i % SECTION_COLORS.length] }]}>
                  <Text style={styles.num}>{i + 1}</Text>
                </View>
                <View style={styles.flex}>
                  <Text style={styles.sTitle}>{s.title}</Text>
                  <Text style={styles.sText}>{s.text}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
          <Pressable style={styles.close} onPress={onClose}>
            <Text style={styles.closeText}>{t('help.close')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

/** Shows the pop-up automatically the first time a game starts on this phone. */
export function useFirstTimeHelp(): [boolean, (v: boolean) => void] {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(SEEN_KEY)
      .then((v) => {
        if (!v) {
          setOpen(true);
          AsyncStorage.setItem(SEEN_KEY, '1').catch(() => {});
        }
      })
      .catch(() => {});
  }, []);
  return [open, setOpen];
}

/** The round "?" button that opens the pop-up. */
export function HelpButton({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  return (
    <Pressable onPress={onPress} style={styles.helpBtn} hitSlop={8} accessibilityLabel={t('help.title')}>
      <Text style={styles.helpBtnText}>?</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(10,15,25,0.75)', justifyContent: 'center', padding: 18 },
  sheet: { backgroundColor: colors.paper, borderRadius: 4, borderWidth: 3, borderColor: colors.ink, maxHeight: '90%', padding: 16 },
  title: { fontFamily: fonts.title, fontSize: 28, color: colors.sea, textAlign: 'center', marginBottom: 8 },
  scroll: { flexGrow: 0 },
  content: { paddingBottom: 6 },
  section: { flexDirection: 'row', gap: 10, marginBottom: 12, alignItems: 'flex-start' },
  dot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  num: { fontFamily: fonts.title, fontSize: 15, color: colors.paper },
  flex: { flex: 1 },
  sTitle: { fontFamily: fonts.title, fontSize: 17, color: colors.ink, textAlign: 'left' },
  sText: { fontFamily: fonts.serif, fontSize: 15, lineHeight: 21, color: colors.ink, textAlign: 'left' },
  close: { marginTop: 8, backgroundColor: colors.teal, paddingVertical: 12, borderRadius: 4, alignItems: 'center' },
  closeText: { fontFamily: fonts.title, fontSize: 18, color: colors.paper },
  helpBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.ink },
  helpBtnText: { fontFamily: fonts.title, fontSize: 22, color: colors.ink },
});
