import { memo } from "react";

// Optimization: Memoize static SVG illustration component to prevent unnecessary VDOM reconciliations
// when parent components or layout progress state updates re-render the home view.
export const HeroAtom = memo(function HeroAtom() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md" aria-hidden="true">
      <svg viewBox="0 0 400 400" className="size-full text-primary">
        <defs>
          <radialGradient id="heroNucleusGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="200" cy="200" r="188" fill="none" stroke="currentColor" strokeOpacity="0.07" />
        <circle cx="200" cy="200" r="48" fill="url(#heroNucleusGlow)" />

        <g className="orbit-slow">
          <ellipse
            cx="200"
            cy="200"
            rx="150"
            ry="54"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
          <circle cx="350" cy="200" r="5" fill="currentColor">
            <animate attributeName="opacity" values="0.6;1;0.6" dur="2.4s" repeatCount="indefinite" />
          </circle>
        </g>

        <g className="orbit" style={{ transformOrigin: "200px 200px" }}>
          <ellipse
            cx="200"
            cy="200"
            rx="150"
            ry="54"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.48"
            strokeWidth="1.2"
            transform="rotate(60 200 200)"
          />
          <circle cx="200" cy="50" r="5" fill="currentColor" transform="rotate(60 200 200)">
            <animate attributeName="opacity" values="0.7;1;0.7" dur="1.9s" repeatCount="indefinite" />
          </circle>
        </g>

        <g className="orbit-fast" style={{ transformOrigin: "200px 200px" }}>
          <ellipse
            cx="200"
            cy="200"
            rx="150"
            ry="54"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.26"
            strokeWidth="1.2"
            transform="rotate(-60 200 200)"
          />
          <circle cx="200" cy="350" r="4.5" fill="currentColor" transform="rotate(-60 200 200)">
            <animate attributeName="opacity" values="0.55;1;0.55" dur="1.5s" repeatCount="indefinite" />
          </circle>
        </g>

        <circle cx="200" cy="200" r="24" fill="var(--color-foreground)" />
        <circle cx="192" cy="194" r="7.5" fill="var(--color-primary)" />
        <circle cx="210" cy="204" r="6.5" fill="var(--color-muted-foreground)" />
        <circle cx="200" cy="214" r="6" fill="var(--color-primary)" />
        <circle cx="205" cy="190" r="5" fill="var(--color-muted-foreground)" opacity="0.85" />
      </svg>
    </div>
  );
});
