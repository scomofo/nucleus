import type { LabId } from "@/lib/curriculum";
import { DEFAULT_ROD } from "@/lib/reactor-physics";
import { ISOTOPES, type LabSearch } from "@/lib/lab-models";
import { AtomLab } from "./atom-lab";
import { FissionLab } from "./fission-lab";
import { HalfLifeLab } from "./half-life-lab";
import { ReactorLab } from "./reactor-lab";
import "./labs.css";

export type { LabSearch } from "@/lib/lab-models";

type LabProps = {
  id: LabId;
  search: LabSearch;
  onChange: (next: LabSearch) => void;
};

// The standalone page keeps a shareable setup in the URL. The same labs in a
// lesson own their settings locally so interacting never leaves the lesson.
export function LabSwitch({ id, search: settings, onChange: update }: LabProps) {
  const iso = ISOTOPES.find((i) => i.id === settings.iso) ?? ISOTOPES[1];
  return (
    <div className="lab-workspace">
      {id === "atom" && (
        <AtomLab
          z={settings.z ?? 6}
          n={settings.n ?? 6}
          onChange={(z, n) => update({ lab: id, z, n })}
        />
      )}
      {id === "halflife" && (
        <HalfLifeLab key={iso.id} isotope={iso} onChange={(iso) => update({ lab: id, iso })} />
      )}
      {id === "fission" && <FissionLab />}
      {id === "reactor" && (
        <ReactorLab
          rod={settings.rod ?? DEFAULT_ROD}
          onChange={(rod) => update({ lab: id, rod })}
        />
      )}
    </div>
  );
}
