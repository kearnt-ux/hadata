// ALL tuning numbers in one place. Change these to make the game faster/slower,
// harder/easier. Values are per game day unless noted.

export const CONFIG = {
  /** Real milliseconds per game day at 1x speed. */
  dayMs: 600,
  /** Speed choices on the clock (0 = paused). */
  speeds: [0, 1, 2, 4] as const,

  hadata: {
    baseGrowth: 0.02, // hadata creeps up on its own, even with no forces
    forceWeight: 0.06, // extra growth at full combined force pressure
    ignoranceWeight: 0.04, // extra growth at full ignorance
    moodResist: 0.03, // a region that likes the PM resists this much
    min: 0,
    max: 100,
  },
  ignorance: {
    drift: 0.01, // grows when nobody invests in fixing it
  },
  mood: {
    hadataPull: 0.004, // mood sinks a little as hadata rises above 50 (and recovers below)
  },
  forces: {
    growth: 0.03, // a force grows faster where hadata is already high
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
  },
};
