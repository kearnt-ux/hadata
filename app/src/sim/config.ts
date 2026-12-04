// ALL tuning numbers in one place. Change these to make the game faster/slower,
// harder/easier. Values are per game day unless noted.

export const CONFIG = {
  /** Real milliseconds per game day at 1x speed. */
  dayMs: 600,
  /** Speed choices on the clock (0 = paused). */
  speeds: [0, 1, 2, 4] as const,

  hadata: {
    baseGrowth: 0.012, // hadata creeps up on its own, even with no forces
    forceWeight: 0.1, // extra growth at full combined force pressure
    ignoranceWeight: 0.07, // extra growth at full ignorance
    moodResist: 0.05, // a region that likes the PM resists this much
    min: 0,
    max: 100,
  },

  /** The two resources. */
  budget: { start: 60, perDay: 0.35 },
  pc: { start: 30, perDay: 0.06, moodBonus: 0.1 }, // political capital: + moodBonus * (average mood / 100) a day

  /**
   * How well a policy works in a region: 0.5 + mood/100 (so 0.5x where they hate you, 1.5x where they love you).
   * Per-day effects below are at 1x.
   */
  policies: {
    libraries: { ignorance: -0.05 },
    science: { ignorance: -0.1, rampDays: 30, resist: 0.03, schoolsPushback: 0.015 },
    arts: { mood: 0.06, hadata: -0.03 }, // both scaled again by mood/100: little effect where mood is very low
    media: { revealDays: 10, minForce: 10 },
    transparency: { money: -0.05 },
    coreCurriculum: { politics: -0.06, moodHitAboveHadata: 45, moodHit: -10 },
    banGroups: { schools: -0.12, backfireAboveHadata: 55, backfireForce: 15, backfireMood: -8, backfireStrength: 0.3 },
    restrictStands: { street: -0.15, backfireBelowMood: 60, backfireForce: 15, backfireMood: -10, backfireStrength: 0.3 },
    /** Every this many days, each active policy reports what it has done so far. */
    reportEvery: 40,
  },
  ignorance: {
    drift: 0.01, // grows when nobody invests in fixing it
  },
  mood: {
    hadataPull: 0.004, // mood sinks a little as hadata rises above 50 (and recovers below)
  },
  forces: {
    growth: 0.02, // a force grows faster where hadata is already high
  },
  reveal: {
    /** A force reveals itself once it has been at least this strong somewhere ... */
    strength: 40,
    /** ... for this many days in a row. */
    days: 60,
  },
  /** Thresholds for the "why it changed" messages. */
  alerts: {
    hadataSteps: [25, 50, 75, 90],
    /** Good news when hadata falls back below one of these. */
    hadataFallSteps: [50, 40, 30, 20, 10],
  },
};
