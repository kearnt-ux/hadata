import type { ForceId } from '../data/forces.ts';
import type { PolicyId } from '../data/policies.ts';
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

/** A policy the player has paid for. region = null for national laws. */
export type Enacted = {
  policy: PolicyId;
  region: RegionId | null;
  day: number;
  /** It backfired when enacted: it now works at reduced strength. */
  backfired: boolean;
  /** Total effect so far, per region (for the "what has this done" reports). */
  impact: Partial<Record<RegionId, number>>;
};

export type GameState = {
  day: number;
  budget: number;
  pc: number;
  enacted: Enacted[];
  regions: RegionState[];
  revealed: Record<ForceId, boolean>;
  messages: GameMessage[];
};
