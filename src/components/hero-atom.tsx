import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Each orbit has two arcs so the rear half can pass behind the nucleus.
const orbits = [
  { radius: 240, depth: 84, tilt: -7, phase: 0.43, period: 33 },
  { radius: 221, depth: 82, tilt: -48, phase: 0.95, period: 26 },
  { radius: 209, depth: 85, tilt: 53, phase: 0.56, period: 29 },
];

function path(radius: number, depth: number, front: boolean) {
  const direction = front ? 1 : -1;
  return `M${radius * direction},0a${radius},${depth} 0 0,1 ${-radius * 2 * direction},0`;
}

export function HeroAtom() {
  const svg = useRef<SVGSVGElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function applyPreference() {
      setPlaying(!motion.matches);
    }
    applyPreference();
    motion.addEventListener("change", applyPreference);
    return () => motion.removeEventListener("change", applyPreference);
  }, []);

  useEffect(() => {
    const model = svg.current;
    if (!model) return;
    function update() {
      if (playing && !document.hidden) model?.unpauseAnimations();
      else model?.pauseAnimations();
    }
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, [playing]);

  return (
    <figure className="atom-figure">
      <div className="diagram-paper" aria-hidden />
      <svg
        ref={svg}
        viewBox="-300 -217 600 434"
        fill="none"
        role="img"
        aria-label="Schematic atom with black electrons circling a nucleus of red protons and silver neutrons"
      >
        <g className="guides" stroke="currentColor">
          <circle r="193" strokeDasharray="2 5" />
          {[-1, 1].map((x) =>
            [-1, 1].map((y) => (
              <path
                key={x + "," + y}
                transform={`translate(${x * 252} ${y * 178})`}
                d="M-5 0H5M0 -5V5"
              />
            )),
          )}
        </g>
        {orbits.map(({ tilt, radius, depth }) => (
          <path
            key={tilt}
            transform={`rotate(${tilt})`}
            d={path(radius, depth, false)}
            stroke="currentColor"
            strokeWidth="1.25"
            opacity=".61"
          />
        ))}
        <image href="/models/core.webp" x="-116" y="-116" width="232" height="232" />
        {orbits.map(({ tilt, radius, depth, phase, period }) => {
          const front = path(radius, depth, true);
          const orbit = front + path(radius, depth, false);
          return (
            <g key={tilt} transform={`rotate(${tilt})`}>
              <path d={front} stroke="currentColor" strokeWidth="1.35" />
              {[phase, (phase + 0.5) % 1].map((offset) => (
                <g key={offset}>
                  <animateMotion
                    path={orbit}
                    dur={`${period}s`}
                    begin={`-${period * offset}s`}
                    repeatCount="indefinite"
                  />
                  <image
                    href="/models/electron.webp"
                    x="-12"
                    y="-12"
                    width="24"
                    height="24"
                    transform={`rotate(${-tilt})`}
                  />
                </g>
              ))}
            </g>
          );
        })}
      </svg>
      <button
        className="atom-motion"
        type="button"
        onClick={() => setPlaying(!playing)}
        aria-label={playing ? "Pause electron motion" : "Play electron motion"}
        title={playing ? "Pause" : "Play"}
      >
        {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
      </button>
    </figure>
  );
}
