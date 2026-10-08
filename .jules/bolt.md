# Bolt's Journal

## 2025-05-18 - Throttle React State Updates in RAF Simulation Loops
**Learning:** Calling React `setState` on every `requestAnimationFrame` tick (60-120 Hz) causes excessive React tree re-renders and VDOM reconciliations. Running physics calculations on every RAF frame using a mutable ref while throttling `setState` to ~30 FPS (33ms) preserves simulation precision while reducing React re-renders by 50-75%.
**Action:** In RAF-driven component simulations, keep step physics running full speed with `useRef`, but throttle `setState` for UI renders to ~30 FPS.
