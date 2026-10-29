import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { HeroAtom } from "@/components/hero-atom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MODULES } from "@/lib/curriculum";
import { moduleComplete, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  // Optimization: Use granular selectors to only subscribe to necessary state slices from Zustand.
  const read = useProgress((s) => s.read);
  const quizBest = useProgress((s) => s.quizBest);

  // Optimization: Pre-compute a Set of completed module IDs when progress state changes.
  // This avoids running O(M) `read.includes(id)` array scans inside `MODULES.find`
  // and for every module inside the `MODULES.map` iteration on every render pass.
  const completedSet = useMemo(() => {
    const set = new Set<string>();
    for (const m of MODULES) {
      if (moduleComplete(m.id, read, quizBest)) {
        set.add(m.id);
      }
    }
    return set;
  }, [read, quizBest]);

  const next = useMemo(
    () => MODULES.find((m) => !completedSet.has(m.id)) ?? MODULES[0]!,
    [completedSet],
  );

  return (
    <main className="flex-1">
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
        <div className="stagger-in">
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            A free curriculum
          </p>
          <h1 className="mt-4 font-display text-display font-medium tracking-tight">
            The atom that powers cities.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Eight lessons on nuclear energy — from isotopes to waste isolation — with labs for
            fission, half-life, and a reactor you can actually steer.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/learn/$moduleId" params={{ moduleId: next.id }}>
                {read.length ? "Continue" : "Begin with the atom"}
                <ArrowRight />
              </Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link to="/labs" search={{ lab: "reactor" }}>Open the labs</Link>
            </Button>
          </div>
        </div>
        <HeroAtom />
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-3xl font-medium tracking-tight">The course</h2>
              <p className="mt-2 max-w-xl text-muted-foreground">
                Read in order if you are new. Jump if you are not. Quizzes at 75% mark a lesson
                complete.
              </p>
            </div>
            <Badge variant="outline">~2 hours, all in</Badge>
          </div>

          <ol className="flex flex-col">
            {MODULES.map((mod, i) => {
              const done = completedSet.has(mod.id);
              const score = quizBest[mod.id];
              return (
                <li key={mod.id} className="border-t border-border">
                  <Link
                    to="/learn/$moduleId"
                    params={{ moduleId: mod.id }}
                    className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-5 sm:grid-cols-[4rem_1fr_auto] sm:gap-6"
                  >
                    <span className="font-mono text-sm tabular-nums text-muted-foreground">
                      {mod.number}
                    </span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-xl font-medium group-hover:text-primary">
                          {mod.title}
                        </span>
                        {done ? (
                          <Badge variant="ok" className="gap-1">
                            <Check className="size-3" />
                            Done
                          </Badge>
                        ) : null}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                        {mod.dek}
                      </span>
                    </span>
                    <span className="hidden text-right text-xs text-muted-foreground sm:block">
                      {mod.minutes} min
                      {typeof score === "number" ? (
                        <span className="mt-1 block font-mono tabular-nums">{score}%</span>
                      ) : null}
                    </span>
                  </Link>
                  {i === MODULES.length - 1 ? <div className="border-b border-border" /> : null}
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </main>
  );
}
