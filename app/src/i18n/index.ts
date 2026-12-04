import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Updates from 'expo-updates';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager, Platform } from 'react-native';

import en from './en';
import he from './he';

export type Lang = 'he' | 'en';
// v2: test builds start in Hebrew for everyone (Kearn, Dec 4 2026); the English switch still works.
const KEY = 'hadata.lang.v2';

/** Default language: Hebrew, whatever the phone's language is. */
function defaultLang(): Lang {
  return 'he';
}

/** Make the native layout direction match the language. Returns true if a reload was triggered. */
async function applyDirection(lang: Lang): Promise<boolean> {
  const rtl = lang === 'he';
  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = rtl ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;
    }
    return false;
  }
  if (I18nManager.isRTL !== rtl) {
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
    // Direction only flips after a restart; a quick reload does it.
    try {
      await Updates.reloadAsync();
      return true;
    } catch {
      return false; // dev client without updates: takes effect on next launch
    }
  }
  return false;
}

export async function initI18n(): Promise<Lang> {
  let stored: string | null = null;
  try {
    stored = await AsyncStorage.getItem(KEY);
  } catch {}
  const lang: Lang = stored === 'he' || stored === 'en' ? stored : defaultLang();
  await i18n.use(initReactI18next).init({ // eslint-disable-line import/no-named-as-default-member
    resources: { he: { translation: he }, en: { translation: en } },
    lng: lang,
    fallbackLng: 'he',
    interpolation: { escapeValue: false },
  });
  await applyDirection(lang);
  return lang;
}

export async function setLanguage(lang: Lang) {
  try {
    await AsyncStorage.setItem(KEY, lang);
  } catch {}
  await i18n.changeLanguage(lang); // eslint-disable-line import/no-named-as-default-member
  await applyDirection(lang);
}

export default i18n;

/** Current language, for picking from data/names.ts */
export function lang(): Lang {
  return i18n.language === 'en' ? 'en' : 'he';
}
