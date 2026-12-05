import { cityNames, forceNames, forceTactics, regionNames } from '@/data/names';
import { POLICY_BY_ID, type PolicyId } from '@/data/policies';
import { lang } from '@/i18n';

export const regionName = (id: string) => regionNames[id]?.[lang()] ?? id;
export const forceName = (id: string) => forceNames[id]?.[lang()] ?? id;
export const forceTactic = (id: string) => forceTactics[id]?.[lang()] ?? '';
export const policyName = (id: string) => POLICY_BY_ID[id as PolicyId]?.name[lang()] ?? id;
export const cityName = (id: string) => cityNames[id]?.[lang()] ?? id;
