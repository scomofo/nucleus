# Nucleus

An interactive nuclear-science course that runs in the browser: eight
written lessons in a fixed order, each with a short quiz, plus four
hands-on labs — a nucleus builder, a half-life bench, a fission event you
fire yourself, and a small reactor you steer with control rods.

The course text is plain about what the numbers mean and where they come
from. "Critical" is defined as k = 1, not as a synonym for dangerous; the
energy comparison page states its sources (IPCC lifecycle medians, Our
World in Data deaths per TWh) and notes that none of it settles cost or
politics.

## The course

All content lives in `src/lib/curriculum.ts` as typed data: each module
has a number, a title, a one-line summary, an estimated reading time,
two to four sections (some with note/warning callouts), four quiz
questions with an explained answer, and a link to the lab that belongs
with it.

| # | Module | Time | Lab |
| --- | --- | --- | --- |
| 01 | The atom — mass hides in a marble-sized nucleus; chemistry lives in the empty space around it | 12 min | Nucleus builder |
| 02 | Radioactivity — half-life measures the pace, not the danger by itself | 14 min | Half-life |
| 03 | Fission — a slow neutron, an unstable drop, two fragments, a few extra neutrons, and heat | 12 min | Fission event |
| 04 | Chain reactions — k = 1 is a steady reactor; geometry, delayed neutrons, and rods keep it there | 14 min | Reactor |
| 05 | Inside a reactor — nuclear heat, then the same steam-and-turbine ending as any thermal plant | 16 min | Reactor |
| 06 | Reactor families — same physics, different coolants, moderators, and safety stories | 14 min | — |
| 07 | Fuel, waste, safety — a small volume of hard material, a long isolation problem, and three famous accidents | 18 min | Half-life |
| 08 | The energy picture — firm, dense, low-carbon heat; cost, build time, and politics are the live arguments | 12 min | — |

That is 112 minutes of reading, 23 lesson sections, and 32 quiz questions.
A 36-term glossary (actinide to yellowcake) sits at `/glossary`.

Progress is kept per module: a module counts as complete when you have
read it or scored at least 75% on its quiz, and the home page's Continue
button points at the first incomplete module. Progress persists in the
browser under the `nucleus-progress` localStorage key (Zustand persist);
there is a reset in the store.

## The labs

The labs page (`/labs`) holds all four labs behind one switcher. Lab
state is in the URL — `?lab=`, plus `rod` for the reactor, `z`/`n` for
the atom, and `iso` for half-life — so a specific setup can be linked or
shared. Preset links are offered for U-235, Fe-56, Cs-137, I-131, a
fission event, and the reactor at 40% and 70% rods.

- **Nucleus builder** (`atom-lab.tsx`) — set protons (1–92) and neutrons
  (0–160) with sliders or drag, or jump to a featured nuclide. The element
  name and symbol update from the proton count, electron shells are drawn,
  and the build is judged against an approximate valley-of-stability
  curve: stable region, near the valley, or unstable. A chart of nuclides
  plots the valley across all 92 elements.
- **Half-life** (`half-life-lab.tsx`) — six isotopes spanning 8 days to
  4.47 billion years: Iodine-131, Cesium-137, Carbon-14, Plutonium-239,
  Uranium-235, Uranium-238. Scrub time or press Play; the sample thins,
  decayed nuclei spark, the daughter product is named, and a decay curve
  tracks the remaining fraction.
- **Fission event** (`fission-lab.tsx`) — fire a slow neutron at U-235 and
  step through approach, compound nucleus, and split, with prompt
  neutrons, delayed neutrons counted separately, released energy in MeV,
  an auto-fire mode, and a chain counter.
- **Reactor** (`reactor-lab.tsx` + `reactor-core.tsx`) — a point-kinetics
  simulator you operate: withdraw or insert the rods, watch power, k-eff,
  reactivity in dollars, and reactor period, then scram it. An automatic
  mode drives the rods toward a demanded power level. Trips are modelled
  (fuel temperature, coolant temperature, power, k-eff), so push it too
  far and it shuts itself down.

Small Web Audio blips give the labs UI feedback (`src/lib/lab-audio.ts`),
with a mute toggle. Lab animations run on `requestAnimationFrame` with
physics in mutable refs and React state throttled to about 30 FPS; the
reasoning is written up in `.jules/bolt.md`.

## The reactor model

`src/lib/reactor-physics.ts` is a one-group point-kinetics model:

- Six delayed-neutron precursor groups with a total delayed fraction
  β ≈ 0.0065; the prompt-neutron generation time is 0.08 s.
- Reactivity comes from rod position plus two feedback terms: fuel
  (Doppler) at −2.5×10⁻⁵ per degree and moderator density at −1.5×10⁻⁴
  per degree, so a power rise pushes back on itself with a thermal lag.
- `stepReactor` integrates neutron population, the six precursor
  concentrations, and fuel/coolant temperatures; `keff`, `rhoDollars`,
  and `period` are derived from the same state the gauges display.

## Compare

`/compare` puts nuclear next to wind, solar PV, hydro, gas, and coal on
three numbers — lifecycle CO₂ (g CO₂eq/kWh), capacity factor (%), and
deaths per TWh — as a table and as Recharts bar charts. The figures are
the `ENERGY_ROWS` table in `curriculum.ts`.

## Run it

```sh
npm ci
npm run dev   # http://localhost:8080
```

The dev script honours `PORT` (`--port ${PORT:-8080}`). `npm run build`
produces the production build and runs the database migrations;
`npm run preview` serves the built output, with `preview:restart` and
`preview:stop` helpers in `package.json`.

The app is React 19, TanStack Start/Router, Vite, Tailwind CSS 4, Radix
UI, Recharts, and Zustand. Sign-in and per-user storage come from the
app-builder scaffold (Better Auth, PGlite/Postgres via Kysely, migrations
in `migrations/auth/`); the course and labs need no account.

## Files

- `src/lib/curriculum.ts` — all course content: 8 modules, 32 quiz
  questions, the 36-term glossary, the energy-comparison table, and the
  element symbol/name tables (Z = 1–92).
- `src/lib/reactor-physics.ts` — point-kinetics reactor model.
- `src/lib/progress.ts` — persisted read/quiz progress store.
- `src/lib/lab-audio.ts`, `src/lib/lab-particles.ts` — lab sound and
  particle helpers.
- `src/routes/index.tsx` — course home with per-module completion state.
- `src/routes/learn.$moduleId.tsx` — lesson reader and quiz.
- `src/routes/labs.tsx` — lab host; validates and syncs the URL search
  parameters.
- `src/routes/compare.tsx`, `src/routes/glossary.tsx` — the comparison
  and glossary pages.
- `src/components/labs/` — `atom-lab.tsx`, `half-life-lab.tsx`,
  `fission-lab.tsx`, `reactor-lab.tsx`, `reactor-core.tsx` (the reactor
  schematic), `lab-switch.tsx`, `lab-meta.ts`.
- `src/components/energy-charts.tsx` — the three comparison charts.
- `src/components/quiz-panel.tsx`, `src/components/hero-atom.tsx`,
  `src/components/site-header.tsx` — quiz UI, animated hero atom, header.
- `scripts/` — dev/preview tooling from the scaffold, with its own tests.

## Checks

```sh
npm test            # Node test runner: scripts/*.test.mjs plus the
                    # app-data and auth-gate TypeScript tests
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint
npm run check:auth  # auth invariant check
```

There is no CI workflow in this repo; the checks above are local.

Exported from a Grok App Builder project.
