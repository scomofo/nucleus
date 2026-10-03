import type { LabId } from "@/lib/curriculum";

export const LAB_META: { id: LabId; title: string; dek: string }[] = [
  { id: "atom", title: "Nucleus builder", dek: "Dial protons and neutrons. Watch the element change." },
  { id: "halflife", title: "Half-life", dek: "Watch a sample thin out, isotope by isotope." },
  { id: "fission", title: "Fission event", dek: "Fire a neutron at uranium-235." },
  { id: "reactor", title: "Reactor", dek: "Steer rods, read k-eff, feel Doppler lag." },
];
