import { useEffect, useRef } from "react";

// Integrate elapsed time independently of display frequency. Skip background
// time and limit React updates to about 30 frames per second.
export function useClock(running: boolean, tick: (dt: number) => void) {
  const callback = useRef(tick);
  useEffect(() => {
    callback.current = tick;
  }, [tick]);
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let frame: number;
    function update(now: number) {
      if (now - last >= 32) {
        callback.current(Math.min((now - last) / 1000, 0.1));
        last = now;
      }
      frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [running]);
}
