// Holds the running game and drives the real-time clock. The rules themselves live in src/sim.
import { useSyncExternalStore } from 'react';

import { CONFIG } from '@/sim/config';
import type { PolicyId } from '@/data/policies';
import type { RegionId } from '@/data/regions';
import { enact, newGame, tick } from '@/sim/engine';
import type { GameState } from '@/sim/types';

type Speed = (typeof CONFIG.speeds)[number];

let state: GameState = newGame();
let speed = 1 as Speed;
let timer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();
let snapshot: { state: GameState; speed: Speed } = { state, speed };

function emit() {
  snapshot = { state, speed };
  listeners.forEach((l) => l());
}

function restartTimer() {
  if (timer) clearInterval(timer);
  timer = null;
  if (speed > 0) {
    timer = setInterval(() => {
      state = tick(state);
      emit();
    }, CONFIG.dayMs / speed);
  }
}

export const game = {
  start() {
    state = newGame();
    speed = 1;
    restartTimer();
    emit();
  },
  setSpeed(s: Speed) {
    speed = s;
    restartTimer();
    emit();
  },
  /** Stop the clock without losing the chosen speed (e.g. app in background). */
  halt() {
    if (timer) clearInterval(timer);
    timer = null;
  },
  resume() {
    restartTimer();
  },
  /** Buy a policy. Returns an error code if it could not be bought. */
  buy(policy: PolicyId, region: RegionId) {
    const r = enact(state, policy, region);
    if (!r.error) {
      state = r.state;
      emit();
    }
    return r.error;
  },
};

export function useGame() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => snapshot,
  );
}
