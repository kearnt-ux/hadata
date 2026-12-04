import { forceNames, forceTactics, regionNames } from '@/data/names';
import { lang } from '@/i18n';

export const regionName = (id: string) => regionNames[id]?.[lang()] ?? id;
export const forceName = (id: string) => forceNames[id]?.[lang()] ?? id;
export const forceTactic = (id: string) => forceTactics[id]?.[lang()] ?? '';
