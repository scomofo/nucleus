import { AtomLab } from "@/components/labs/atom-lab";
import { FissionLab } from "@/components/labs/fission-lab";
import { HalfLifeLab } from "@/components/labs/half-life-lab";
import { ReactorLab } from "@/components/labs/reactor-lab";
import type { LabId } from "@/lib/curriculum";

export type LabSearch = {
  lab: LabId;
  rod?: number;
  z?: number;
  n?: number;
  iso?: string;
};

export function LabSwitch({ id, search }: { id: LabId; search?: LabSearch }) {
  if (id === "atom") return <AtomLab initialZ={search?.z} initialN={search?.n} />;
  if (id === "halflife") return <HalfLifeLab initialIso={search?.iso} />;
  if (id === "fission") return <FissionLab />;
  return <ReactorLab initialRod={search?.rod} />;
}
