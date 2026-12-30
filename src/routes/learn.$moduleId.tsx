import { lazy, Suspense, useRef, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  CircleCheck,
  Clock3,
  FlaskConical,
  ListChecks,
  ListOrdered,
  Type,
} from "lucide-react";
import type { LabSearch } from "@/components/labs/lab-switch";
import { LessonArt } from "@/components/lesson-art";
import { LessonText } from "@/components/lesson-text";
import { QuizPanel } from "@/components/quiz-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MODULES, type CourseModule } from "@/lib/curriculum";
import { moduleComplete, useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";
import "@/components/lesson.css";

const LabSwitch = lazy(() =>
  import("@/components/labs/lab-switch").then(({ LabSwitch }) => ({ default: LabSwitch })),
);

export const Route = createFileRoute("/learn/$moduleId")({
  loader: ({ params }) => {
    const index = MODULES.findIndex((mod) => mod.id === params.moduleId);
    if (index < 0) throw notFound();
    return index;
  },
  head: ({ loaderData }) => {
    const lesson = loaderData === undefined ? null : MODULES[loaderData];
    return lesson
      ? {
          meta: [
            { title: `${lesson.title} · Nucleus` },
            { name: "description", content: lesson.dek },
          ],
        }
      : {};
  },
  component: LessonPage,
});

function LessonPage() {
  const index = Route.useLoaderData();
  const lesson = MODULES[index];
  return (
    <main id="content" className="wrap page lesson-layout">
      <CourseOutline key={lesson.id} current={lesson} />
      <article className="min-w-0">
        <Reader key={lesson.id} lesson={lesson} />
        <LessonNavigation index={index} />
      </article>
    </main>
  );
}

function CourseOutline({ current }: { current: CourseModule }) {
  const [expanded, setExpanded] = useState(false);
  const { read, quizBest } = useProgress();
  return (
    <nav aria-label="Course outline" className="course-outline">
      <Link to="/" className="hidden min-h-11 items-center gap-2 font-semibold lg:inline-flex">
        <ArrowLeft size={17} aria-hidden /> Course outline
      </Link>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="lesson-links"
        className="flex min-h-11 w-full items-center gap-2 text-sm font-semibold lg:hidden"
        onClick={() => setExpanded(!expanded)}
      >
        <ListOrdered size={18} aria-hidden /> Course outline
        <ChevronDown size={16} className={cn("ml-auto", expanded && "rotate-180")} aria-hidden />
      </button>
      <ol id="lesson-links" className={cn("space-y-1 py-3", !expanded && "hidden lg:block")}>
        {MODULES.map((lesson) => (
          <li key={lesson.id}>
            <Link
              to="/learn/$moduleId"
              params={{ moduleId: lesson.id }}
              onClick={() => setExpanded(false)}
              className="outline-item"
              aria-current={lesson.id === current.id ? "page" : undefined}
            >
              <span className="font-mono text-xs">{lesson.number}</span>
              {lesson.title}
              {moduleComplete(lesson.id, read, quizBest) && (
                <span className="ml-auto text-ok">
                  <Check aria-hidden size={16} />
                  <span className="sr-only">Completed</span>
                </span>
              )}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Reader({ lesson }: { lesson: CourseModule }) {
  const { read, quizBest, markRead } = useProgress();
  const complete = moduleComplete(lesson.id, read, quizBest);
  const [tab, setTab] = useState("read");
  const [largeText, setLargeText] = useState(false);
  const [settings, setSettings] = useState<LabSearch | undefined>(
    lesson.lab ? { lab: lesson.lab } : undefined,
  );
  const quizTab = useRef<HTMLButtonElement>(null);

  function openQuiz() {
    setTab("quiz");
    quizTab.current?.focus({ preventScroll: true });
    quizTab.current?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <header className="lesson-heading">
        <div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="eyebrow">Lesson {lesson.number}</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 aria-hidden size={15} /> {lesson.minutes} min
            </span>
            {complete && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-ok">
                <CircleCheck aria-hidden size={16} /> Complete
              </span>
            )}
          </div>
          <h1 className="page-title">{lesson.title}</h1>
          <p className="lede">{lesson.dek}</p>
        </div>
        <div className="hidden aspect-[8/5] sm:block" aria-hidden>
          <LessonArt id={lesson.id} />
        </div>
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <div className="lesson-tools">
          <TabsList className="lesson-tabs" aria-label="Lesson activities">
            <TabsTrigger value="read">
              <BookOpen aria-hidden size={17} />
              Read
            </TabsTrigger>
            {lesson.lab && (
              <TabsTrigger value="lab">
                <FlaskConical aria-hidden size={17} />
                Lab
              </TabsTrigger>
            )}
            <TabsTrigger value="quiz" ref={quizTab}>
              <ListChecks aria-hidden size={18} />
              Quiz
            </TabsTrigger>
          </TabsList>
          {tab === "read" && (
            <button
              type="button"
              className="icon-btn"
              aria-label="Large text"
              title="Large text"
              aria-pressed={largeText}
              onClick={() => setLargeText(!largeText)}
            >
              <Type aria-hidden size={17} />
            </button>
          )}
          {tab === "lab" && settings && (
            <Link
              to="/labs"
              search={settings}
              aria-label="Open in Labs"
              title="Open in Labs"
              className="inline-flex size-11 items-center justify-center gap-1 text-sm font-medium sm:w-auto"
            >
              <span className="hidden sm:inline">Open in Labs</span>
              <ArrowUpRight aria-hidden size={17} />
            </Link>
          )}
        </div>

        <TabsContent value="read">
          <LessonText sections={lesson.sections} large={largeText} />
          <div className="lesson-actions">
            <button className="btn" disabled={complete} onClick={() => markRead(lesson.id)}>
              <Check aria-hidden size={17} /> {complete ? "Lesson complete" : "Mark as read"}
            </button>
            <button className="btn primary" onClick={openQuiz}>
              Take quiz <ArrowRight aria-hidden size={17} />
            </button>
          </div>
        </TabsContent>

        {settings && (
          <TabsContent value="lab">
            <Suspense fallback={<p role="status">Loading lab…</p>}>
              <LabSwitch id={settings.lab} search={settings} onChange={setSettings} />
            </Suspense>
            <div className="lesson-actions">
              <button className="btn primary" onClick={openQuiz}>
                Go to quiz <ArrowRight aria-hidden size={17} />
              </button>
            </div>
          </TabsContent>
        )}

        {/* Keep answers when checking the reading or lab. A new lesson remounts Reader. */}
        <TabsContent value="quiz" forceMount hidden={tab !== "quiz"}>
          <QuizPanel moduleId={lesson.id} questions={lesson.quiz} />
        </TabsContent>
      </Tabs>
    </>
  );
}

function LessonNavigation({ index }: { index: number }) {
  const previous = MODULES[index - 1];
  const next = MODULES[index + 1];
  return (
    <nav aria-label="Lesson navigation" className="lesson-navigation">
      {previous ? (
        <Link to="/learn/$moduleId" params={{ moduleId: previous.id }}>
          <ArrowLeft aria-hidden size={18} />
          <span>
            <small>Previous lesson</small>
            {previous.title}
          </span>
        </Link>
      ) : (
        <Link to="/">
          <ArrowLeft aria-hidden size={18} /> Course home
        </Link>
      )}
      {next ? (
        <Link to="/learn/$moduleId" params={{ moduleId: next.id }}>
          <span>
            <small>Next lesson</small>
            {next.title}
          </span>
          <ArrowRight aria-hidden size={18} />
        </Link>
      ) : (
        <Link to="/compare">
          Compare energy sources <ArrowRight aria-hidden size={18} />
        </Link>
      )}
    </nav>
  );
}
