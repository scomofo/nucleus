import { elementAt } from "@/lib/curriculum";
import { labAudio } from "@/lib/lab-audio";
import { electronShells, region } from "@/lib/lab-models";
import { caption, dot, ring, INK, nucleus } from "@/lib/lab-particles";
import { Diagram, Key, Range, Workbench } from "./workbench";
import { LabChart } from "./lab-chart";

const presets = [
  { z: 6, n: 6, label: "C-12" },
  { z: 6, n: 8, label: "C-14" },
  { z: 26, n: 30, label: "Fe-56" },
  { z: 53, n: 78, label: "I-131" },
  { z: 92, n: 143, label: "U-235" },
  { z: 92, n: 146, label: "U-238" },
];
const descriptions: Record<string, string> = {
  "1-0": "Ordinary hydrogen has a single proton and no neutrons.",
  "1-1": "Deuterium is the stable isotope found in heavy water.",
  "1-2": "Tritium has a half-life of about 12 years.",
  "6-6": "This stable isotope defines the atomic mass unit.",
  "6-8": "This radioactive isotope is used to date organic matter.",
  "26-30": "This stable nucleus is close to the peak binding energy per nucleon.",
  "53-78": "This fission product has a half-life of about eight days.",
  "55-82": "This radioactive fission product has a half-life of about 30 years.",
  "92-143": "This radioactive isotope sustains fission in many power reactors.",
  "92-146": "This radioactive isotope makes up over 99% of natural uranium.",
};

type AtomProps = { z: number; n: number; onChange: (z: number, n: number) => void };

export function AtomLab({ z, n, onChange }: AtomProps) {
  const el = elementAt(z);
  const mass = z + n;
  const shells = electronShells(z);
  const detail = descriptions[`${z}-${n}`];
  const name = `${el.name}-${mass}`;
  function set(protons: number, neutrons: number) {
    labAudio.click();
    onChange(protons, neutrons);
  }

  function draw(ctx: CanvasRenderingContext2D) {
    const radius = Math.min(68, 21 + Math.sqrt(mass) * 3.4);
    ctx.translate(280, 170);
    nucleus(ctx, 0, 0, radius, z, n);
    shells.forEach((count, i) => {
      const orbit = radius + 15 + ((156 - radius - 15) * (i + 1)) / shells.length;
      ring(ctx, 0, 0, orbit, "#8d9590");
      for (let j = 0; j < count; j++) {
        const angle = (j / count) * 2 * Math.PI + i * 0.8 - 0.65;
        dot(ctx, orbit * Math.cos(angle), orbit * Math.sin(angle), 4.5, INK);
      }
    });
    caption(ctx, `Z = ${z}`, -218, -134);
    caption(ctx, `A = ${mass}`, 218, 144);
  }

  return (
    <>
      <Workbench
        id="atom"
        title={name}
        diagram={
          <Diagram
            draw={draw}
            label={`${name} with ${z} protons and ${n} neutrons. Electrons per shell: ${shells.join(", ")}.`}
          />
        }
        legend={
          <>
            <Key tone="warm">Proton</Key>
            <Key tone="cool">Neutron</Key>
            <Key tone="ink">Electron</Key>
          </>
        }
      >
        <div className="lab-isotope" aria-live="polite">
          <span>
            <sup>{mass}</sup>
            {el.symbol}
          </span>
          <div>
            <strong>{name}</strong>
            <p>
              {region(z, n)} · {z} electrons
            </p>
          </div>
        </div>
        <div>
          <Range label="Protons" min={1} max={92} value={z} onChange={(p) => set(p, n)} />
          <Range label="Neutrons" max={160} value={n} onChange={(v) => set(z, v)} />
        </div>
        <div className="lab-presets" aria-label="Isotope presets" role="group">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              aria-pressed={p.z === z && p.n === n}
              onClick={() => set(p.z, p.n)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <p>
          {detail ??
            "Changing the number of neutrons changes the isotope. Changing the number of protons changes the element."}
        </p>
      </Workbench>
      <LabChart plot="atom" x={z} y={n} />
    </>
  );
}
