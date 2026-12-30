import { test } from "node:test";
import assert from "node:assert/strict";
import {
  electronShells,
  fissionStage,
  ISOTOPES,
  parseLabSearch,
  region,
  remainingFraction,
  valley,
} from "./lab-models.ts";
import { createReactorState, keff, period, rhoDollars, stepReactor } from "./reactor-physics.ts";

test("shared lab setups select only relevant fields and normalize particle counts", () => {
  assert.deepEqual(parseLabSearch({ lab: "atom", z: 26.4, n: "30", rod: 8 }), {
    lab: "atom",
    z: 26,
    n: 30,
  });
  assert.deepEqual(parseLabSearch({ lab: "atom", z: -1, n: 161 }), { lab: "atom", z: 1, n: 160 });
  assert.deepEqual(parseLabSearch({ lab: "atom", z: "", n: NaN }), {
    lab: "atom",
    z: undefined,
    n: undefined,
  });
  assert.deepEqual(parseLabSearch({ lab: "fission", iso: "c14" }), { lab: "fission" });
  assert.deepEqual(parseLabSearch({ lab: "invalid", rod: "110" }), { lab: "reactor", rod: 100 });
  assert.deepEqual(parseLabSearch({ lab: "reactor", rod: Infinity }), {
    lab: "reactor",
    rod: undefined,
  });
  assert.equal(parseLabSearch({ lab: "halflife", iso: "unknown" }).iso, undefined);
  for (const { id } of ISOTOPES) assert.equal(parseLabSearch({ lab: "halflife", iso: id }).iso, id);
});

test("each neutral atom has exactly Z electrons across valid shells", () => {
  for (let z = 1; z <= 92; z++) {
    const shells = electronShells(z);
    assert.equal(
      shells.reduce((a, b) => a + b, 0),
      z,
    );
    shells.forEach((n, i) => assert.ok(n > 0 && n <= 2 * (i + 1) ** 2));
  }
  assert.deepEqual(electronShells(26), [2, 8, 14, 2]);
  assert.deepEqual(electronShells(46), [2, 8, 18, 18]);
  assert.deepEqual(electronShells(92), [2, 8, 18, 32, 21, 9, 2]);
});

test("nuclide guide stays on the chart and includes both light and heavy nuclei", () => {
  for (let z = 1; z <= 92; z++) assert.ok(valley(z) >= 0 && valley(z) <= 160);
  assert.equal(region(6, 6), "Near the valley");
  assert.equal(region(26, 30), "Near the valley");
  assert.equal(region(92, 146), "Near the valley");
  assert.equal(region(6, 24), "Neutron rich");
  assert.equal(region(92, 80), "Proton rich");
});

test("decay and fission use a consistent timeline", () => {
  assert.equal(remainingFraction(0), 1);
  assert.equal(remainingFraction(6), 1 / 64);
  assert.ok(Math.abs(remainingFraction(1.5) - remainingFraction(0.5) / 2) < 1e-12);
  assert.deepEqual([0, 0.7, 2, 2.6, 5.4].map(fissionStage), [0, 1, 2, 3, 4]);
});

test("the reactor starts in equilibrium and responds in the right direction to rods and thermal feedback", () => {
  const steady = createReactorState();
  stepReactor(steady, 60);
  assert.equal(steady.n, 0.5);
  assert.equal(steady.c.length, 6);
  assert.equal(keff(steady), 1);
  assert.equal(period(steady), null);
  assert.ok(rhoDollars({ ...steady, tfuel: steady.tfuel + 10 }) < 0);
  assert.ok(rhoDollars({ ...steady, tcool: steady.tcool + 10 }) < 0);
  for (const rod of [40, 70]) {
    const s = createReactorState({ rod });
    const sign = Math.sign(50 - rod);
    assert.equal(Math.sign(period(s)!), sign);
    stepReactor(s, 20);
    assert.equal(Math.sign(s.n - steady.n), sign);
    assert.equal(s.scram, false);
  }
});

test("automatic control approaches the requested power without tripping", () => {
  for (const demand of [0.1, 0.75, 1]) {
    const s = createReactorState();
    stepReactor(s, 180, demand);
    assert.ok(Math.abs(s.n - demand) < 0.01);
    assert.equal(s.scram, false);
  }
});

test("each trip latches, fully inserts the rods and overrides demand", () => {
  for (const [reason, condition] of [
    ["Multiplication factor", { rod: 0 }],
    ["Coolant temperature", { tcool: 345 }],
    ["Fuel temperature", { tfuel: 905 }],
    ["Power", { n: 1.12 }],
  ] as const) {
    const s = createReactorState(condition);
    stepReactor(s, 6, 1);
    assert.equal(s.scram, true);
    assert.equal(s.trip, reason);
    assert.equal(s.rod, 100);
    assert.ok(s.n < 0.15);
  }
});
