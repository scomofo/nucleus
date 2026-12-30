import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Atom,
  Check,
  CircleDotDashed,
  Hourglass,
  Link2,
  Zap,
  BookOpen,
  ArrowUpRight,
} from "lucide-react";
import { LAB_META } from "@/components/labs/lab-meta";
import { LabSwitch } from "@/components/labs/lab-switch";
import { parseLabSearch } from "@/lib/lab-models";
import { MODULES } from "@/lib/curriculum";

export const Route = createFileRoute("/labs")({
  validateSearch: parseLabSearch,
  head: () => ({ meta: [{ title: "Interactive labs · Nucleus" }] }),
  component: LabsPage,
});

const icons = { atom: Atom, halflife: Hourglass, fission: CircleDotDashed, reactor: Zap };

function LabsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/labs" });
  const lesson = MODULES.find((m) => m.lab === search.lab)!;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented || e.repeat)
        return;
      if (
        e.target instanceof HTMLElement &&
        e.target.closest("input, textarea, select, [contenteditable], [role=dialog]")
      )
        return;
      const item = LAB_META[Number(e.key) - 1];
      if (!item || item.id === search.lab) return;
      e.preventDefault();
      void navigate({ search: { lab: item.id }, resetScroll: false });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, search.lab]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    setCopied(false);
  }, [search]);

  async function share() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt("Copy this lab setup", url);
    }
  }

  return (
    <main id="content" className="wrap page">
      <div className="lab-heading">
        <h1 className="page-title">Interactive labs</h1>
        <button type="button" className="btn" onClick={share} aria-live="polite">
          {copied ? (
            <>
              <Check />
              Copied
            </>
          ) : (
            <>
              <Link2 />
              Copy link
            </>
          )}
        </button>
      </div>

      <nav aria-label="Labs" className="lab-tabs">
        {LAB_META.map(({ id, title }, i) => {
          const Icon = icons[id];
          const current = search.lab === id;
          return (
            <Link
              key={id}
              to="/labs"
              search={current ? search : { lab: id }}
              resetScroll={false}
              aria-current={current ? "page" : undefined}
              data-selected={current}
              aria-keyshortcuts={String(i + 1)}
            >
              <Icon size={19} />
              {title}
              <kbd>{i + 1}</kbd>
            </Link>
          );
        })}
      </nav>

      <LabSwitch
        id={search.lab}
        search={search}
        onChange={(next) => void navigate({ search: next, replace: true, resetScroll: false })}
      />
      <div className="lab-foot">
        <p>These are simplified teaching models. Diagrams are schematic and time scales vary.</p>
        <Link to="/learn/$moduleId" params={{ moduleId: lesson.id }}>
          <BookOpen size={17} />
          Lesson {lesson.number} · {lesson.title}
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </main>
  );
}
