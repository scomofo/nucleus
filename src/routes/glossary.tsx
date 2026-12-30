import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, Search, SearchX, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { GLOSSARY, MODULE_BY_ID, type ModuleId } from "@/lib/curriculum";
import "./glossary.css";

const relatedLesson: Record<string, ModuleId> = {
  Actinide: "waste",
  "Alpha particle": "radioactivity",
  "Becquerel (Bq)": "radioactivity",
  "Beta particle": "radioactivity",
  "Binding energy": "atom",
  BWR: "families",
  CANDU: "families",
  "Capacity factor": "context",
  Cladding: "reactor",
  Containment: "reactor",
  "Control rod": "chain",
  Critical: "chain",
  "Cross-section": "fission",
  "Decay heat": "reactor",
  "Delayed neutron": "chain",
  "Doppler feedback": "chain",
  "Dose (sievert)": "radioactivity",
  "Dry cask": "waste",
  Enrichment: "waste",
  "Fast reactor": "families",
  "Fission fragment": "fission",
  "Gamma ray": "radioactivity",
  "Half-life": "radioactivity",
  Isotope: "atom",
  "k-effective": "chain",
  Moderator: "chain",
  Nucleus: "atom",
  Pressurizer: "reactor",
  PWR: "families",
  Reactivity: "chain",
  Scram: "chain",
  SMR: "families",
  "Spent fuel": "waste",
  "Thermal neutron": "fission",
  "Void coefficient": "families",
  Yellowcake: "waste",
};

// Match notation such as U3O8 and U₃O₈, or half life and half-life.
function normalize(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{Pd}()]+/gu, "");
}

const entries = GLOSSARY.map(({ term, def }) => ({
  term,
  def,
  letter: term[0].toUpperCase(),
  lesson: MODULE_BY_ID[relatedLesson[term]],
  nameIndex: normalize(term),
  definitionIndex: normalize(def),
}));
const letters = [...new Set(entries.map(({ letter }) => letter))].sort();

type Filters = { q?: string; letter?: string };

export const Route = createFileRoute("/glossary")({
  head: () => ({ meta: [{ title: "Glossary · Nucleus" }] }),
  validateSearch: (search): Filters => ({
    q: typeof search.q === "string" || typeof search.q === "number" ? String(search.q) : undefined,
    letter:
      typeof search.letter === "string" && letters.includes(search.letter)
        ? search.letter
        : undefined,
  }),
  component: GlossaryPage,
});

function GlossaryPage() {
  const { q = "", letter } = Route.useSearch();
  const navigate = Route.useNavigate();
  const input = useRef<HTMLInputElement>(null);
  // Leave the browser in charge of the caret while the router updates the URL.
  // A fresh link to the same page can still change an existing input.
  useEffect(() => {
    if (input.current && input.current !== document.activeElement) input.current.value = q;
  }, [q]);
  const needle = normalize(q);
  const matches = entries.filter((entry) => !letter || entry.letter === letter);
  // A lesson link to "Nucleus" should lead with that term, ahead of all the
  // definitions that happen to mention it.
  const groups = needle
    ? [
        { label: "Terms", items: matches.filter((e) => e.nameIndex.includes(needle)) },
        {
          label: "Definitions",
          items: matches.filter(
            (e) => !e.nameIndex.includes(needle) && e.definitionIndex.includes(needle),
          ),
        },
      ]
    : letters.map((label) => ({ label, items: matches.filter((e) => e.letter === label) }));
  const count = groups.reduce((n, group) => n + group.items.length, 0);

  function filter(q: string, letter?: string) {
    void navigate({ search: { q: q || undefined, letter }, replace: true, resetScroll: false });
  }

  function reset(keepLetter?: string) {
    filter("", keepLetter);
    if (input.current) input.current.value = "";
    input.current?.focus();
  }

  return (
    <main id="content" className="wrap page glossary">
      <div className="glossary-heading">
        <div>
          <p className="eyebrow">Reference</p>
          <h1 className="page-title">Glossary</h1>
        </div>
        <div className="term-search" role="search">
          <Search size={20} aria-hidden />
          <input
            ref={input}
            type="search"
            aria-label="Search glossary"
            placeholder="Search terms and definitions"
            defaultValue={q}
            onChange={(event) => filter(event.currentTarget.value, letter)}
          />
          {q && (
            <button type="button" onClick={() => reset(letter)} aria-label="Clear search">
              <X size={18} aria-hidden />
            </button>
          )}
        </div>
      </div>
      <div className="glossary-controls">
        <div className="letter-index" role="group" aria-label="Filter by first letter">
          {[undefined, ...letters].map((char) => (
            <button
              key={char ?? "all"}
              type="button"
              aria-pressed={char === letter}
              onClick={() => filter(q, char)}
            >
              {char ?? "All"}
            </button>
          ))}
        </div>
        <label className="letter-select">
          <select
            value={letter ?? ""}
            aria-label="Filter by first letter"
            onChange={(event) => filter(q, event.currentTarget.value || undefined)}
          >
            <option value="">All letters</option>
            {letters.map((char) => (
              <option key={char}>{char}</option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden />
        </label>
        <span role="status" className="term-count">
          {count} {count === 1 ? "term" : "terms"}
        </span>
      </div>

      {groups.map(({ label, items }) => {
        if (!items.length) return null;
        return (
          <section
            className={needle ? "search-group" : "letter-group"}
            key={label}
            aria-labelledby={`group-${label}`}
          >
            <h2 id={`group-${label}`}>{label}</h2>
            <dl>
              {items.map(({ term, def, lesson }) => (
                <div key={term} className="term-entry">
                  <dt>{term}</dt>
                  <dd>
                    <p>{def}</p>
                    {lesson && (
                      <Link
                        to="/learn/$moduleId"
                        params={{ moduleId: lesson.id }}
                        title={lesson.title}
                        aria-label={`Lesson ${lesson.number} · ${lesson.title}`}
                      >
                        Lesson {lesson.number}
                        <ArrowUpRight size={16} aria-hidden />
                      </Link>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
      {!count && (
        <div className="term-empty">
          <SearchX size={32} aria-hidden />
          <h2>No matching terms</h2>
          <p>Try a shorter word or search for a related concept.</p>
          <button type="button" className="btn" onClick={() => reset()}>
            Show all terms
          </button>
        </div>
      )}
    </main>
  );
}
