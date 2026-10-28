import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { GLOSSARY } from "@/lib/curriculum";

export const Route = createFileRoute("/glossary")({ component: GlossaryPage });

// Optimization: Pre-compute normalized lowercased search targets for static glossary items
// once at module load time to eliminate string allocations and lowercasing overhead on every keypress.
const GLOSSARY_WITH_SEARCH = GLOSSARY.map((e) => ({
  ...e,
  searchText: `${e.term} ${e.def}`.toLowerCase(),
}));

function GlossaryPage() {
  const [q, setQ] = useState("");
  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return GLOSSARY_WITH_SEARCH;
    return GLOSSARY_WITH_SEARCH.filter((e) => e.searchText.includes(needle));
  }, [q]);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
      <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
        Reference
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Glossary</h1>
      <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
        The words the lessons lean on, in one place.
      </p>
      <div className="mt-8">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search terms"
          aria-label="Search glossary"
        />
      </div>
      <dl className="mt-8 divide-y divide-border">
        {items.map((e) => (
          <div key={e.term} className="py-5">
            <dt className="font-medium">{e.term}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{e.def}</dd>
          </div>
        ))}
      </dl>
      {items.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">No matches.</p>
      ) : null}
    </main>
  );
}
