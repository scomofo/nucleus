# Bolt's Journal

## 2025-05-18 - Throttle React State Updates in RAF Simulation Loops
**Learning:** Calling React `setState` on every `requestAnimationFrame` tick (60-120 Hz) causes excessive React tree re-renders and VDOM reconciliations. Running physics calculations on every RAF frame using a mutable ref while throttling `setState` to ~30 FPS (33ms) preserves simulation precision while reducing React re-renders by 50-75%.
**Action:** In RAF-driven component simulations, keep step physics running full speed with `useRef`, but throttle `setState` for UI renders to ~30 FPS.

## 2025-05-19 - Avoid Unconstrained useEffect Event Listeners on Router Views
**Learning:** In router view components that re-render frequently (e.g. `LabsPage` re-rendering when sub-components update search params at 30 FPS), a `useEffect` hook without a dependency array unmounts and re-attaches global event listeners (e.g. `window.addEventListener("keydown", ...)`) 30 times per second.
**Action:** Always memoize navigation callbacks with `useCallback` and provide explicit dependency arrays to `useEffect` when registering DOM event listeners.
