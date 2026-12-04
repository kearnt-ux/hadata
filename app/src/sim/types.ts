import type { ForceId } from '../data/forces.ts';
import type { RegionId } from '../data/regions.ts';

export type Forces = Record<ForceId, number>;

export type RegionState = {
  id: RegionId;
  hadata: number;
  ignorance: number;
  mood: number;
  forces: Forces;
  /** days in a row each force has been strong here (for auto-reveal) */
  strongDays: Forces;
};

/** A "why did that change" message. key = translation key, params fill the blanks. */
export type GameMessage = {
  day: number;
  key: string;
  params: Record<string, string | number>;
};

export type GameState = {
  day: number;
  regions: RegionState[];
  revealed: Record<ForceId, boolean>;
  messages: GameMessage[];
};
