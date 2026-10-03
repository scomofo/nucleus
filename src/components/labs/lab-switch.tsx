import { AtomLab } from "@/components/labs/atom-lab";
import { FissionLab } from "@/components/labs/fission-lab";
import { HalfLifeLab } from "@/components/labs/half-life-lab";
import { ReactorLab } from "@/components/labs/reactor-lab";
import type { LabId } from "@/lib/curriculum";

export function LabSwitch({ id }: { id: LabId }) {
  if (id === "atom") return <AtomLab />;
  if (id === "halflife") return <HalfLifeLab />;
  if (id === "fission") return <FissionLab />;
  return <ReactorLab />;
}
