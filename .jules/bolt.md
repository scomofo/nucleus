# Bolt's Journal

## 2025-05-18 - Throttle React State Updates in RAF Simulation Loops
**Learning:** Calling React `setState` on every `requestAnimationFrame` tick (60-120 Hz) causes excessive React tree re-renders and VDOM reconciliations. Running physics calculations on every RAF frame using a mutable ref while throttling `setState` to ~30 FPS (33ms) preserves simulation precision while reducing React re-renders by 50-75%.
**Action:** In RAF-driven component simulations, keep step physics running full speed with `useRef`, but throttle `setState` for UI renders to ~30 FPS.

## 2025-05-19 - Avoid Unconstrained useEffect Event Listeners on Router Views
**Learning:** In router view components that re-render frequently (e.g. `LabsPage` re-rendering when sub-components update search params at 30 FPS), a `useEffect` hook without a dependency array unmounts and re-attaches global event listeners (e.g. `window.addEventListener("keydown", ...)`) 30 times per second.
**Action:** Always memoize navigation callbacks with `useCallback` and provide explicit dependency arrays to `useEffect` when registering DOM event listeners.

## 2025-05-20 - Pre-compute Static Particle Array Tables for Finite Count Domains
**Learning:** In high-frequency 30 FPS SVG/canvas render loops (such as reactor schematics), using `useMemo` with `Array.from` and trigonometric math (`Math.cos`/`Math.sin`) still incurs hook check overhead and GC allocations when particle counts vary. Pre-computing static lookup tables indexed by particle count at module load time eliminates all runtime array allocations and trig math.
**Action:** For animation loops where particle counts vary over a small integer range (e.g. 0-22), pre-compute static arrays at module initialization and use O(1) array indexing.

## 2025-05-21 - Quantize Props Passed to Memoized Components in Animation Loops
**Learning:** Passing continuous floating-point state values (e.g. animation fractions updated at 25-60 Hz) to `React.memo` components defeats prop equality checks on every tick. Quantizing the prop to a discrete state (e.g., discrete integer count `remaining` instead of float `remainFrac`) allows `React.memo` to skip VDOM re-renders on ticks where the discrete state doesn't change.
**Action:** Pass discrete thresholds or integer counts to memoized sub-components when continuous floats are not needed for internal component rendering.

## 2025-05-22 - Lazy-Initialize Simulation Refs in RAF Components
**Learning:** Initializing `useRef` directly with a complex factory function (e.g. `useRef(createReactorState(...))`) evaluates the factory argument on every single component render. In components re-rendering at 30 FPS, this causes 30 discarded allocations per second. In addition, deep copying immutable internal physics arrays (like delayed precursor concentration array `c`) into UI view state at 30 FPS adds unnecessary GC churn when the view layer only needs top-level scalar telemetry.
**Action:** Use `useRef<T | null>(null)` with nullish coalescing assignment (`(ref.current ??= init())`) for mutable simulation refs, and only clone top-level state needed by the view layer.
