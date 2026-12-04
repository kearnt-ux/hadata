// The simulation: plain TypeScript, no React, no phone. Easy to test and tune.
import { FORCES, type ForceId } from '../data/forces.ts';
import { POLICY_BY_ID, type PolicyId } from '../data/policies.ts';
import { REGIONS, type RegionId } from '../data/regions.ts';
import { CONFIG } from './config.ts';
import type { Enacted, Forces, GameMessage, GameState, RegionState } from './types.ts';

const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
const zeroForces = (): Forces => ({ money: 0, schools: 0, politics: 0, street: 0 });
const P = CONFIG.policies;

export function newGame(): GameState {
  return {
    day: 0,
    budget: CONFIG.budget.start,
    pc: CONFIG.pc.start,
    enacted: [],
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

/** How well policies work in this region: 0.5x where they hate the PM, 1.5x where they love the PM. */
export function effectiveness(r: RegionState): number {
  return 0.5 + r.mood / 100;
}

/** Policies that act on this region (its own + national laws). */
export function activeIn(enacted: Enacted[], region: RegionId): Enacted[] {
  return enacted.filter((e) => e.region === region || e.region === null);
}

/** 0..1: how far the science curriculum has kicked in. */
function scienceRamp(e: Enacted, day: number) {
  return Math.min(1, (day - e.day) / P.science.rampDays);
}

/** How fast hadata grows per day in this region right now (negative = shrinking). */
export function hadataGrowth(r: RegionState, enacted: Enacted[] = [], day = 0): number {
  const h = CONFIG.hadata;
  let g = h.baseGrowth + h.forceWeight * forcePressure(r) + h.ignoranceWeight * (r.ignorance / 100) - h.moodResist * (r.mood / 100);
  const eff = effectiveness(r);
  for (const e of activeIn(enacted, r.id)) {
    if (e.policy === 'science') g -= P.science.resist * scienceRamp(e, day) * eff;
    if (e.policy === 'arts') g += P.arts.hadata * eff * (r.mood / 100);
  }
  return g;
}

export type EnactResult = { state: GameState; error?: 'owned' | 'budget' | 'pc' };

/** Is this policy already active (in this region, or nationally)? */
export function isEnacted(state: GameState, id: PolicyId, region: RegionId | null): boolean {
  const scope = POLICY_BY_ID[id].scope;
  return state.enacted.some((e) => e.policy === id && (scope === 'national' || e.region === region));
}

/** The player buys a policy. Returns a NEW state, or the same state with an error. */
export function enact(state: GameState, id: PolicyId, regionId: RegionId): EnactResult {
  const pol = POLICY_BY_ID[id];
  const region = pol.scope === 'national' ? null : regionId;
  if (isEnacted(state, id, region)) return { state, error: 'owned' };
  if (state.budget < pol.cost.budget) return { state, error: 'budget' };
  if (state.pc < pol.cost.pc) return { state, error: 'pc' };

  const day = state.day;
  const messages: GameMessage[] = [...state.messages];
  const regions = state.regions.map((r) => ({ ...r, forces: { ...r.forces } }));
  let backfired = false;

  if (id === 'coreCurriculum') {
    const hit = regions.filter((r) => r.hadata > P.coreCurriculum.moodHitAboveHadata);
    for (const r of hit) r.mood = clamp(r.mood + P.coreCurriculum.moodHit);
    messages.push({ day, key: 'msg.enactedNational', params: { policy: id } });
    if (hit.length) messages.push({ day, key: 'msg.coreCurriculumHit', params: { regions: hit.map((r) => r.id).join(','), n: -P.coreCurriculum.moodHit } });
  } else if (id === 'banGroups' || id === 'restrictStands') {
    const r = regions.find((x) => x.id === region)!;
    const c = id === 'banGroups' ? P.banGroups : P.restrictStands;
    backfired = id === 'banGroups' ? r.hadata >= P.banGroups.backfireAboveHadata : r.mood < P.restrictStands.backfireBelowMood;
    if (backfired) {
      const force: ForceId = id === 'banGroups' ? 'schools' : 'street';
      r.forces[force] = clamp(r.forces[force] + c.backfireForce);
      r.mood = clamp(r.mood + c.backfireMood);
      messages.push({ day, key: id === 'banGroups' ? 'msg.backfireBan' : 'msg.backfireStands', params: { policy: id, region: r.id, n: -c.backfireMood } });
    } else {
      messages.push({ day, key: 'msg.enacted', params: { policy: id, region: r.id } });
    }
  } else if (region === null) {
    messages.push({ day, key: 'msg.enactedNational', params: { policy: id } });
  } else {
    messages.push({ day, key: 'msg.enacted', params: { policy: id, region } });
  }

  return {
    state: {
      ...state,
      budget: state.budget - pol.cost.budget,
      pc: state.pc - pol.cost.pc,
      regions,
      enacted: [...state.enacted, { policy: id, region, day, backfired, impact: {} }],
      messages: messages.slice(-50),
    },
  };
}

/** Which force each anti-force policy hits. */
const FORCE_POLICY: Partial<Record<PolicyId, { force: ForceId; perDay: number }>> = {
  transparency: { force: 'money', perDay: P.transparency.money },
  coreCurriculum: { force: 'politics', perDay: P.coreCurriculum.politics },
  banGroups: { force: 'schools', perDay: P.banGroups.schools },
  restrictStands: { force: 'street', perDay: P.restrictStands.street },
};

/** Advance the game by one day. Returns a NEW state (the old one is left untouched). */
export function tick(state: GameState): GameState {
  const day = state.day + 1;
  const messages = [...state.messages];
  const revealed = { ...state.revealed };
  const enacted: Enacted[] = state.enacted.map((e) => ({ ...e, impact: { ...e.impact } }));

  const regions = state.regions.map((old) => {
    const r: RegionState = { ...old, forces: { ...old.forces }, strongDays: { ...old.strongDays } };
    const eff = effectiveness(old);
    r.hadata = clamp(r.hadata + hadataGrowth(old, state.enacted, state.day));
    r.ignorance = clamp(r.ignorance + CONFIG.ignorance.drift);
    r.mood = clamp(r.mood - CONFIG.mood.hadataPull * (old.hadata - 50) * 0.1);
    for (const { id } of FORCES) {
      r.forces[id] = clamp(r.forces[id] + CONFIG.forces.growth * (old.hadata / 100));
    }

    // Policies at work in this region.
    for (const e of activeIn(enacted, r.id)) {
      const strength = e.backfired ? (e.policy === 'banGroups' ? P.banGroups.backfireStrength : P.restrictStands.backfireStrength) : 1;
      const add = (n: number) => (e.impact[r.id] = (e.impact[r.id] ?? 0) + n);
      if (e.policy === 'libraries' || e.policy === 'science') {
        const ramp = e.policy === 'science' ? scienceRamp(e, state.day) : 1;
        const before = r.ignorance;
        r.ignorance = clamp(r.ignorance + P[e.policy].ignorance * eff * ramp);
        add(before - r.ignorance);
        if (e.policy === 'science') r.forces.schools = clamp(r.forces.schools + P.science.schoolsPushback * ramp);
      } else if (e.policy === 'arts') {
        const before = r.mood;
        r.mood = clamp(r.mood + P.arts.mood * eff * (old.mood / 100));
        add(r.mood - before);
      } else {
        const fp = FORCE_POLICY[e.policy];
        if (fp) {
          const before = r.forces[fp.force];
          r.forces[fp.force] = clamp(before + fp.perDay * eff * strength);
          add(before - r.forces[fp.force]);
        }
      }
    }

    for (const { id } of FORCES) {
      r.strongDays[id] = r.forces[id] >= CONFIG.reveal.strength ? r.strongDays[id] + 1 : 0;
    }

    // Tell the player when a region crosses a hadata threshold, and why.
    for (const step of CONFIG.alerts.hadataSteps) {
      if (old.hadata < step && r.hadata >= step) {
        messages.push({ day, key: 'msg.hadataRose', params: { region: r.id, level: step } });
      }
    }
    for (const step of CONFIG.alerts.hadataFallSteps) {
      if (old.hadata >= step && r.hadata < step) {
        messages.push({ day, key: 'msg.hadataFell', params: { region: r.id, level: step, why: fallReason(r, enacted) } });
      }
    }
    return r;
  });

  // Uncovering forces: the media fund does it fast; otherwise a force that stays strong long enough shows itself.
  for (const { id } of FORCES) {
    if (revealed[id]) continue;
    const byMedia = regions.find((r) =>
      r.forces[id] >= P.media.minForce &&
      enacted.some((e) => e.policy === 'media' && e.region === r.id && day - e.day >= P.media.revealDays),
    );
    if (byMedia) {
      revealed[id] = true;
      messages.push({ day, key: 'msg.mediaRevealed', params: { force: id, region: byMedia.id } });
      continue;
    }
    const where = regions.find((r) => r.strongDays[id] >= CONFIG.reveal.days);
    if (where) {
      revealed[id] = true;
      messages.push({ day, key: 'msg.forceRevealed', params: { force: id, region: where.id, days: CONFIG.reveal.days } });
    }
  }

  // Every so often, each policy says what it has achieved so far.
  for (const e of enacted) {
    const age = day - e.day;
    if (age <= 0 || age % P.reportEvery !== 0) continue;
    const total = Object.values(e.impact).reduce((s, n) => s + (n ?? 0), 0);
    if (Math.abs(total) < 1) continue;
    const params: Record<string, string | number> = { policy: e.policy, n: Math.round(total) };
    if (e.region) params.region = e.region;
    const fp = FORCE_POLICY[e.policy];
    if (fp) params.force = fp.force;
    const kind = e.policy === 'arts' ? 'Mood' : fp ? 'Force' : 'Ignorance';
    messages.push({ day, key: `msg.report${kind}${e.region ? '' : 'National'}`, params });
  }

  const avgMood = regions.reduce((s, r) => s + r.mood, 0) / regions.length;
  return {
    day,
    budget: state.budget + CONFIG.budget.perDay,
    pc: state.pc + CONFIG.pc.perDay + CONFIG.pc.moodBonus * (avgMood / 100),
    enacted,
    regions,
    revealed,
    messages: messages.slice(-50),
  };
}

/** A translation key saying why hadata fell in this region. */
function fallReason(r: RegionState, enacted: Enacted[]): string {
  const here = activeIn(enacted, r.id).map((e) => e.policy);
  if (here.includes('science') || here.includes('libraries')) return 'why.education';
  if (here.includes('arts')) return 'why.culture';
  if (here.some((p) => FORCE_POLICY[p])) return 'why.forces';
  return 'why.mood';
}

/** Average hadata across the country. */
export function nationalHadata(state: GameState): number {
  return state.regions.reduce((s, r) => s + r.hadata, 0) / state.regions.length;
}

export type { ForceId };
