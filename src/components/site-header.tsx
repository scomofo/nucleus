import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  FlaskConical,
  BookA,
  Menu,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { Description } from "@radix-ui/react-dialog";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";
import { MODULES } from "@/lib/curriculum";
import { PASS_SCORE, useCourse, useProgress, useProgressSync } from "@/lib/progress";

function Brand() {
  return (
    <Link className="brand" to="/">
      <img alt="" width={36} height={36} src="/favicon.svg" />
      Nucleus
    </Link>
  );
}

const links = [
  { to: "/", label: "Course", icon: BookOpen },
  { to: "/labs", label: "Labs", icon: FlaskConical },
  { to: "/compare", label: "Compare", icon: ChartNoAxesColumn },
  { to: "/glossary", label: "Glossary", icon: BookA },
] as const;

function Navigation({ close }: { close?: () => void }) {
  const path = useRouterState({ select: (state) => state.location.pathname });
  return (
    <nav className="main-links" aria-label="Main">
      {links.map(({ to, label, icon: Icon }) => {
        const active = path === to || (to === "/" && path.startsWith("/learn/"));
        return (
          <Link
            key={to}
            to={to}
            search={to === "/labs" ? { lab: "atom" } : {}}
            data-current={active}
            onClick={close}
          >
            <Icon size={18} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function ProgressPanel() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const { finished, quizBest, started } = useCourse();
  const { reset, temporary } = useProgress();
  const percent = Math.round((finished.length / MODULES.length) * 100);
  function changeOpen(value: boolean) {
    setOpen(value);
    setConfirm(false);
  }
  return (
    <Sheet open={open} onOpenChange={changeOpen}>
      <SheetTrigger asChild>
        <button className="progress-trigger" aria-label={`My progress, ${percent}% complete`}>
          <span
            className="progress-ring"
            style={{
              background: `conic-gradient(var(--color-primary) ${percent}%,var(--color-border) 0)`,
            }}
          />
          <span className="hidden sm:inline">Progress</span>
          <span className="tabular-nums">{percent}%</span>
          <ChevronDown size={15} aria-hidden />
        </button>
      </SheetTrigger>
      <SheetContent className="w-full max-w-md overflow-auto p-6 sm:p-8">
        <SheetTitle className="text-3xl font-semibold tracking-tight">My progress</SheetTitle>
        <Description className="mt-1 text-sm text-muted-foreground">
          {temporary
            ? "Browser storage is unavailable. Progress lasts until the page reloads."
            : "Progress is saved in this browser."}{" "}
          Mark a lesson as read or score at least {PASS_SCORE}% on its quiz to complete it.
        </Description>
        <div className="mt-7 mb-3 flex items-center justify-between font-semibold">
          <span>
            {finished.length} of {MODULES.length} lessons complete
          </span>
          <span>{percent}%</span>
        </div>
        <div className="mb-7 flex gap-1" aria-hidden>
          {MODULES.map((lesson) => (
            <span
              key={lesson.id}
              className={`h-1.5 flex-1 rounded-full ${finished.includes(lesson) ? "bg-primary" : "bg-secondary"}`}
            />
          ))}
        </div>
        <ol className="divide-y divide-border">
          {MODULES.map((lesson) => (
            <li key={lesson.id}>
              <Link
                className="progress-lesson"
                to="/learn/$moduleId"
                params={{ moduleId: lesson.id }}
                onClick={() => changeOpen(false)}
              >
                {finished.includes(lesson) ? (
                  <>
                    <CircleCheck size={19} className="text-ok" aria-hidden />
                    <span className="sr-only">Complete</span>
                  </>
                ) : (
                  <span className="w-5 font-mono text-sm text-muted-foreground">
                    {lesson.number}
                  </span>
                )}
                <span className="flex-1">{lesson.title}</span>
                {lesson.id in quizBest && (
                  <span className="text-sm text-muted-foreground">
                    <span className="sr-only">Best quiz score</span> {quizBest[lesson.id]}%
                  </span>
                )}
                <ChevronRight size={16} aria-hidden />
              </Link>
            </li>
          ))}
        </ol>
        {started && (
          <div className="mt-6 border-t border-border pt-5">
            {confirm ? (
              <>
                <p className="mb-3 text-sm" role="alert">
                  Clear all completed lessons and quiz scores from this browser?
                </p>
                <div className="flex gap-2">
                  <button className="btn" onClick={() => setConfirm(false)}>
                    Cancel
                  </button>
                  <button
                    className="btn primary"
                    onClick={() => {
                      reset();
                      setConfirm(false);
                    }}
                  >
                    Clear progress
                  </button>
                </div>
              </>
            ) : (
              <button
                className="flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-destructive"
                onClick={() => setConfirm(true)}
              >
                <RotateCcw size={16} aria-hidden />
                Reset progress
              </button>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function SiteHeader() {
  useProgressSync();
  const [open, setOpen] = useState(false);
  return (
    <header className="masthead">
      <div className="wrap masthead-inner">
        <Brand />
        <Navigation />
        <ProgressPanel />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button className="nav-trigger" aria-label="Open menu">
              <Menu size={23} />
            </button>
          </SheetTrigger>
          <SheetContent aria-describedby={undefined}>
            <SheetTitle className="mb-6 font-semibold">Nucleus</SheetTitle>
            <Navigation close={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap">
        <Brand />
        <p>Interactive lessons in nuclear science</p>
        <Link to="/compare" hash="metric-notes">
          Data sources
        </Link>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
