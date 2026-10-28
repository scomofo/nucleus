import { memo } from "react";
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

type LabSwitchProps = {
  id: LabId;
  search?: LabSearch;
};

// Optimization: Compare lab ID and primitive search query params to skip unnecessary lab sub-tree
// re-renders when TanStack Router's useSearch returns a new search object reference with identical values.
function areLabSwitchPropsEqual(prev: LabSwitchProps, next: LabSwitchProps): boolean {
  if (prev.id !== next.id) return false;
  return (
    prev.search?.rod === next.search?.rod &&
    prev.search?.z === next.search?.z &&
    prev.search?.n === next.search?.n &&
    prev.search?.iso === next.search?.iso
  );
}

export const LabSwitch = memo(function LabSwitch({ id, search }: LabSwitchProps) {
  if (id === "atom") return <AtomLab initialZ={search?.z} initialN={search?.n} />;
  if (id === "halflife") return <HalfLifeLab initialIso={search?.iso} />;
  if (id === "fission") return <FissionLab />;
  return <ReactorLab initialRod={search?.rod} />;
}, areLabSwitchPropsEqual);
