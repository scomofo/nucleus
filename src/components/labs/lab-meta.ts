import type { LabId } from "@/lib/curriculum";

export const LAB_META: { id: LabId; title: string; dek: string }[] = [
  {
    id: "atom",
    title: "Nucleus builder",
    dek: "Change the proton and neutron counts to build an isotope.",
  },
  {
    id: "halflife",
    title: "Half-life",
    dek: "Track how many of the original nuclei remain as time passes.",
  },
  {
    id: "fission",
    title: "Fission event",
    dek: "Fire a slow neutron at uranium-235 and follow one possible outcome.",
  },
  {
    id: "reactor",
    title: "Reactor",
    dek: "Withdraw rods to raise power or insert them to absorb more neutrons.",
  },
];
