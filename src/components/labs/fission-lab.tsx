import { useState } from "react";
import { FastForward, Pause, Play, Repeat2, RotateCcw } from "lucide-react";
import { labAudio } from "@/lib/lab-audio";
import { FISSION_STAGES, fissionStage } from "@/lib/lab-models";
import { caption, dot, INK, nucleus, RED, ring } from "@/lib/lab-particles";
import { useClock } from "./use-clock";
import { Diagram, Key, Readings, Workbench } from "./workbench";

const END = 5.4;
const [, approach, capture, split, late] = FISSION_STAGES;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

// An illustrative fission channel, not a distribution of product yields.
// Br-87 is a delayed-neutron precursor. Its rare neutron-emitting branch
// leaves Kr-86 following beta decay. Both options conserve nucleon count.
function drawEvent(ctx: CanvasRenderingContext2D, t: number, delayed: boolean) {
  ctx.translate(280, 170);
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 5]);
  ring(ctx, 0, 0, 144, "#c1c5bc");
  ctx.setLineDash([]);
  if (t < capture.time) {
    const x = -226 + 153 * clamp((t - approach.time) / (capture.time - approach.time));
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(-226, 0);
    ctx.lineTo(-77, 0);
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.setLineDash([]);
    dot(ctx, x, 0, 8, INK);
    caption(ctx, "n", x, -22, INK);
    nucleus(ctx, 0, 0, 81, 92, 143);
    caption(ctx, "U-235", 0, 112, INK);
  } else if (t < split.time) {
    const phase = (t - capture.time) / (split.time - capture.time);
    const stretch = 1 + 0.4 * phase + 0.12 * Math.sin(phase * 14);
    ctx.save();
    ctx.scale(stretch, 1 / stretch);
    nucleus(ctx, 0, 0, 81, 92, 144);
    ctx.restore();
    caption(ctx, "U-236*", 0, 112, INK);
  } else {
    const p = 1 - (1 - clamp(t - split.time)) ** 3;
    const emitted = delayed && t >= late.time;
    const pos = 42 + 125 * p;
    if (p < 1) {
      ctx.globalAlpha = 1 - p;
      ctx.lineWidth = 6;
      ring(ctx, 0, 0, 60 + 88 * p, RED);
      ctx.globalAlpha = 1;
    }
    nucleus(ctx, -pos, 0, 50, emitted ? 36 : 35, emitted ? 50 : 52);
    nucleus(ctx, pos, 0, 63, 57, 89);
    if (p > 0.5) {
      caption(ctx, emitted ? "Kr-86" : "Br-87", -pos, 91, INK);
      caption(ctx, "La-146", pos, 91, INK);
    }
    for (const [x, y] of [
      [-60, 137],
      [69, -133],
      [-16, -126],
    ]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(x * p, y * p);
      ctx.strokeStyle = "#9fa49c";
      ctx.stroke();
      dot(ctx, x * p, y * p, 7, INK);
    }
    if (emitted) {
      const distance = 50 + 90 * clamp(t - late.time);
      dot(ctx, -pos - 0.4 * distance, -distance, 7, RED);
    }
  }
}

export function FissionLab() {
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [auto, setAuto] = useState(false);
  const [count, setCount] = useState(0);
  const [delayed, setDelayed] = useState(true);
  const stage = fissionStage(time);
  const showingDelay = delayed && time >= late.time;
  const released = time >= split.time;
  const between = time > 0 && time < END;

  function advance(next: number, repeat = auto) {
    if (time < split.time && next >= split.time) {
      setCount((c) => c + 1);
      labAudio.fissionTick();
    }
    if (next >= END && repeat) setTime(approach.time);
    else {
      setTime(Math.min(next, END));
      if (next >= END) setRunning(false);
    }
  }
  useClock(running, (dt) => advance(time + dt));

  function fire() {
    if (!between) setTime(approach.time);
    setRunning(!running);
    labAudio.click();
  }
  function step() {
    setAuto(false);
    setRunning(false);
    // Stop at the clearest frame of the next phase.
    advance([0.7, 2, 3.64, END, END][stage], false);
  }
  function reset() {
    setTime(0);
    setCount(0);
    setAuto(false);
    setRunning(false);
  }
  return (
    <Workbench
      id="fission"
      title={FISSION_STAGES[stage].title}
      diagram={
        <Diagram
          draw={(ctx) => drawEvent(ctx, time, delayed)}
          label={
            showingDelay
              ? "Bromine-87 has emitted a delayed neutron after beta decay, leaving krypton-86."
              : released
                ? "Bromine-87 and lanthanum-146 fly apart with three prompt neutrons."
                : FISSION_STAGES[stage].text
          }
        />
      }
      legend={
        <>
          <Key tone="ink">Prompt neutron</Key>
          {delayed && <Key tone="warm">Delayed neutron</Key>}
        </>
      }
    >
      <Readings
        items={{ Events: count, "Prompt n": released ? 3 : 0, "Delayed n": showingDelay ? 1 : 0 }}
      />
      <div>
        <strong>{released ? "≈ 200 MeV per fission" : FISSION_STAGES[stage].title}</strong>
        <p aria-live="polite">
          {showingDelay
            ? "A rare decay of bromine-87 releases a delayed neutron, leaving krypton-86. The delay is compressed here."
            : FISSION_STAGES[stage].text}
        </p>
      </div>
      <div>
        <label className="lab-check">
          <input
            type="checkbox"
            checked={delayed}
            onChange={(e) => setDelayed(e.currentTarget.checked)}
          />
          Include a rare delayed neutron
        </label>
        <div className="lab-actions">
          <button className="btn primary" type="button" onClick={fire}>
            {running ? (
              <>
                <Pause />
                Pause
              </>
            ) : (
              <>
                <Play />
                {between ? "Resume" : "Fire a slow neutron"}
              </>
            )}
          </button>
          <button className="btn" type="button" disabled={time >= END} onClick={step}>
            <FastForward />
            Next stage
          </button>
        </div>
        <div className="lab-actions">
          <button
            className="btn"
            type="button"
            aria-pressed={auto}
            onClick={() => {
              if (!auto && !running) fire();
              setAuto(!auto);
            }}
          >
            <Repeat2 />
            {auto ? "Stop auto" : "Auto-replay"}
          </button>
          <button className="btn" type="button" onClick={reset}>
            <RotateCcw />
            Reset
          </button>
        </div>
      </div>
    </Workbench>
  );
}
