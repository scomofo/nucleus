import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";
import { LAB_META } from "@/components/labs/lab-meta";
import { LabSwitch } from "@/components/labs/lab-switch";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LabId } from "@/lib/curriculum";

const LAB_IDS: LabId[] = ["atom", "halflife", "fission", "reactor"];
const ISO_IDS = ["i131", "cs137", "c14", "pu239", "u235", "u238"] as const;

const TIPS: Record<LabId, string> = {
  atom: "Drag protons and neutrons, or jump to a featured nuclide. The glow tracks stability.",
  halflife: "Pick an isotope, then scrub time or hit Play. Dead nuclei emit α / γ sparks.",
  fission: "Fire a slow neutron. Watch the compound nucleus, prompt neutrons, then delayed ones.",
  reactor: "Withdraw rods to raise power. Watch Doppler lag. Scram dumps the rods in.",
};

const PRESETS: { label: string; search: { lab: LabId; rod?: number; z?: number; n?: number; iso?: string } }[] = [
  { label: "U-235", search: { lab: "atom", z: 92, n: 143 } },
  { label: "Fe-56", search: { lab: "atom", z: 26, n: 30 } },
  { label: "Cs-137", search: { lab: "halflife", iso: "cs137" } },
  { label: "I-131", search: { lab: "halflife", iso: "i131" } },
  { label: "Fission", search: { lab: "fission" } },
  { label: "Rods 40%", search: { lab: "reactor", rod: 40 } },
  { label: "Rods 70%", search: { lab: "reactor", rod: 70 } },
];

function parseLab(v: unknown): LabId {
  return LAB_IDS.includes(v as LabId) ? (v as LabId) : "reactor";
}

function parseNum(v: unknown, min: number, max: number, fallback?: number) {
  const n = typeof v === "number" ? v : typeof v === "string" && v !== "" ? Number(v) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function parseIso(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  return (ISO_IDS as readonly string[]).includes(v) ? v : undefined;
}

export const Route = createFileRoute("/labs")({
  validateSearch: (s: Record<string, unknown>): {
    lab: LabId;
    rod?: number;
    z?: number;
    n?: number;
    iso?: string;
  } => ({
    lab: parseLab(s.lab),
    rod: parseNum(s.rod, 0, 100),
    z: parseNum(s.z, 1, 92),
    n: parseNum(s.n, 0, 160),
    iso: parseIso(s.iso),
  }),
  component: LabsPage,
});

function LabsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/labs" });
  const id = search.lab;
  const current = LAB_META.find((l) => l.id === id)!;
  const [copied, setCopied] = useState(false);

  const setId = useCallback(
    (next: LabId) => {
      navigate({
        search: (prev) => ({
          lab: next,
          rod: next === "reactor" ? prev.rod : undefined,
          z: next === "atom" ? prev.z : undefined,
          n: next === "atom" ? prev.n : undefined,
          iso: next === "halflife" ? prev.iso : undefined,
        }),
      });
    },
    [navigate],
  );

  const applyPreset = useCallback(
    (p: (typeof PRESETS)[number]) => {
      navigate({ search: p.search });
    },
    [navigate],
  );

  async function share() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt("Copy link", url);
    }
  }

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(t);
  }, [copied]);

  // Attach keydown handler once and avoid listener churn on every search param/state change
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < LAB_IDS.length) {
        e.preventDefault();
        setId(LAB_IDS[idx]!);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setId]);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">Workbench</p>
          <h1 className="mt-2 font-display text-3xl font-medium tracking-tight sm:text-4xl">Labs</h1>
        </div>
        <Button variant="outline" size="sm" className="mt-1 gap-1.5" onClick={share}>
          {copied ? <Check className="size-3.5" /> : <Link2 className="size-3.5" />}
          {copied ? "Copied" : "Copy link"}
        </Button>
      </div>

      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
        Models, not simulators you could license a plant with. They exist so the numbers in the lessons have somewhere to live.
      </p>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1 sm:mt-8 sm:flex-wrap">
        {LAB_META.map((lab, i) => (
          <button
            key={lab.id}
            type="button"
            onClick={() => setId(lab.id)}
            className={cn(
              "h-10 shrink-0 rounded-full px-4 text-sm font-medium sm:h-11",
              lab.id === id ? "bg-primary text-primary-foreground" : "shadow-border-hover hover:bg-accent",
            )}
            title={`${lab.title} (press ${i + 1})`}
          >
            <span className="mr-1.5 hidden font-mono text-[10px] opacity-50 sm:inline">{i + 1}</span>
            {lab.title}
          </button>
        ))}
      </div>

      <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => applyPreset(p)}
            className="h-7 shrink-0 rounded-full border border-border/70 px-2.5 text-[11px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            {p.label}
          </button>
        ))}
      </div>

      <p className="mt-3 text-sm text-muted-foreground sm:mt-4">{current.dek}</p>
      <p className="mt-2 rounded-lg border border-border/60 bg-secondary/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
        {TIPS[id]}
      </p>

      <div className="mt-6 sm:mt-8">
        <LabSwitch id={id} search={search} />
      </div>
    </main>
  );
}
