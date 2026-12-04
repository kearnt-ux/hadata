// Region list: data-driven, so new regions (e.g. mixed cities, development towns) are
// just new entries here + a name in names.ts + a shape in mapShapes.ts.
// Starting values are 0..100 and loosely follow the real mood of each area.

export type RegionId = 'north' | 'haifa' | 'center' | 'jerusalem' | 'south';

export type RegionStart = {
  id: RegionId;
  hadata: number; // how much religion is being imposed (main score)
  ignorance: number; // feeds hadata
  mood: number; // mood toward the (secular) Prime Minister
  forces: { money: number; schools: number; politics: number; street: number };
};

export const REGIONS: RegionStart[] = [
  { id: 'north', hadata: 28, ignorance: 35, mood: 50, forces: { money: 10, schools: 15, politics: 15, street: 20 } },
  { id: 'haifa', hadata: 14, ignorance: 22, mood: 68, forces: { money: 5, schools: 8, politics: 8, street: 10 } },
  { id: 'center', hadata: 12, ignorance: 18, mood: 72, forces: { money: 15, schools: 8, politics: 10, street: 15 } },
  { id: 'jerusalem', hadata: 55, ignorance: 40, mood: 25, forces: { money: 30, schools: 35, politics: 40, street: 30 } },
  { id: 'south', hadata: 35, ignorance: 40, mood: 40, forces: { money: 10, schools: 25, politics: 25, street: 20 } },
];
