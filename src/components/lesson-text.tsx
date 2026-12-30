import * as Popover from "@radix-ui/react-popover";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Info, TriangleAlert, X } from "lucide-react";
import type { ReactNode } from "react";
import { GLOSSARY, type GlossaryEntry, type LessonSection } from "@/lib/curriculum";

const terms = new Map(GLOSSARY.map((entry) => [entry.term.split(" (")[0].toLowerCase(), entry]));
const names = Array.from(terms.keys(), (name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const termPattern = new RegExp(`\\b(${names.join("|")})s?\\b`, "gi");

function Definition({ entry, label }: { entry: GlossaryEntry; label: string }) {
  return (
    <Popover.Root>
      <Popover.Trigger className="lesson-term">{label}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="lesson-definition"
          aria-label={entry.term}
          side="top"
          sideOffset={6}
          collisionPadding={16}
        >
          <div className="flex items-center justify-between gap-2">
            <strong className="text-base">{entry.term}</strong>
            <Popover.Close aria-label="Close definition" className="icon-btn">
              <X aria-hidden size={16} />
            </Popover.Close>
          </div>
          <p>{entry.def}</p>
          <Link
            to="/glossary"
            search={{ q: entry.term }}
            className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold"
          >
            Open glossary <ArrowRight aria-hidden size={15} />
          </Link>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

// Link only the first mention of each term in the lesson, including simple plurals.
function withDefinitions(paragraph: string, seen: Set<string>) {
  const parts: ReactNode[] = [];
  let start = 0;
  for (const match of paragraph.matchAll(termPattern)) {
    const term = match[1].toLowerCase();
    if (seen.has(term)) continue;
    seen.add(term);
    parts.push(
      paragraph.slice(start, match.index),
      <Definition key={term} entry={terms.get(term)!} label={match[0]} />,
    );
    start = match.index + match[0].length;
  }
  parts.push(paragraph.slice(start));
  return parts;
}

export function LessonText({ sections, large }: { sections: LessonSection[]; large: boolean }) {
  const seen = new Set<string>();
  return (
    <div className="lesson-text" data-large={large}>
      {sections.map(({ heading, body, callout }) => (
        <section key={heading}>
          <h2>{heading}</h2>
          {body.map((paragraph) => (
            <p key={paragraph}>{withDefinitions(paragraph, seen)}</p>
          ))}
          {callout && (
            <aside>
              <h3>
                {callout.tone === "warn" ? (
                  <TriangleAlert aria-hidden size={18} />
                ) : (
                  <Info aria-hidden size={18} />
                )}
                {callout.title}
              </h3>
              <p>{callout.body}</p>
            </aside>
          )}
        </section>
      ))}
    </div>
  );
}
