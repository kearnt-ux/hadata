export type ForceId = 'money' | 'schools' | 'politics' | 'street';

// Map symbol per force (matches the four shapes on the poster).
export const FORCES: { id: ForceId; symbol: 'diamond' | 'square' | 'triangle' | 'circle' }[] = [
  { id: 'money', symbol: 'diamond' },
  { id: 'schools', symbol: 'square' },
  { id: 'politics', symbol: 'triangle' },
  { id: 'street', symbol: 'circle' },
];
