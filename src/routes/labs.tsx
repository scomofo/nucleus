import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { LAB_META } from "@/components/labs/lab-meta";
import { LabSwitch } from "@/components/labs/lab-switch";
import { cn } from "@/lib/utils";
import type { LabId } from "@/lib/curriculum";

export const Route = createFileRoute("/labs")({ component: LabsPage });

function LabsPage() {
  const [id, setId] = useState<LabId>("reactor");
  const current = LAB_META.find((l) => l.id === id)!;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
        Workbench
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Labs</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Models, not simulators you could license a plant with. They exist so the numbers in the
        lessons have somewhere to live.
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        {LAB_META.map((lab) => (
          <button
            key={lab.id}
            type="button"
            onClick={() => setId(lab.id)}
            className={cn(
              "h-11 rounded-full px-4 text-sm font-medium",
              lab.id === id
                ? "bg-primary text-primary-foreground"
                : "shadow-border-hover hover:bg-accent",
            )}
          >
            {lab.title}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-muted-foreground">{current.dek}</p>

      <div className="mt-8">
        <LabSwitch id={id} />
      </div>
    </main>
  );
}
