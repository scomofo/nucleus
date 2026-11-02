/**
 * Educational real-time reactor physics.
 * Point kinetics with delayed neutrons + lumped thermal model.
 * Time constants are stretched so students can feel the lag.
 */

/** Six-group U-235 delayed data (fractions sum to β). */
export const DELAYED_GROUPS = [
  { beta: 0.000215, lambda: 0.0124 }, // ~56 s
  { beta: 0.001424, lambda: 0.0305 }, // ~23 s
  { beta: 0.001274, lambda: 0.111 }, // ~9 s
  { beta: 0.002568, lambda: 0.301 }, // ~3.3 s
  { beta: 0.000748, lambda: 1.14 }, // ~0.9 s
  { beta: 0.000273, lambda: 3.01 }, // ~0.3 s
] as const;

export const BETA = DELAYED_GROUPS.reduce((s, g) => s + g.beta, 0); // ≈ 0.0065

/**
 * Pre-computed effective delayed decay constant (λ_eff) at module load
 * to eliminate array reduction overhead during 30 FPS period() evaluations.
 */
export const LAMBDA_EFF =
  DELAYED_GROUPS.reduce((s, g) => s + g.beta * g.lambda, 0) / BETA;

/** Effective prompt lifetime (s) — stretched for teaching. */
export const LAMBDA_PROMPT = 0.08;

/**
 * Pre-computed static equilibrium precursor factors: (β_i / (Λ * λ_i))
 * Pre-computed at module initialization to eliminate per-element division operations
 * during reactor state initialization and reset cycles.
 */
const PRECURSOR_EQUILIBRIUM_FACTORS = DELAYED_GROUPS.map(
  (g) => g.beta / (LAMBDA_PROMPT * g.lambda),
);

/** Reactivity coefficients (Δk / °C). */
export const ALPHA_FUEL = -2.5e-5; // Doppler
export const ALPHA_COOL = -1.5e-4; // moderator density

/** Thermal capacities & couplings (toy units). */
const C_FUEL = 25;
const C_COOL = 40;
const H_FC = 8; // fuel → coolant
const H_CS = 6; // coolant → sink
const T_SINK = 288; // secondary / inlet (°C)
const POWER_SCALE = 380; // heat at n=1

/** Rod worth curve: fully out → +ρ, fully in → large negative. */
const ROD_RHO_OUT = 0.008; // Δk at 0% insertion
const ROD_RHO_IN = -0.05; // Δk at 100% (scram depth)
const SCRAM_EXTRA = -0.04;

export type ReactorState = {
  /** Normalized power / neutron density (1 ≈ 100% rated). */
  n: number;
  /** Delayed precursor concentrations (one per group). */
  c: number[];
  tfuel: number;
  tcool: number;
  /** 0 = withdrawn, 100 = fully inserted. */
  rod: number;
  scram: boolean;
};

export function createReactorState(overrides?: Partial<ReactorState>): ReactorState {
  const n = overrides?.n ?? 0.2;
  // Equilibrium precursors: c_i = (β_i / (Λ λ_i)) n
  // Optimization: Multiply pre-computed equilibrium factors by n instead of re-evaluating divisions.
  const c =
    overrides?.c ??
    PRECURSOR_EQUILIBRIUM_FACTORS.map((factor) => factor * n);
  return {
    n,
    c,
    tfuel: overrides?.tfuel ?? 520,
    tcool: overrides?.tcool ?? 295,
    rod: overrides?.rod ?? 62,
    scram: overrides?.scram ?? false,
  };
}

/** Reactivity Δk from rods, temperatures, scram. */
export function reactivity(s: ReactorState): number {
  const x = s.rod / 100;
  const rodRho = ROD_RHO_OUT * (1 - x) + ROD_RHO_IN * x;
  const doppler = ALPHA_FUEL * (s.tfuel - 580);
  const mod = ALPHA_COOL * (s.tcool - 305);
  const scram = s.scram ? SCRAM_EXTRA : 0;
  return rodRho + doppler + mod + scram;
}

/** k-eff ≈ 1 + ρ (small-ρ approximation). */
export function keff(s: ReactorState): number {
  return 1 + reactivity(s);
}

/** Reactivity in dollars. */
export function rhoDollars(s: ReactorState): number {
  return reactivity(s) / BETA;
}

/**
 * Approximate asymptotic period (s).
 * Positive = rising, negative = falling. Null near critical.
 */
export function period(s: ReactorState): number | null {
  const rho = reactivity(s);
  if (Math.abs(rho) < 1e-5) return null;
  // Inhour-ish: T ≈ (β−ρ)/(λ_eff ρ) for delayed, or Λ/ρ for prompt
  if (rho >= BETA) {
    // prompt supercritical — very short period
    return LAMBDA_PROMPT / (rho - BETA + 1e-9);
  }
  return (BETA - rho) / (LAMBDA_EFF * rho + 1e-12);
}

/** Advance physics by dt seconds (substeps for stability). */
export function stepReactor(s: ReactorState, dt: number): void {
  const steps = Math.max(1, Math.ceil(dt / 0.02));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) substep(s, h);
}

function substep(s: ReactorState, h: number): void {
  // Scram drives rods in
  if (s.scram) {
    s.rod = Math.min(100, s.rod + 90 * h);
  }

  const rho = reactivity(s);
  const n = Math.max(s.n, 1e-9);

  // Point kinetics (explicit Euler — stable at our stretched Λ and small h)
  let source = 0;
  for (let i = 0; i < DELAYED_GROUPS.length; i++) {
    source += DELAYED_GROUPS[i]!.lambda * s.c[i]!;
  }
  const dn = ((rho - BETA) / LAMBDA_PROMPT) * n + source;
  const nNew = Math.max(1e-6, Math.min(2.5, n + dn * h));

  for (let i = 0; i < DELAYED_GROUPS.length; i++) {
    const g = DELAYED_GROUPS[i]!;
    const dc = (g.beta / LAMBDA_PROMPT) * n - g.lambda * s.c[i]!;
    s.c[i] = Math.max(0, s.c[i]! + dc * h);
  }
  s.n = nNew;

  // Lumped thermal
  const power = s.n * POWER_SCALE;
  const qfc = H_FC * (s.tfuel - s.tcool);
  const qcs = H_CS * (s.tcool - T_SINK);
  s.tfuel += ((power - qfc) / C_FUEL) * h;
  s.tcool += ((qfc - qcs) / C_COOL) * h;
  s.tfuel = Math.max(250, Math.min(1400, s.tfuel));
  s.tcool = Math.max(250, Math.min(400, s.tcool));
}

/** Format period for UI. */
export function formatPeriod(T: number | null): string {
  if (T == null || !Number.isFinite(T)) return "∞";
  if (Math.abs(T) > 500) return "∞";
  if (Math.abs(T) < 0.5) return `${T.toFixed(2)} s`;
  return `${T.toFixed(1)} s`;
}
