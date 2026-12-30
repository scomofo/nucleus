import { caption, dot, INK, MUTED, RED, ring } from "@/lib/lab-particles";
import { Diagram } from "./workbench";

type ReactorProps = { power: number; rod: number; phase: number };

// A cutaway with two separate water circuits. The primary loop crosses
// into the steam generator as a sealed coil, never entering the turbine.
function drawReactor(ctx: CanvasRenderingContext2D, { power, rod, phase }: ReactorProps) {
  const cool = "#849da7";
  const pale = "#e5ebe9";
  const hot = power > 0.08 ? RED : cool;
  function rect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string,
    stroke = false,
  ) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  function pipe(color: string, points: number[][], width = 8) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.lineWidth = 1;
  }
  // Secondary steam and condensate lines.
  pipe(MUTED, [
    [318, 90],
    [318, 61],
    [470, 61],
    [470, 138],
  ]);
  pipe(cool, [
    [470, 176],
    [470, 266],
    [349, 266],
    [349, 230],
  ]);
  rect(427, 225, 86, 28, 6, pale, true);
  for (let i = 0; i < 7; i++) rect(438 + i * 10, 231, 3, 16, 1, cool);
  rect(273, 82, 93, 178, 40, pale, true);
  for (let i = 0; i < 8; i++) {
    dot(
      ctx,
      293 + ((i * 19) % 55),
      108 + ((((i * 9 + 80 - phase * 35) % 52) + 52) % 52),
      2 + (i % 3),
      "white",
    );
  }
  pipe(cool, [
    [300, 206],
    [300, 243],
    [160, 243],
  ]);
  pipe(hot, [
    [150, 122],
    [230, 122],
    [230, 176],
    [299, 176],
    [338, 176],
    [338, 191],
    [300, 191],
    [300, 209],
  ]);
  pipe(cool, [
    [300, 209],
    [338, 209],
    [338, 225],
    [300, 225],
    [300, 243],
  ]);
  // Pump and turbine.
  dot(ctx, 231, 243, 16, INK);
  dot(ctx, 231, 243, 6, pale);
  dot(ctx, 470, 152, 51, pale);
  ring(ctx, 470, 152, 51, INK);
  ctx.save();
  ctx.translate(470, 152);
  ctx.rotate(phase * 2);
  for (let i = 0; i < 10; i++) {
    ctx.rotate((2 * Math.PI) / 10);
    rect(3, 2, 39, 10, 3, INK);
  }
  ctx.restore();
  dot(ctx, 470, 152, 13, INK);
  dot(ctx, 470, 152, 7, pale);
  // Vessel, fuel assemblies and the visible inserted length of each rod.
  rect(28, 65, 163, 220, 58, pale, true);
  rect(21, 85, 177, 10, 4, INK);
  rect(48, 127, 123, 110, 9, "#fff9ee");
  for (let i = 0; i < 6; i++) {
    const x = 53 + i * 20;
    rect(x, 131, 12, 102, 4, "#e9d9c6");
    ctx.globalAlpha = Math.min(1, power * 1.4);
    for (let j = 0; j < 8; j++) rect(x, 132 + j * 12.7, 12, 11, 2, RED);
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 5; i++) {
    const x = 65 + i * 20;
    rect(x, 44, 8, 87 + rod * 1.02, 3, INK);
    rect(x - 3, 42, 14, 8, 2, INK);
  }
  for (let i = 0; i < Math.round(power * 30); i++) {
    const x = 51 + ((53 * i + phase * 26) % 116);
    const y = 128 + ((29 * i + phase * 58) % 105);
    dot(ctx, x, y, 2.2, "white");
  }
  caption(ctx, "Control rods", 109, 28, INK);
  caption(ctx, "Reactor", 109, 314, INK);
  caption(ctx, "Steam", 318, 294, INK);
  caption(ctx, "generator", 318, 314, INK);
  caption(ctx, "Turbine", 470, 28, INK);
  caption(ctx, "Condenser", 470, 294, INK);
}

export function ReactorSchematic(props: ReactorProps) {
  return (
    <Diagram
      label={`Reactor, steam generator, turbine and condenser. Rods ${Math.round(props.rod)}% inserted. Power ${Math.round(props.power * 100)}%.`}
      draw={(ctx) => drawReactor(ctx, props)}
    />
  );
}
