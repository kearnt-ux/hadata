// The player's policies: names, costs and plain-language texts, in Hebrew and English.
// Kearn can tweak names, texts and costs here without touching game logic.
// How STRONG each policy is (per-day effects) lives in sim/config.ts -> CONFIG.policies.

import type { Bilingual } from './names.ts';

export type PolicyId =
  | 'libraries'
  | 'science'
  | 'arts'
  | 'media'
  | 'transparency'
  | 'coreCurriculum'
  | 'banGroups'
  | 'restrictStands';

export type PolicyKind = 'education' | 'culture' | 'media' | 'law';

export type Policy = {
  id: PolicyId;
  kind: PolicyKind;
  /** 'region' = bought for one region; 'national' = one law for the whole country */
  scope: 'region' | 'national';
  cost: { budget: number; pc: number };
  name: Bilingual;
  /** What it does, one line */
  does: Bilingual;
  /** The catch, one line */
  risk: Bilingual;
};

export const POLICIES: Policy[] = [
  {
    id: 'libraries',
    kind: 'education',
    scope: 'region',
    cost: { budget: 25, pc: 0 },
    name: { he: 'ספריות ותוכניות קריאה בבתי ספר', en: 'School libraries and reading programs' },
    does: { he: 'מוריד בורות לאט ובהתמדה.', en: 'Slowly and steadily lowers ignorance.' },
    risk: { he: 'איטי. עובד בכל מקום, אבל בחולשה.', en: 'Slow. Works everywhere, but weakly.' },
  },
  {
    id: 'science',
    kind: 'education',
    scope: 'region',
    cost: { budget: 50, pc: 15 },
    name: { he: 'תוכנית מדע וחשיבה ביקורתית', en: 'Science and critical-thinking curriculum' },
    does: { he: 'מוריד בורות בחוזקה ומחסן את האזור מפני הדתה.', en: 'Strongly lowers ignorance and makes the region resistant to hadata.' },
    risk: { he: 'לוקח זמן להתחיל לעבוד. רשת בתי הספר הדתית דוחפת נגד.', en: 'Takes time to kick in. The religious schools network pushes back.' },
  },
  {
    id: 'arts',
    kind: 'culture',
    scope: 'region',
    cost: { budget: 15, pc: 0 },
    name: { he: 'מימון אמנות ותרבות מקומית', en: 'Local arts and culture funding' },
    does: { he: 'מעלה את היחס אליך ואת הפתיחות, ומאט את ההדתה.', en: 'Raises mood toward you and openness, and slows hadata.' },
    risk: { he: 'כמעט לא עובד באזור שכבר שונא אותך.', en: 'Barely works in a region that already dislikes you.' },
  },
  {
    id: 'media',
    kind: 'media',
    scope: 'region',
    cost: { budget: 30, pc: 0 },
    name: { he: 'קרן לתקשורת עצמאית ועיתונות חוקרת', en: 'Independent media and investigative journalism fund' },
    does: { he: 'חושף מהר את הכוחות הנסתרים שפועלים באזור.', en: 'Quickly uncovers the hidden forces active in the region.' },
    risk: { he: 'לא עושה כלום נגד כוח שכבר נחשף.', en: 'Does nothing against a force already uncovered.' },
  },
  {
    id: 'transparency',
    kind: 'law',
    scope: 'national',
    cost: { budget: 0, pc: 20 },
    name: { he: 'חוק שקיפות במימון החינוך', en: 'Education funding transparency law' },
    does: { he: 'מחליש בכל הארץ את השפעת הכסף על הכנסת.', en: "Weakens the money force's grip on parliament, nationwide." },
    risk: { he: 'איטי, ועולה הון פוליטי שחסר למהלכים אחרים.', en: 'Slow, and costs political capital other moves need.' },
  },
  {
    id: 'coreCurriculum',
    kind: 'law',
    scope: 'national',
    cost: { budget: 0, pc: 35 },
    name: { he: 'תקציב שווה רק עם לימודי ליבה', en: 'Equal school budgets tied to a core curriculum' },
    does: { he: 'שובר בכל הארץ את המנוף הקואליציוני על תקציבי בתי ספר.', en: 'Breaks coalition leverage over school budgets, nationwide.' },
    risk: { he: 'באזורים דתיים מרגישים שזה נגדם, והיחס אליך יורד.', en: 'Religious regions feel targeted, and their mood toward you drops.' },
  },
  {
    id: 'banGroups',
    kind: 'law',
    scope: 'region',
    cost: { budget: 10, pc: 30 },
    name: { he: 'איסור על גופים חיצוניים בשעות הלימודים', en: 'Ban outside groups from school hours' },
    does: { he: 'פוגע בחדות ברשת בתי הספר הדתית.', en: 'Sharply cuts the religious schools network.' },
    risk: { he: 'עלול להתהפך: איפה שההדתה כבר גבוהה, הם הופכים לקורבנות וזוכים לאהדה.', en: 'Can backfire: where hadata is already high, they become victims and win sympathy.' },
  },
  {
    id: 'restrictStands',
    kind: 'law',
    scope: 'region',
    cost: { budget: 0, pc: 10 },
    name: { he: 'הגבלת דוכנים ברחוב', en: 'Restrict street stands' },
    does: { he: 'פוגע מהר במתנדבי הרחוב.', en: 'Quickly cuts the street volunteers.' },
    risk: { he: 'התהפכות קלאסית: אם לא אוהבים אותך שם, הם הופכים לקדושים מעונים.', en: "Classic backfire: if the region doesn't like you, they become martyrs." },
  },
];

export const POLICY_BY_ID = Object.fromEntries(POLICIES.map((p) => [p.id, p])) as Record<PolicyId, Policy>;
