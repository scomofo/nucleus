import { useEffect, useRef, useState, type ReactNode } from "react";
import { Volume2, VolumeX } from "lucide-react";
import type { LabId } from "@/lib/curriculum";
import { labAudio } from "@/lib/lab-audio";
import { LAB_META } from "./lab-meta";

type WorkbenchProps = {
  id: LabId;
  title: string;
  diagram: ReactNode;
  legend: ReactNode;
  children: ReactNode;
};

export function Workbench({ id, title, diagram, legend, children }: WorkbenchProps) {
  const index = LAB_META.findIndex((item) => item.id === id);
  const lab = LAB_META[index];
  const [muted, setMuted] = useState(labAudio.isMuted);
  const sound = muted ? "Enable lab sound" : "Mute lab sound";
  return (
    <div className="lab-bench">
      <figure className="lab-stage">
        <div className="lab-stage-top">
          <span>
            Fig. 0{index + 1} / {title}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setMuted(labAudio.toggleMute())}
            aria-label={sound}
            title={sound}
          >
            {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>
        </div>
        <div className="lab-figure">{diagram}</div>
        <figcaption>{legend}</figcaption>
      </figure>
      <div className="lab-panel">
        <div>
          <h2>{lab.title}</h2>
          <p>{lab.dek}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Key({
  tone,
  children,
}: {
  tone: "warm" | "cool" | "ink" | "dim";
  children: ReactNode;
}) {
  return (
    <span className="lab-key" data-tone={tone}>
      {children}
    </span>
  );
}

export function Readings({ items }: { items: Record<string, string | number> }) {
  return (
    <dl className="lab-readings">
      {Object.entries(items).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

type RangeProps = {
  label: string;
  value: number;
  display?: string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  onChange: (value: number) => void;
};
export function Range({
  label,
  value,
  display,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  onChange,
}: RangeProps) {
  return (
    <label className="lab-range">
      <span>
        {label}
        <strong>{display ?? value}</strong>
      </span>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={display}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
      />
    </label>
  );
}

export function Diagram({
  label,
  draw,
}: {
  label: string;
  draw: (ctx: CanvasRenderingContext2D) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.scale(2.5, 2.5);
    ctx.clearRect(0, 0, 560, 340);
    draw(ctx);
    ctx.restore();
  }, [draw]);
  return <canvas width={1400} height={850} ref={canvas} role="img" aria-label={label} />;
}
