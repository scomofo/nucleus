/** A single energy group, six delayed groups, and two thermal reservoirs.
 * Time constants and gains are for classroom use. All power is relative to rated.
 */
const GROUPS = [
  { beta: 0.000215, lambda: 0.0124 },
  { beta: 0.001424, lambda: 0.0305 },
  { beta: 0.001274, lambda: 0.111 },
  { beta: 0.002568, lambda: 0.301 },
  { beta: 0.000748, lambda: 1.14 },
  { beta: 0.000273, lambda: 3.01 },
];
const BETA = GROUPS.reduce((s, g) => s + g.beta, 0);
const LIFETIME = 0.08; // seconds, stretched for teaching
const ROD_WORTH = 0.0002; // per percent insertion
export const DEFAULT_ROD = 50;
const LIMITS = { tfuel: 900, tcool: 340, n: 1.1, k: 1.006 };

export type ReactorState = {
  n: number;
  c: number[];
  tfuel: number;
  tcool: number;
  rod: number;
  scram: boolean;
  trip: string | null;
};

// At half power, heat transfer balances heat production: coolant rises
// 20 °C above its sink and fuel rises a further 180 °C above coolant.
export function createReactorState(overrides: Partial<ReactorState> = {}): ReactorState {
  const n = overrides.n ?? 0.5;
  return {
    n,
    c: GROUPS.map((g) => (n * g.beta) / (LIFETIME * g.lambda)),
    tfuel: 288 + 400 * n,
    tcool: 288 + 40 * n,
    rod: DEFAULT_ROD,
    scram: false,
    trip: null,
    ...overrides,
  };
}

function feedback(s: ReactorState) {
  return -2.5e-5 * (s.tfuel - 488) - 1.5e-4 * (s.tcool - 308);
}

export function reactivity(s: ReactorState) {
  return (DEFAULT_ROD - s.rod) * ROD_WORTH + feedback(s) - (s.scram ? 0.04 : 0);
}
export const keff = (s: ReactorState) => 1 / (1 - reactivity(s));
export const rhoDollars = (s: ReactorState) => reactivity(s) / BETA;

function powerRate(s: ReactorState) {
  let source = 0;
  for (let i = 0; i < GROUPS.length; i++) source += GROUPS[i].lambda * s.c[i];
  return ((reactivity(s) - BETA) * s.n) / LIFETIME + source;
}

// Instantaneous e-folding time, signed so a falling power has a negative period.
export function period(s: ReactorState) {
  const rate = powerRate(s);
  return Math.abs(rate) < 1e-9 ? null : s.n / rate;
}

function tripReason(s: ReactorState): string | null {
  if (s.tfuel >= LIMITS.tfuel) return "Fuel temperature";
  if (s.tcool >= LIMITS.tcool) return "Coolant temperature";
  if (s.n >= LIMITS.n) return "Power";
  if (keff(s) >= LIMITS.k) return "Multiplication factor";
  return null;
}

// Advance by up to 20 ms per substep. A latched shutdown overrides the controller.
export function stepReactor(s: ReactorState, dt: number, demand?: number) {
  const steps = Math.ceil(dt / 0.02);
  for (let i = 0; i < steps; i++) {
    const h = dt / steps;
    if (!s.scram) {
      s.trip = tripReason(s);
      if (s.trip) s.scram = true;
    }
    if (s.scram) {
      s.rod = Math.min(100, s.rod + 90 * h);
    } else if (demand !== undefined) {
      // Bound the controller's requested reactivity and rate of rod motion.
      const target = Math.max(-0.004, Math.min(0.004, (demand - s.n) * 0.04));
      const error = (reactivity(s) - target) / ROD_WORTH;
      s.rod = Math.min(100, Math.max(0, s.rod + Math.max(-10 * h, Math.min(10 * h, error))));
    }
    const dn = powerRate(s);
    for (let j = 0; j < GROUPS.length; j++) {
      const g = GROUPS[j];
      s.c[j] += h * ((g.beta / LIFETIME) * s.n - g.lambda * s.c[j]);
    }
    const transferred = (s.tfuel - s.tcool) / 360;
    const removed = (s.tcool - 288) / 40;
    s.tfuel += h * (s.n - transferred) * 90;
    s.tcool += h * (transferred - removed) * 16;
    s.n = Math.max(0, s.n + dn * h);
  }
}
