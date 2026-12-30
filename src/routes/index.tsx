import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  FlaskConical,
  LayoutGrid,
  List,
} from "lucide-react";
import { HeroAtom } from "@/components/hero-atom";
import { LessonArt } from "@/components/lesson-art";
import { MODULES } from "@/lib/curriculum";
import { useCourse } from "@/lib/progress";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Nucleus · Nuclear energy, explained" }] }),
  component: Home,
});

const minutes = MODULES.reduce((total, lesson) => total + lesson.minutes, 0);
const labCount = new Set(MODULES.map((m) => m.lab).filter(Boolean)).size;

function Home() {
  const { finished, next, quizBest, started } = useCourse();
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  return (
    <main id="content" className="course-home">
      <section className="wrap course-intro">
        <div className="intro-copy">
          <p className="eyebrow">
            <span className="slashes" aria-hidden />
            Interactive course
          </p>
          <h1>
            Nuclear energy,
            <br />
            explained<span>.</span>
          </h1>
          <p className="intro-summary">
            Explore the science behind nuclear power, from the structure of an atom to the workings
            of a reactor.
          </p>
          <div className="intro-actions">
            <Link
              className="btn primary"
              to="/learn/$moduleId"
              params={{ moduleId: (next ?? MODULES[0]).id }}
            >
              {!next ? "Review course" : started ? "Continue course" : "Start course"}
              <ArrowRight aria-hidden />
            </Link>
            <Link className="btn" to="/labs" search={{ lab: "atom" }}>
              <FlaskConical aria-hidden />
              Explore labs
            </Link>
          </div>
        </div>
        <HeroAtom />
      </section>
      <section className="wrap outline-section" aria-label="Course outline">
        <div className="outline-heading">
          <div>
            <h2>Course outline</h2>
            <p>
              {MODULES.length} lessons <span>·</span> {labCount} labs <span>·</span>{" "}
              {Math.floor(minutes / 60)}h {minutes % 60}m
            </p>
          </div>
          <div className="layout-switch" role="group" aria-label="Lesson layout">
            <button
              type="button"
              aria-label="Grid view"
              title="Grid view"
              aria-pressed={layout === "grid"}
              onClick={() => setLayout("grid")}
            >
              <LayoutGrid />
            </button>
            <button
              type="button"
              aria-label="List view"
              title="List view"
              aria-pressed={layout === "list"}
              onClick={() => setLayout("list")}
            >
              <List />
            </button>
          </div>
        </div>
        <ol className="lesson-cards" data-layout={layout}>
          {MODULES.map((lesson) => {
            const done = finished.includes(lesson);
            const score = quizBest[lesson.id];
            return (
              <li key={lesson.id}>
                <Link
                  className="lesson-card"
                  to="/learn/$moduleId"
                  params={{ moduleId: lesson.id }}
                >
                  <span className="lesson-number">
                    <span className="sr-only">Lesson </span>
                    {lesson.number}
                  </span>
                  <div className="lesson-model">
                    <LessonArt id={lesson.id} />
                  </div>
                  <div className="lesson-description">
                    <h3>{lesson.title}</h3>
                    {layout === "list" && <p>{lesson.dek}</p>}
                    <div className="lesson-stats">
                      <span>
                        <Clock3 />
                        {lesson.minutes} min
                      </span>
                      {lesson.lab && (
                        <span>
                          <FlaskConical />
                          Lab
                        </span>
                      )}
                      {score !== undefined && <span>Quiz {score}%</span>}
                    </div>
                  </div>
                  <span className={done ? "card-check" : "card-open"}>
                    {done ? (
                      <>
                        <Check aria-hidden />
                        <span className="sr-only">Complete</span>
                      </>
                    ) : (
                      <ArrowUpRight aria-hidden />
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
