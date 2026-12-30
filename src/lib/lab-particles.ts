// Diagrams share one ink palette. Generate shaded nucleons in a close-packed
// spiral so each individual particle can be shown, even for large nuclei.
export const INK = "#252a2a";
export const MUTED = "#686b66";
export const RED = "#eb512b";
export const COOL = "#879da6";
type Pen = CanvasRenderingContext2D;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export function dot(ctx: Pen, x: number, y: number, r: number, fill: string | CanvasGradient) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fillStyle = fill;
  ctx.fill();
}
export function ring(ctx: Pen, x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.stroke();
}

export function caption(ctx: Pen, text: string, x: number, y: number, color = MUTED) {
  ctx.textAlign = "center";
  ctx.font = '500 16px "IBM Plex Mono", monospace';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function bead(ctx: Pen, x: number, y: number, r: number, warm: boolean) {
  const fill = ctx.createRadialGradient(x - r * 0.34, y - r * 0.46, 0, x, y, r);
  fill.addColorStop(0, warm ? "#ffbe93" : "#f3f6f5");
  fill.addColorStop(0.66, warm ? RED : COOL);
  fill.addColorStop(1, warm ? "#ac2e12" : "#48565d");
  dot(ctx, x, y, r, fill);
}

export function nucleus(ctx: Pen, x: number, y: number, r: number, z: number, n: number) {
  const count = z + n;
  const size = r / (Math.sqrt(count - 1) + 1);
  for (let i = count - 1; i >= 0; i--) {
    const angle = i * GOLDEN_ANGLE;
    const distance = size * Math.sqrt(i);
    const warm = Math.floor(((i + 1) * z) / count) > Math.floor((i * z) / count);
    bead(ctx, x + distance * Math.cos(angle), y + distance * Math.sin(angle), size, warm);
  }
}
