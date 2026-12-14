import { useMemo } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { LabSwitch } from "@/components/labs/lab-switch";
import { QuizPanel } from "@/components/quiz-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isModuleId, MODULE_BY_ID, MODULES } from "@/lib/curriculum";
import { moduleComplete, useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/learn/$moduleId")({
  component: LessonPage,
});

function LessonPage() {
  const { moduleId } = Route.useParams();
  if (!isModuleId(moduleId)) throw notFound();
  const mod = MODULE_BY_ID[moduleId];
  const idx = MODULES.findIndex((m) => m.id === mod.id);
  const prev = idx > 0 ? MODULES[idx - 1] : null;
  const next = idx < MODULES.length - 1 ? MODULES[idx + 1] : null;
  const { read, quizBest, markRead } = useProgress();

  // Optimization: Pre-compute a Set of completed module IDs when progress state changes.
  // This avoids running O(M) `read.includes(id)` array scans for every module inside the
  // `MODULES.map` iteration on every render pass.
  const completedSet = useMemo(() => {
    const set = new Set<string>();
    for (const m of MODULES) {
      if (moduleComplete(m.id, read, quizBest)) {
        set.add(m.id);
      }
    }
    return set;
  }, [read, quizBest]);

  const done = completedSet.has(mod.id);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row">
      <aside className="hidden w-56 shrink-0 lg:block">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Lessons
        </p>
        <ol className="mt-4 flex flex-col gap-1">
          {MODULES.map((m) => (
            <li key={m.id}>
              <Link
                to="/learn/$moduleId"
                params={{ moduleId: m.id }}
                className={cn(
                  "flex h-11 items-center rounded-md px-3 text-sm",
                  m.id === mod.id
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <span className="mr-2 font-mono text-xs tabular-nums">{m.number}</span>
                {m.title}
                {completedSet.has(m.id) ? (
                  <span className="ml-auto size-1.5 rounded-full bg-ok" />
                ) : null}
              </Link>
            </li>
          ))}
        </ol>
      </aside>

      <article className="min-w-0 flex-1">
        <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
          Lesson {mod.number}
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
          {mod.title}
        </h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">{mod.dek}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge variant="outline">{mod.minutes} min</Badge>
          {done ? <Badge variant="ok">Complete</Badge> : null}
        </div>

        <Tabs key={mod.id} defaultValue="read" className="mt-8">
          <TabsList>
            <TabsTrigger value="read">Read</TabsTrigger>
            {mod.lab ? <TabsTrigger value="lab">Lab</TabsTrigger> : null}
            <TabsTrigger value="quiz">Quiz</TabsTrigger>
          </TabsList>

          <TabsContent value="read" className="mt-8">
            <div className="flex max-w-2xl flex-col gap-10">
              {mod.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="font-display text-2xl font-medium">{section.heading}</h2>
                  {section.body.map((p) => (
                    <p key={p.slice(0, 40)} className="mt-3 text-base leading-relaxed text-foreground/90">
                      {p}
                    </p>
                  ))}
                  {section.callout ? (
                    <aside className="mt-5 rounded-lg bg-secondary px-4 py-4">
                      <p className="text-sm font-medium">{section.callout.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {section.callout.body}
                      </p>
                    </aside>
                  ) : null}
                </section>
              ))}
            </div>
            <div className="mt-10">
              <Button variant="secondary" onClick={() => markRead(mod.id)}>
                Mark as read
              </Button>
            </div>
          </TabsContent>

          {mod.lab ? (
            <TabsContent value="lab" className="mt-8">
              <LabSwitch id={mod.lab} />
            </TabsContent>
          ) : null}

          <TabsContent value="quiz" className="mt-8 max-w-2xl">
            <QuizPanel moduleId={mod.id} questions={mod.quiz} />
          </TabsContent>
        </Tabs>

        <nav className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
          {prev ? (
            <Button variant="ghost" asChild>
              <Link to="/learn/$moduleId" params={{ moduleId: prev.id }}>
                <ArrowLeft />
                {prev.title}
              </Link>
            </Button>
          ) : (
            <span />
          )}
          {next ? (
            <Button asChild>
              <Link to="/learn/$moduleId" params={{ moduleId: next.id }}>
                {next.title}
                <ArrowRight />
              </Link>
            </Button>
          ) : (
            <Button asChild>
              <Link to="/compare">
                Compare energy sources
                <ArrowRight />
              </Link>
            </Button>
          )}
        </nav>
      </article>
    </main>
  );
}
