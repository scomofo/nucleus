import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type Phase = "idle" | "approach" | "excited" | "split";

export function FissionLab() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [neutrons, setNeutrons] = useState(3);
  const tRef = useRef(0);

  useEffect(() => {
    if (phase === "idle" || phase === "split") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      tRef.current += dt;
      const t = tRef.current;
      if (phase === "approach" && t > 0.9) {
        tRef.current = 0;
        setPhase("excited");
      } else if (phase === "excited" && t > 0.55) {
        tRef.current = 0;
        setPhase("split");
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  function fire() {
    tRef.current = 0;
    setNeutrons(2 + Math.floor(Math.random() * 2));
    setPhase("approach");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="overflow-hidden rounded-xl bg-card shadow-border">
        <svg viewBox="0 0 640 280" className="h-auto w-full text-primary">
          <text
            x="24"
            y="36"
            fill="var(--color-muted-foreground)"
            fontSize="12"
            fontFamily="var(--font-mono)"
          >
            {phase === "split" ? "Kr-92 + Ba-141 + n + ~200 MeV" : "U-235"}
          </text>
          <Nucleus phase={phase} />
          {phase === "idle" || phase === "approach" ? <Incoming phase={phase} /> : null}
          {phase === "split" ? <Fragments n={neutrons} /> : null}
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={fire} disabled={phase === "approach" || phase === "excited"}>
          Fire a slow neutron
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            tRef.current = 0;
            setPhase("idle");
          }}
        >
          Reset
        </Button>
        <p className="text-sm text-muted-foreground">
          {phase === "idle" && "U-235 waits. A thermal neutron can be captured."}
          {phase === "approach" && "Neutron approaching the nucleus."}
          {phase === "excited" && "U-236 compound nucleus — oscillating, about to split."}
          {phase === "split" &&
            `Fragments fly apart. ${neutrons} free neutrons and about 200 MeV of heat.`}
        </p>
      </div>
    </div>
  );
}

function Incoming({ phase }: { phase: "idle" | "approach" }) {
  return (
    <circle cx="36" cy="140" r="6" fill="currentColor">
      {phase === "approach" ? (
        <animate attributeName="cx" from="36" to="290" dur="0.9s" fill="freeze" />
      ) : (
        <animate attributeName="cx" values="36;48;36" dur="1.6s" repeatCount="indefinite" />
      )}
    </circle>
  );
}

function Nucleus({ phase }: { phase: Phase }) {
  if (phase === "split") return null;
  const wobble = phase === "excited";
  return (
    <g transform="translate(320 140)">
      <ellipse
        rx={wobble ? 46 : 38}
        ry={wobble ? 28 : 36}
        fill="var(--color-foreground)"
        opacity="0.92"
      >
        {wobble ? (
          <animate attributeName="rx" values="38;52;30;48;38" dur="0.55s" repeatCount="indefinite" />
        ) : null}
      </ellipse>
      <circle cx="-8" cy="-4" r="7" fill="var(--color-primary)" />
      <circle cx="10" cy="6" r="6.5" fill="var(--color-muted-foreground)" />
      <circle cx="4" cy="-10" r="6" fill="var(--color-primary)" />
    </g>
  );
}

function Fragments({ n }: { n: number }) {
  return (
    <g>
      <ellipse cx="320" cy="140" rx="24" ry="18" fill="var(--color-foreground)">
        <animate attributeName="cx" from="320" to="150" dur="0.8s" fill="freeze" />
        <animate attributeName="cy" from="140" to="88" dur="0.8s" fill="freeze" />
      </ellipse>
      <text x="118" y="72" fill="var(--color-muted-foreground)" fontSize="11">
        lighter fragment
      </text>
      <ellipse cx="320" cy="140" rx="28" ry="20" fill="var(--color-foreground)">
        <animate attributeName="cx" from="320" to="500" dur="0.8s" fill="freeze" />
        <animate attributeName="cy" from="140" to="196" dur="0.8s" fill="freeze" />
      </ellipse>
      <text x="470" y="230" fill="var(--color-muted-foreground)" fontSize="11">
        heavier fragment
      </text>
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} r="5" fill="currentColor" cx="320" cy="140">
          <animate
            attributeName="cx"
            from="320"
            to={String(240 + i * 80)}
            dur="0.7s"
            fill="freeze"
          />
          <animate
            attributeName="cy"
            from="140"
            to={String(36 + i * 64)}
            dur="0.7s"
            fill="freeze"
          />
        </circle>
      ))}
    </g>
  );
}
