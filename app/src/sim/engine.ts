// The simulation: plain TypeScript, no React, no phone. Easy to test and tune.
import { FORCES, type ForceId } from '../data/forces.ts';
import { REGIONS } from '../data/regions.ts';
import { CONFIG } from './config.ts';
import type { Forces, GameState, RegionState } from './types.ts';

const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
const zeroForces = (): Forces => ({ money: 0, schools: 0, politics: 0, street: 0 });

export function newGame(): GameState {
  return {
    day: 0,
    regions: REGIONS.map((r) => ({
      id: r.id,
      hadata: r.hadata,
      ignorance: r.ignorance,
      mood: r.mood,
      forces: { ...r.forces },
      strongDays: zeroForces(),
    })),
    revealed: { money: false, schools: false, politics: false, street: false },
    messages: [],
  };
}

/** Combined pressure of all forces in a region, 0..1 */
export function forcePressure(r: RegionState): number {
  const ids = FORCES.map((f) => f.id);
  return ids.reduce((s, id) => s + r.forces[id], 0) / (ids.length * 100);
}

/** How fast hadata grows per day in this region right now. */
export function hadataGrowth(r: RegionState): number {
  const h = CONFIG.hadata;
  return h.baseGrowth + h.forceWeight * forcePressure(r) + h.ignoranceWeight * (r.ignorance / 100) - h.moodResist * (r.mood / 100);
}

/** Advance the game by one day. Returns a NEW state (the old one is left untouched). */
export function tick(state: GameState): GameState {
  const day = state.day + 1;
  const messages = [...state.messages];
  const revealed = { ...state.revealed };

  const regions = state.regions.map((old) => {
    const r: RegionState = { ...old, forces: { ...old.forces }, strongDays: { ...old.strongDays } };
    r.hadata = clamp(r.hadata + hadataGrowth(old));
    r.ignorance = clamp(r.ignorance + CONFIG.ignorance.drift);
    r.mood = clamp(r.mood - CONFIG.mood.hadataPull * (old.hadata - 50) * 0.1);
    for (const { id } of FORCES) {
      r.forces[id] = clamp(r.forces[id] + CONFIG.forces.growth * (old.hadata / 100));
      r.strongDays[id] = r.forces[id] >= CONFIG.reveal.strength ? r.strongDays[id] + 1 : 0;
    }
    // Tell the player when a region crosses a hadata threshold.
    for (const step of CONFIG.alerts.hadataSteps) {
      if (old.hadata < step && r.hadata >= step) {
        messages.push({ day, key: 'msg.hadataRose', params: { region: r.id, level: step } });
      }
    }
    return r;
  });

  // Auto-reveal: a force that has been strong somewhere long enough is uncovered.
  for (const { id } of FORCES) {
    if (revealed[id]) continue;
    const where = regions.find((r) => r.strongDays[id] >= CONFIG.reveal.days);
    if (where) {
      revealed[id] = true;
      messages.push({ day, key: 'msg.forceRevealed', params: { force: id, region: where.id, days: CONFIG.reveal.days } });
    }
  }

  return { day, regions, revealed, messages: messages.slice(-50) };
}

/** Average hadata across the country. */
export function nationalHadata(state: GameState): number {
  return state.regions.reduce((s, r) => s + r.hadata, 0) / state.regions.length;
}

export type { ForceId };
