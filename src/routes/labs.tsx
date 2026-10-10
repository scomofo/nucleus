import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LAB_META } from "@/components/labs/lab-meta";
import { LabSwitch } from "@/components/labs/lab-switch";
import { cn } from "@/lib/utils";
import type { LabId } from "@/lib/curriculum";

const LAB_IDS: LabId[] = ["atom", "halflife", "fission", "reactor"];

function parseLab(v: unknown): LabId {
  return LAB_IDS.includes(v as LabId) ? (v as LabId) : "reactor";
}

export const Route = createFileRoute("/labs")({
  validateSearch: (s: Record<string, unknown>) => ({
    lab: parseLab(s.lab),
    rod: typeof s.rod === "number" ? Math.min(100, Math.max(0, s.rod)) : typeof s.rod === "string" && s.rod !== "" ? Math.min(100, Math.max(0, Number(s.rod) || 62)) : undefined,
    z: typeof s.z === "number" ? s.z : typeof s.z === "string" ? Number(s.z) || undefined : undefined,
    n: typeof s.n === "number" ? s.n : typeof s.n === "string" ? Number(s.n) || undefined : undefined,
  }),
  component: LabsPage,
});

function LabsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/labs" });
  const id = search.lab;
  const current = LAB_META.find((l) => l.id === id)!;

  function setId(next: LabId) {
    navigate({ search: (prev) => ({ ...prev, lab: next }) });
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">Workbench</p>
      <h1 className="mt-2 font-display text-3xl font-medium tracking-tight sm:text-4xl">Labs</h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
        Models, not simulators you could license a plant with. They exist so the numbers in the lessons have somewhere to live.
      </p>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1 sm:mt-8 sm:flex-wrap">
        {LAB_META.map((lab) => (
          <button
            key={lab.id}
            type="button"
            onClick={() => setId(lab.id)}
            className={cn(
              "h-10 shrink-0 rounded-full px-4 text-sm font-medium sm:h-11",
              lab.id === id ? "bg-primary text-primary-foreground" : "shadow-border-hover hover:bg-accent",
            )}
          >
            {lab.title}
          </button>
        ))}
      </div>

      <p className="mt-3 text-sm text-muted-foreground sm:mt-4">{current.dek}</p>

      <div className="mt-6 sm:mt-8">
        <LabSwitch id={id} search={search} />
      </div>
    </main>
  );
}
