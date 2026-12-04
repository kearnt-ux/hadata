// Hebrew UI strings. Names of regions/forces come from data/names.ts.
const he = {
  appName: 'הדתה',
  tagline: 'אתה ראש הממשלה. עצור את ההדתה.',
  crawl: {
    chapter: 'פרק א׳: האזהרה',
    title: 'הדתה',
    body: [
      'במדינה קטנה על חוף הים, משהו מתחיל לזחול.',
      'כסף זר קונה השפעה. בתי ספר משנים תוכנית. דוכנים צצים בכל פינה.',
      'אף אחד עוד לא יודע מי עומד מאחורי זה.',
      'אתה ראש הממשלה. יש לך זמן. אבל לא הרבה.',
    ],
    skip: 'דלג',
  },
  menu: { newGame: 'משחק חדש', continue: 'המשך', language: 'English' },
  clock: { day: 'יום {{day}}', paused: 'מושהה', pause: 'השהה', play: 'הפעל' },
  map: {
    hint: 'הקש על אזור כדי לראות מה קורה בו',
    national: 'הדתה ארצית',
    legendLow: 'חילוני',
    legendHigh: 'דתי',
  },
  region: {
    hadata: 'רמת הדתה',
    ignorance: 'בורות',
    mood: 'יחס לראש הממשלה',
    forces: 'כוחות פעילים',
    unknownForce: 'כוח לא מזוהה',
    unknownHint: 'משהו דוחף כאן הדתה. עוד לא ידוע מי.',
    policies: 'מדיניות פעילה',
    noPolicies: 'אין עדיין. מדיניות תגיע בשלב הבא.',
    trend: 'מגמה: {{sign}}{{value}} ביום',
    close: 'סגור',
  },
  msg: {
    title: 'מה קרה',
    hadataRose: 'ההדתה ב{{region}} עברה {{level}}. בלי השקעה בחינוך ובתרבות היא ממשיכה לטפס.',
    forceRevealed: 'נחשף: {{force}}. הם פעלו ב{{region}} במשך {{days}} ימים ולא יכלו להסתתר יותר.',
    empty: 'עדיין שקט. אבל ההדתה כבר זוחלת.',
  },
};
export default he;
