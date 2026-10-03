export function HeroAtom() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md" aria-hidden="true">
      <svg viewBox="0 0 400 400" className="size-full text-primary">
        <circle cx="200" cy="200" r="188" fill="none" stroke="currentColor" strokeOpacity="0.08" />
        <g className="orbit-slow">
          <ellipse
            cx="200"
            cy="200"
            rx="150"
            ry="54"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />
          <circle cx="350" cy="200" r="5" fill="currentColor" />
        </g>
        <g className="orbit" style={{ transformOrigin: "200px 200px" }}>
          <ellipse
            cx="200"
            cy="200"
            rx="150"
            ry="54"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.5"
            strokeWidth="1.2"
            transform="rotate(60 200 200)"
          />
          <circle cx="200" cy="50" r="5" fill="currentColor" transform="rotate(60 200 200)" />
        </g>
        <g className="orbit-fast" style={{ transformOrigin: "200px 200px" }}>
          <ellipse
            cx="200"
            cy="200"
            rx="150"
            ry="54"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            transform="rotate(-60 200 200)"
          />
          <circle cx="200" cy="350" r="4.5" fill="currentColor" transform="rotate(-60 200 200)" />
        </g>
        <circle cx="200" cy="200" r="22" fill="var(--color-foreground)" />
        <circle cx="193" cy="196" r="7" fill="var(--color-primary)" />
        <circle cx="208" cy="202" r="6.5" fill="var(--color-muted-foreground)" />
        <circle cx="200" cy="211" r="6" fill="var(--color-primary)" />
      </svg>
    </div>
  );
}
