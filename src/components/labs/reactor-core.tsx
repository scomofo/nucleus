import { memo } from "react";

// Static layout for reactor core fuel pins (7 rows x 6 columns) allocated once at module load
const FUEL_PINS = (() => {
  const pins: { x: number; y: number; delay: number; dur: number }[] = [];
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 6; c++) {
      const i = r * 6 + c;
      pins.push({
        x: 82 + c * 24,
        y: 108 + r * 26,
        delay: (i * 0.11) % 2.4,
        dur: 1.6 + (i % 5) * 0.25,
      });
    }
  }
  return pins;
})();

// Static layout for coolant channels allocated once at module load
const CHANNELS = Array.from({ length: 5 }, (_, i) => ({ x: 94 + i * 24, delay: i * 0.15 }));

// Static index arrays allocated once to prevent garbage collection pressure in 30 FPS renders
const ROD_INDEXES = [0, 1, 2, 3, 4];
const HP_BLADE_INDEXES = [0, 1, 2, 3];
const LP_BLADE_INDEXES = [0, 1, 2, 3, 4];

// Pre-computed static lookup tables for particle arrays across all possible count values
// to eliminate array/object allocations, trig calculations, and useMemo overhead during 30 FPS simulation renders.
const STATIC_STEAMS = Array.from({ length: 11 }, (_, count) =>
  Array.from({ length: count }, (_, i) => ({
    x: 80 + (i % 6) * 22,
    delay: (i * 0.22) % 2.4,
    dur: 1.5 + (i % 4) * 0.3,
  })),
);

const STATIC_FLUX = Array.from({ length: 23 }, (_, count) =>
  Array.from({ length: count }, (_, i) => {
    const ang = count > 0 ? (i / count) * Math.PI * 2 + i * 0.3 : 0;
    return {
      x: 100 + (i * 17) % 120,
      y: 115 + ((i * 23) % 150),
      nx: Math.cos(ang) * (12 + (i % 5) * 4),
      ny: Math.sin(ang) * (10 + (i % 4) * 5),
      delay: (i * 0.14) % 2.2,
      dur: 1.4 + (i % 4) * 0.35,
    };
  }),
);

const STATIC_SPARKS = Array.from({ length: 15 }, (_, count) =>
  Array.from({ length: count }, (_, i) => ({
    x: 90 + (i * 31) % 130,
    y: 120 + (i * 41) % 140,
    delay: (i * 0.37) % 2.8,
    dur: 1.1 + (i % 3) * 0.4,
  })),
);

type ReactorSchematicProps = {
  rod: number;
  power: number;
  hot: boolean;
  tcool: number;
  tfuel: number;
  scram: boolean;
  demand?: number;
};

// Optimization: Compare computed visual output values in React.memo comparison function
// to skip VDOM reconciliations on 30 FPS animation ticks when rendered SVG output would be identical.
function areSchematicPropsEqual(prev: ReactorSchematicProps, next: ReactorSchematicProps): boolean {
  if (
    prev.hot !== next.hot ||
    prev.scram !== next.scram ||
    prev.demand !== next.demand
  ) {
    return false;
  }
  // Control rod vertical pixel position
  if (Math.round(96 + (prev.rod / 100) * 155) !== Math.round(96 + (next.rod / 100) * 155)) {
    return false;
  }
  // Temperature color threshold states
  if ((prev.tcool > 320) !== (next.tcool > 320) || (prev.tfuel > 850) !== (next.tfuel > 850)) {
    return false;
  }
  // Power visual attributes (bar width, spark/flux/steam counts, glow, spin durations, power text)
  // Optimization: Use integer comparison Math.round(power * 100) instead of (power * 100).toFixed(0)
  // to avoid temporary string allocations during 30 FPS RAF simulation prop comparisons.
  if (
    Math.round(prev.power * 100) !== Math.round(next.power * 100) ||
    Math.round(prev.power * 200) !== Math.round(next.power * 200) ||
    Math.round((0.14 + prev.power * 0.55) * 50) !== Math.round((0.14 + next.power * 0.55) * 50) ||
    Math.min(14, Math.floor(prev.power * 16) + 2) !== Math.min(14, Math.floor(next.power * 16) + 2) ||
    Math.min(22, Math.floor(prev.power * 20) + 4) !== Math.min(22, Math.floor(next.power * 20) + 4) ||
    Math.min(10, Math.floor(prev.power * 12) + 2) !== Math.min(10, Math.floor(next.power * 12) + 2)
  ) {
    return false;
  }
  return true;
}

export const ReactorSchematic = memo(function ReactorSchematic({
  rod,
  power,
  hot,
  tcool,
  tfuel,
  scram,
  demand,
}: ReactorSchematicProps) {
  const insert = rod / 100;
  // Optimization: Quantize continuous float props to discrete thresholds to prevent
  // continuous DOM style attribute churn and SVG VDOM reconciliations on 30 FPS animation ticks.
  const rodY = Math.round(96 + insert * 155);
  const glow = (Math.round((0.14 + power * 0.55) * 50) / 50).toFixed(2);
  const coolHue = tcool > 320 ? "var(--color-warn)" : "var(--color-primary)";
  const coreColor = tfuel > 850 ? "var(--color-warn)" : "var(--color-primary)";
  const pinBase = Math.round((0.12 + power * 0.55) * 50) / 50;
  const fluxPeak = (Math.round((0.4 + power * 0.45) * 40) / 40).toFixed(2);
  const sparkCount = Math.min(14, Math.floor(power * 16) + 2);
  const fluxCount = Math.min(22, Math.floor(power * 20) + 4);
  const steamCount = Math.min(10, Math.floor(power * 12) + 2);

  // Fast O(1) static lookup from pre-computed tables: 0 runtime allocations or trig math
  const steams = STATIC_STEAMS[steamCount] ?? STATIC_STEAMS[0]!;
  const flux = STATIC_FLUX[fluxCount] ?? STATIC_FLUX[0]!;
  const sparks = STATIC_SPARKS[sparkCount] ?? STATIC_SPARKS[0]!;

  const spinDur = (Math.round(Math.max(0.16, 1.5 - power * 1.25) * 20) / 20).toFixed(2);
  const genSpinDur = (Math.round(Math.max(0.2, 1.4 - power * 1.1) * 20) / 20).toFixed(2);

  return (
    <div className="rounded-xl bg-card p-3 shadow-border">
      <svg viewBox="0 0 410 470" className="h-auto w-full">
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={coreColor} stopOpacity={glow} />
            <stop offset="100%" stopColor={coreColor} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="pinGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={coreColor} stopOpacity="0.95" />
            <stop offset="100%" stopColor={coreColor} stopOpacity="0.25" />
          </radialGradient>
          <linearGradient id="coolantGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={coolHue} stopOpacity="0.6" />
            <stop offset="100%" stopColor={coolHue} stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="secondaryGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="lagGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-border)" stopOpacity="0.8" />
            <stop offset="50%" stopColor="var(--color-secondary)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--color-border)" stopOpacity="0.7" />
          </linearGradient>
          <clipPath id="coreClip">
            <rect x="74" y="96" width="168" height="200" rx="8" />
          </clipPath>
          <clipPath id="hpClip">
            <ellipse cx="278" cy="350" rx="28" ry="16" />
          </clipPath>
          <clipPath id="lpClip">
            <ellipse cx="328" cy="350" rx="36" ry="22" />
          </clipPath>
        </defs>

        <g>
          <circle cx="28" cy="50" r="5" fill={hot ? "var(--color-warn)" : "var(--color-border)"} opacity={hot ? 1 : 0.4}>
            {hot && <animate attributeName="opacity" values="1;0.3;1" dur="0.7s" repeatCount="indefinite" />}
          </circle>
          <circle cx="28" cy="68" r="5" fill={scram ? "var(--color-destructive)" : "var(--color-border)"} opacity={scram ? 1 : 0.4}>
            {scram && <animate attributeName="opacity" values="1;0.25;1" dur="0.45s" repeatCount="indefinite" />}
          </circle>
          <text x="38" y="53" fill="var(--color-muted-foreground)" fontSize="8">TEMP</text>
          <text x="38" y="71" fill="var(--color-muted-foreground)" fontSize="8">SCRAM</text>
        </g>

        <rect x="58" y="40" width="200" height="300" rx="16" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="1.2" />
        <text x="62" y="34" fill="var(--color-muted-foreground)" fontSize="9">pressure vessel</text>

        <ellipse cx="158" cy="190" rx="92" ry="112" fill="url(#coreGlow)" className="core-pulse" style={{ "--glow-base": glow } as React.CSSProperties} />
        {power > 0.15 && (
          <ellipse cx="158" cy="190" rx="70" ry="88" fill="none" stroke={coreColor} strokeWidth="8" className="heat-shimmer" style={{ opacity: 0.15 + power * 0.2 }} />
        )}

        <rect x="74" y="96" width="168" height="200" rx="8" fill={coreColor} opacity={0.08 + power * 0.12} />

        <g clipPath="url(#coreClip)">
          {CHANNELS.map((ch, i) => (
            <line key={`ch-${i}`} x1={ch.x} y1="100" x2={ch.x} y2="290" stroke={coolHue} strokeWidth="2.5" strokeOpacity={0.15 + power * 0.2} className="channel-flow" style={{ animationDelay: `${ch.delay}s` }} />
          ))}

          {FUEL_PINS.map((p, i) => (
            <g key={`pin-${i}`}>
              <rect
                x={p.x}
                y={p.y}
                width="14"
                height="22"
                rx="2"
                fill="url(#pinGrad)"
                className="fuel-pin"
                style={{ "--pin-base": pinBase * (0.7 + (i % 3) * 0.15), "--pin-dur": `${p.dur}s`, "--pin-delay": `${p.delay}s` } as React.CSSProperties}
              />
              <rect x={p.x + 2} y={p.y + 2} width="5" height="4" rx="1" fill="var(--color-foreground)" opacity={0.15 + power * 0.25} />
            </g>
          ))}

          {flux.map((f, i) => (
            <circle
              key={`flux-${i}`}
              cx={f.x}
              cy={f.y}
              r={1.4 + (i % 3) * 0.4}
              fill="var(--color-foreground)"
              className="flux-particle"
              style={{ "--flux-dur": `${f.dur}s`, "--flux-delay": `${f.delay}s`, "--flux-peak": fluxPeak } as React.CSSProperties}
            >
              <animate attributeName="cx" values={`${f.x};${f.x + f.nx};${f.x}`} dur={`${f.dur}s`} begin={`${f.delay}s`} repeatCount="indefinite" />
              <animate attributeName="cy" values={`${f.y};${f.y + f.ny};${f.y}`} dur={`${f.dur * 1.1}s`} begin={`${f.delay}s`} repeatCount="indefinite" />
            </circle>
          ))}

          {power > 0.08 &&
            sparks.map((s, i) => (
              <circle
                key={`sp-${i}`}
                cx={s.x}
                cy={s.y}
                r={2.2 + (i % 2)}
                fill={coreColor}
                className="fission-spark"
                style={{ "--spark-dur": `${s.dur}s`, "--spark-delay": `${s.delay}s` } as React.CSSProperties}
              />
            ))}
        </g>

        <text x="88" y="86" fill="var(--color-muted-foreground)" fontSize="11">core</text>

        {ROD_INDEXES.map((i) => {
          const x = 94 + i * 28;
          return (
            <g key={`rod-${i}`}>
              <rect x={x - 3} y="46" width="16" height="12" rx="2" fill="var(--color-muted-foreground)" opacity="0.55" />
              <line x1={x + 5} y1="58" x2={x + 5} y2={rodY} stroke="var(--color-muted-foreground)" strokeWidth="1.2" strokeOpacity="0.4" />
              <rect x={x} y={rodY} width="10" height="200" rx="2" fill="var(--color-foreground)" opacity={scram ? 0.95 : 0.85} className="rod-slide" />
              <rect x={x} y={rodY} width="10" height="6" rx="1" fill="var(--color-primary)" opacity="0.7" className="rod-slide" />
            </g>
          );
        })}

        {steams.map((s, i) => (
          <circle key={`st-${i}`} cx={s.x} cy="100" r="2.5" fill="var(--color-primary)" opacity="0.3">
            <animate attributeName="cy" values="105;48" dur={`${s.dur}s`} begin={`${s.delay}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.5;0.2;0" dur={`${s.dur}s`} begin={`${s.delay}s`} repeatCount="indefinite" />
            <animate attributeName="r" values="2;4;2.5" dur={`${s.dur}s`} begin={`${s.delay}s`} repeatCount="indefinite" />
          </circle>
        ))}

        <path d="M258 165 H305 V92 H340 V210 H305 V175 H258" fill="none" stroke="url(#coolantGrad)" strokeWidth="5" className="coolant-flow" />
        <text x="310" y="84" fill="var(--color-muted-foreground)" fontSize="9">primary</text>
        <rect x="300" y="210" width="50" height="55" rx="6" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="0.8" />
        <text x="302" y="278" fill="var(--color-muted-foreground)" fontSize="8">S/G</text>
        <path d="M350 240 H370 V318" fill="none" stroke="url(#secondaryGrad)" strokeWidth="3" strokeDasharray="5 4">
          <animate attributeName="stroke-dashoffset" from="18" to="0" dur="1.6s" repeatCount="indefinite" />
        </path>

        <g transform="translate(305 125)">
          <circle r="14" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="1" />
          <g className={power > 0.03 ? "turbine-spin" : ""} style={{ animationDuration: "0.9s", transformOrigin: "0px 0px" }}>
            <line x1="-8" y1="0" x2="8" y2="0" stroke="var(--color-foreground)" strokeWidth="1.5" />
            <line x1="0" y1="-8" x2="0" y2="8" stroke="var(--color-foreground)" strokeWidth="1.5" />
          </g>
        </g>
        <text x="322" y="148" fill="var(--color-muted-foreground)" fontSize="8">pump</text>

        <rect x="242" y="380" width="150" height="12" rx="2" fill="var(--color-border)" opacity="0.55" />
        <ellipse cx="278" cy="350" rx="30" ry="17" fill="url(#lagGrad)" stroke="var(--color-border)" strokeWidth="1.1" />
        <line x1="250" y1="350" x2="306" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="1.2" opacity="0.5" />
        <g clipPath="url(#hpClip)">
          <line x1="250" y1="350" x2="308" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="3" opacity="0.65" />
          <g className={power > 0.04 ? "turbine-spin" : ""} style={{ animationDuration: `${spinDur}s`, transformOrigin: "278px 350px" }}>
            {HP_BLADE_INDEXES.map((i) => {
              const x = 260 + i * 10;
              const r = 7 + i * 1.2;
              return <ellipse key={i} cx={x} cy="350" rx="1.8" ry={r} fill="var(--color-foreground)" opacity="0.6" />;
            })}
          </g>
        </g>
        <ellipse cx="328" cy="350" rx="38" ry="23" fill="url(#lagGrad)" stroke="var(--color-border)" strokeWidth="1.1" />
        <g clipPath="url(#lpClip)">
          <line x1="292" y1="350" x2="364" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="3.5" opacity="0.65" />
          <g className={power > 0.04 ? "turbine-spin" : ""} style={{ animationDuration: `${spinDur}s`, transformOrigin: "328px 350px" }}>
            {LP_BLADE_INDEXES.map((i) => {
              const x = 304 + i * 11;
              const r = 11 + i * 1.6;
              return <ellipse key={i} cx={x} cy="350" rx="2" ry={r} fill="var(--color-foreground)" opacity="0.55" />;
            })}
          </g>
        </g>
        <line x1="368" y1="350" x2="388" y2="350" stroke="var(--color-muted-foreground)" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        <rect x="386" y="336" width="22" height="28" rx="3" fill="var(--color-secondary)" stroke="var(--color-border)" strokeWidth="0.9" />
        <g className={power > 0.05 ? "turbine-spin" : ""} style={{ animationDuration: `${genSpinDur}s`, transformOrigin: "397px 350px" }}>
          <circle cx="397" cy="350" r="8" fill="none" stroke="var(--color-foreground)" strokeWidth="1.1" opacity="0.5" />
          <line x1="397" y1="343" x2="397" y2="357" stroke="var(--color-foreground)" strokeWidth="1.1" />
        </g>
        <text x="258" y="400" fill="var(--color-muted-foreground)" fontSize="8">HP</text>
        <text x="318" y="400" fill="var(--color-muted-foreground)" fontSize="8">LP</text>
        <text x="386" y="400" fill="var(--color-muted-foreground)" fontSize="8">gen</text>
        <text x="62" y="362" fill="var(--color-muted-foreground)" fontSize="10">
          {hot ? "protection margin thin" : scram ? "scram inserted" : "live core · flux · fission"}
        </text>
        <rect x="58" y="418" width="200" height="7" rx="3.5" fill="var(--color-secondary)" />
        <rect x="58" y="418" width={Math.min(200, power * 200)} height="7" rx="3.5" fill={hot ? "var(--color-warn)" : "var(--color-primary)"} opacity="0.9" />
        {demand != null && (
          <line x1={58 + Math.min(200, demand * 200)} y1="415" x2={58 + Math.min(200, demand * 200)} y2="428" stroke="var(--color-warn)" strokeWidth="1.5" strokeOpacity="0.8" />
        )}
        <text x="58" y="440" fill="var(--color-muted-foreground)" fontSize="9">power</text>
        <text x="230" y="440" fill="var(--color-muted-foreground)" fontSize="9" textAnchor="end">{(power * 100).toFixed(0)}%</text>
      </svg>
    </div>
  );
}, areSchematicPropsEqual);
