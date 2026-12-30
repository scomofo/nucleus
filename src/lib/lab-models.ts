import type { LabId } from "./curriculum.ts";

export type LabSearch = {
  lab: LabId;
  rod?: number;
  z?: number;
  n?: number;
  iso?: string;
};

export const ISOTOPES = [
  { id: "i131", name: "Iodine-131", half: 8, unit: "days", daughter: "Xe-131" },
  { id: "cs137", name: "Cesium-137", half: 30.1, unit: "years", daughter: "Ba-137m → Ba-137" },
  { id: "c14", name: "Carbon-14", half: 5730, unit: "years", daughter: "N-14" },
  { id: "pu239", name: "Plutonium-239", half: 24110, unit: "years", daughter: "U-235" },
  { id: "u235", name: "Uranium-235", half: 704, unit: "million years", daughter: "Th-231" },
  { id: "u238", name: "Uranium-238", half: 4.47, unit: "billion years", daughter: "Th-234" },
];

export function parseLabSearch(s: Record<string, unknown>): LabSearch {
  const count = (v: unknown, min: number, max: number) => {
    if (typeof v !== "number" && !(typeof v === "string" && v.trim())) return;
    const num = Number(v);
    if (Number.isFinite(num)) return Math.min(max, Math.max(min, Math.round(num)));
  };
  switch (s.lab) {
    case "atom":
      return { lab: "atom", z: count(s.z, 1, 92), n: count(s.n, 0, 160) };
    case "halflife":
      return { lab: "halflife", iso: ISOTOPES.find((i) => i.id === s.iso)?.id };
    case "fission":
      return { lab: "fission" };
    default:
      return { lab: "reactor", rod: count(s.rod, 0, 100) };
  }
}

// Fill subshells in order of increasing energy, then account for the ground-state
// exceptions where an electron occupies a different principal shell.
const SUBSHELLS = [
  [1, 2],
  [2, 2],
  [2, 6],
  [3, 2],
  [3, 6],
  [4, 2],
  [3, 10],
  [4, 6],
  [5, 2],
  [4, 10],
  [5, 6],
  [6, 2],
  [4, 14],
  [5, 10],
  [6, 6],
  [7, 2],
  [5, 14],
];
export function electronShells(z: number) {
  const shells: number[] = [];
  let left = z;
  for (const [shell, capacity] of SUBSHELLS) {
    const take = Math.min(left, capacity);
    shells[shell - 1] = (shells[shell - 1] ?? 0) + take;
    left -= take;
    if (!left) break;
  }
  function move(from: number, to: number, count = 1) {
    shells[from - 1] -= count;
    shells[to - 1] += count;
  }
  if ([24, 29].includes(z)) move(4, 3);
  if ([41, 42, 44, 45, 46, 47].includes(z)) move(5, 4, z === 46 ? 2 : 1);
  if ([57, 58, 64].includes(z)) move(4, 5);
  if ([78, 79].includes(z)) move(6, 5);
  if (z >= 89) move(5, 6, z === 90 ? 2 : 1);
  return shells.filter(Boolean);
}

// Smooth guide through representative nuclei. Proximity alone does not
// identify a stable isotope. Heavy elements can have no stable isotopes.
const GUIDE = [
  [1, 0],
  [2, 2],
  [20, 20],
  [26, 30],
  [40, 50],
  [50, 69],
  [62, 90],
  [82, 126],
  [92, 146],
];
export function valley(z: number) {
  const index = GUIDE.findIndex(([x]) => x >= z);
  if (index === 0) return GUIDE[0][1];
  const [x1, y1] = GUIDE[index - 1];
  const [x2, y2] = GUIDE[index];
  return y1 + ((z - x1) / (x2 - x1)) * (y2 - y1);
}
export function region(z: number, n: number) {
  const distance = Math.abs(n - valley(z));
  if (distance < 1 + z / 24) return "Near the valley";
  if (distance < 3 + z / 12) return "Edge of the valley";
  return n < valley(z) ? "Proton rich" : "Neutron rich";
}

export const remainingFraction = (halves: number) => 2 ** -halves;

export const FISSION_STAGES = [
  { time: 0, title: "At rest", text: "A uranium-235 nucleus can absorb a slow neutron." },
  {
    time: 0.15,
    title: "Approach",
    text: "A neutron can approach the positive nucleus without electrical repulsion.",
  },
  {
    time: 1.3,
    title: "Capture",
    text: "The excited uranium-236 nucleus stretches as its shape changes.",
  },
  {
    time: 2.6,
    title: "Split",
    text: "Two lighter fragments fly apart. Most of the energy goes into their motion.",
  },
  {
    time: 4,
    title: "After the split",
    text: "The prompt neutrons can go on to cause more fissions.",
  },
];

export function fissionStage(elapsed: number) {
  const next = FISSION_STAGES.findIndex((s) => s.time > elapsed);
  return (next === -1 ? FISSION_STAGES.length : next) - 1;
}
