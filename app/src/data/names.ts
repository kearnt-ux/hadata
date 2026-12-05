// ALL names in the game live here (regions, forces, later parties/people/places).
// Working labels use real place names for now. Before any public release they are
// swapped for a fictional country in ONE pass: edit only this file.

export type Bilingual = { he: string; en: string };

export const regionNames: Record<string, Bilingual> = {
  north: { he: 'הצפון', en: 'North' },
  haifa: { he: 'חיפה והחוף', en: 'Haifa & the Coast' },
  center: { he: 'המרכז', en: 'Center' },
  jerusalem: { he: 'ירושלים', en: 'Jerusalem' },
  south: { he: 'הדרום', en: 'South' },
};

export const forceNames: Record<string, Bilingual> = {
  money: { he: 'קרן הוד והדר', en: 'The Hod VeHadar Foundation' },
  schools: { he: 'רשת נתיבי אור', en: 'Netivei Ohr Education Network' },
  politics: { he: 'מפלגת ברית המסורת', en: 'The Covenant of Tradition Party' },
  street: { he: 'מתנדבי אור ברחוב', en: 'Or BaRechov Volunteers' },
};

// What each force does, in one line (shown once a force is uncovered).
export const forceTactics: Record<string, Bilingual> = {
  money: { he: 'קונה השפעה בכנסת', en: 'Buys influence in parliament' },
  schools: { he: 'חודרת לבתי ספר ולמשרד החינוך', en: 'Infiltrates schools and the education board' },
  politics: { he: 'עובדת דרך פוליטיקה ועסקאות קואליציוניות', en: 'Works through party politics and coalition deals' },
  street: { he: 'דוכנים בפינות רחוב ודלת לדלת', en: 'Street-corner stands and door-to-door outreach' },
};

// City labels on the map.
export const cityNames: Record<string, Bilingual> = {
  telaviv: { he: 'תל אביב', en: 'Tel Aviv' },
  haifa: { he: 'חיפה', en: 'Haifa' },
  jerusalem: { he: 'ירושלים', en: 'Jerusalem' },
  beersheba: { he: 'באר שבע', en: 'Beersheba' },
  eilat: { he: 'אילת', en: 'Eilat' },
  tiberias: { he: 'טבריה', en: 'Tiberias' },
};

export const countryName: Bilingual = { he: 'ישראל', en: 'Israel' };
