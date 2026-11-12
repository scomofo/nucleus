import { Link, useRouterState } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { memo, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MODULES } from "@/lib/curriculum";
import { moduleComplete, useProgress, useProgressHydrated } from "@/lib/progress";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Curriculum" },
  { to: "/labs", label: "Labs" },
  { to: "/compare", label: "Compare" },
  { to: "/glossary", label: "Glossary" },
] as const;

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hydrated = useProgressHydrated();
  // Optimization: Use granular selectors to avoid re-rendering when other store actions or properties change
  const read = useProgress((s) => s.read);
  const quizBest = useProgress((s) => s.quizBest);

  // Optimization: Memoize completed course percentage to avoid re-running the array filter over MODULES
  // on every route transition render when pathname changes.
  const pct = useMemo(() => {
    if (!hydrated) return 0;
    const done = MODULES.filter((m) => moduleComplete(m.id, read, quizBest)).length;
    return Math.round((done / MODULES.length) * 100);
  }, [hydrated, read, quizBest]);

  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:h-16 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-foreground">
          <AtomMark />
          <span className="font-display text-lg font-medium tracking-tight">Nucleus</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {NAV.map((item) => {
            const active =
              item.to === "/"
                ? pathname === "/" || pathname.startsWith("/learn")
                : pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "inline-flex h-10 items-center rounded-md px-3 text-sm font-medium transition-colors duration-150",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto hidden items-center gap-3 sm:flex">
          <div className="w-28">
            <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span className="font-mono tabular-nums">{pct}%</span>
            </div>
            <Progress value={pct} />
          </div>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="ml-auto md:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>Nucleus</SheetTitle>
            </SheetHeader>
            <nav className="mt-8 flex flex-col gap-1">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="flex h-11 items-center rounded-md px-3 text-base text-foreground hover:bg-accent"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-8">
              <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                <span>Course progress</span>
                <span className="font-mono tabular-nums">{pct}%</span>
              </div>
              <Progress value={pct} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

export function AtomMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-6 text-primary", className)} aria-hidden="true">
      <circle cx="12" cy="12" r="2.1" fill="currentColor" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" fill="none" stroke="currentColor" strokeWidth="1.15" />
      <ellipse
        cx="12"
        cy="12"
        rx="9"
        ry="3.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        transform="rotate(60 12 12)"
      />
      <ellipse
        cx="12"
        cy="12"
        rx="9"
        ry="3.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        transform="rotate(-60 12 12)"
      />
    </svg>
  );
}

// Optimization: Memoize static footer component to skip DOM reconciliations across route changes
export const SiteFooter = memo(function SiteFooter() {
  const reset = useProgress((s) => s.reset);
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div>
          <p className="font-display text-lg">Nucleus</p>
          <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
            Figures draw on IPCC lifecycle medians, IAEA reactor descriptions, and Our World in Data
            mortality estimates. Simplified labs, not a licensed operator course.
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="h-11 self-start text-sm text-muted-foreground hover:text-foreground"
        >
          Reset progress
        </button>
      </div>
    </footer>
  );
});
