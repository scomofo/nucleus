import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { QuizQuestion } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

export function QuizPanel({ moduleId, questions }: { moduleId: string; questions: QuizQuestion[] }) {
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const setQuiz = useProgress((s) => s.setQuiz);
  const best = useProgress((s) => s.quizBest[moduleId] ?? 0);

  const correct = questions.filter((q) => picks[q.id] === q.answer).length;
  const score = Math.round((correct / questions.length) * 100);
  const allAnswered = questions.every((q) => picks[q.id] !== undefined);

  function submit() {
    setSubmitted(true);
    setQuiz(moduleId, score);
  }

  function retry() {
    setPicks({});
    setSubmitted(false);
  }

  return (
    <div className="flex flex-col gap-8">
      {questions.map((q, i) => {
        const pick = picks[q.id];
        return (
          <fieldset key={q.id} className="min-w-0">
            <legend className="mb-3 text-base font-medium leading-snug text-foreground">
              <span className="mr-2 font-mono text-xs text-muted-foreground">{i + 1}</span>
              {q.prompt}
            </legend>
            <div className="flex flex-col gap-2">
              {q.choices.map((choice, idx) => {
                const selected = pick === idx;
                const isAnswer = idx === q.answer;
                const show = submitted;
                return (
                  <label
                    key={choice}
                    className={cn(
                      "flex min-h-11 cursor-pointer items-start gap-3 rounded-lg bg-card px-4 py-3 text-sm leading-relaxed shadow-border transition-colors duration-150",
                      !show && selected && "ring-1 ring-primary",
                      show && isAnswer && "bg-ok/10 ring-1 ring-ok",
                      show && selected && !isAnswer && "bg-destructive/10 ring-1 ring-destructive",
                    )}
                  >
                    <input
                      type="radio"
                      className="mt-1 size-4 shrink-0 accent-primary"
                      name={q.id}
                      checked={selected}
                      disabled={submitted}
                      onChange={() => setPicks((p) => ({ ...p, [q.id]: idx }))}
                    />
                    <span>{choice}</span>
                  </label>
                );
              })}
            </div>
            {submitted ? (
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{q.why}</p>
            ) : null}
          </fieldset>
        );
      })}

      <div className="flex flex-wrap items-center gap-3">
        {!submitted ? (
          <Button onClick={submit} disabled={!allAnswered}>
            Check answers
          </Button>
        ) : (
          <Button variant="secondary" onClick={retry}>
            Try again
          </Button>
        )}
        {submitted ? (
          <p className="text-sm text-muted-foreground">
            Score <span className="font-mono tabular-nums text-foreground">{score}%</span>
            {best ? (
              <>
                {" "}
                · best <span className="font-mono tabular-nums">{best}%</span>
              </>
            ) : null}
            {score >= 75 ? " · lesson marked complete" : " · 75% to complete"}
          </p>
        ) : best ? (
          <p className="text-sm text-muted-foreground">
            Best so far <span className="font-mono tabular-nums text-foreground">{best}%</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
