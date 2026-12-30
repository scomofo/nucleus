import { useRef, useState, type FormEvent } from "react";
import { Check, CircleCheck, RotateCcw, X } from "lucide-react";
import type { ModuleId, QuizQuestion } from "@/lib/curriculum";
import { PASS_SCORE, useProgress } from "@/lib/progress";

export function QuizPanel({
  moduleId,
  questions,
}: {
  moduleId: ModuleId;
  questions: QuizQuestion[];
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [review, setReview] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const best = useProgress((state) => state.quizBest[moduleId]);
  const saveScore = useProgress((state) => state.setQuiz);
  const answered = Object.keys(answers).length;
  const total = questions.length;
  const correct = questions.filter((question) => answers[question.id] === question.answer).length;
  const score = Math.round((correct * 100) / total);
  const passed = score >= PASS_SCORE;

  function showSummary() {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start" });
  }

  function grade(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (review || answered !== total) return;
    saveScore(moduleId, score);
    setReview(true);
    showSummary();
  }

  function retry() {
    setAnswers({});
    setReview(false);
    showSummary();
  }

  return (
    <form className="lesson-quiz" onSubmit={grade}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 tabIndex={-1} ref={heading} aria-live="polite">
            {review ? `${correct} of ${total} correct · ${score}%` : "Lesson quiz"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {review && passed ? "You passed this quiz." : `Score ${PASS_SCORE}% to pass this quiz.`}
            {best !== undefined && ` Best score so far is ${best}%.`}
          </p>
        </div>
        {review && (
          <button type="button" className="btn" onClick={retry}>
            <RotateCcw aria-hidden size={16} /> Try again
          </button>
        )}
      </div>
      {questions.map(({ id, prompt, choices, answer, why }, i) => {
        const pick = answers[id];
        return (
          <fieldset key={id} disabled={review}>
            <legend>
              <span className="font-mono text-sm text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              {prompt}
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {choices.map((choice, index) => {
                const chosen = index === pick;
                const isCorrect = index === answer;
                return (
                  <label
                    key={choice}
                    data-result={
                      review ? (isCorrect ? "correct" : chosen ? "wrong" : undefined) : undefined
                    }
                  >
                    <input
                      type="radio"
                      name={id}
                      value={index}
                      checked={chosen}
                      onChange={() => setAnswers((previous) => ({ ...previous, [id]: index }))}
                    />
                    {choice}
                    {review && isCorrect && (
                      <span className="ml-auto">
                        <Check aria-hidden size={17} />
                        <span className="sr-only">Correct answer</span>
                      </span>
                    )}
                    {review && chosen && !isCorrect && (
                      <span className="ml-auto">
                        <X aria-hidden size={17} />
                        <span className="sr-only">Your incorrect answer</span>
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
            {review && (
              <p className="mt-4 leading-relaxed">
                <strong>{pick === answer ? "Correct." : "Incorrect."}</strong> {why}
              </p>
            )}
          </fieldset>
        );
      })}
      {!review && (
        <div className="lesson-actions">
          <button type="submit" className="btn primary" disabled={answered !== total}>
            <CircleCheck aria-hidden size={17} /> Check answers
          </button>
          <span role="status" className="text-sm text-muted-foreground">
            {answered} of {total} answered
          </span>
        </div>
      )}
    </form>
  );
}
