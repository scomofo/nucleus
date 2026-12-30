# Nucleus

Nucleus is a free, interactive course on nuclear energy. Follow the eight lessons in order or open a lab directly to build an isotope, explore radioactive decay, step through fission or steer a model reactor.

![Nucleus course artwork](public/og.jpg)

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [the course](http://localhost:8080). To use a different port, run `PORT=3000 npm run dev`. The course works without an account, API key or database. The fonts and illustrations ship with the app.

## Learn

| Lesson | Reading time | Lab |
| --- | ---: | --- |
| 01 · The atom | 12 min | Nucleus builder |
| 02 · Radioactivity | 14 min | Half-life |
| 03 · Fission | 12 min | Fission event |
| 04 · Chain reactions | 14 min | Reactor |
| 05 · Inside a reactor | 16 min | Reactor |
| 06 · Reactor families | 14 min | |
| 07 · Fuel, waste, safety | 18 min | Half-life |
| 08 · The energy picture | 12 min | |

Select a dotted term to see a definition. Switch between the reading and quiz to check your work. A lesson counts as complete when you mark it as read or score at least 75% on its four questions. Retakes keep the best score.

**Progress** shows your completed lessons, scores and a reset option. The course resumes at the first unfinished lesson. Progress stays in local storage under `nucleus-progress`, including existing version 0 saves from the same browser and origin. If storage is blocked, the current page keeps progress in memory until you reload.

## Explore

On `/labs`, switch labs with keys 1–4 or the tabs. **Copy link** shares the selected setup. Playback time, live simulation state and lesson progress stay private.

| Try this setup | What to watch |
| --- | --- |
| `/labs?lab=atom&z=26&n=30` | Change the neutrons in iron-56. The isotope changes and the element stays the same. |
| `/labs?lab=halflife&iso=cs137` | Advance two half-lives. About a quarter of the original nuclei remain. |
| `/labs?lab=fission` | Use **Next stage** to follow neutron capture and the separation of the fragments. |
| `/labs?lab=reactor&rod=40` | Compare the power response with 70% rod insertion. Try automatic control or a shutdown. |

These are classroom models. Electron rings show shell populations. The stability curve is an approximation. The reactor uses six delayed neutron groups, simplified heat transfer and scaled timing. It cannot predict the behavior of a specific plant.

- `/glossary` searches 36 terms and their definitions. Links such as `/glossary?q=half-life` preserve the search.
- `/compare` sorts six electricity sources by emissions, capacity factor or estimated deaths per terawatt-hour. Choose a source to compare it with nuclear. The page links to the [IPCC](https://www.ipcc.ch/report/ar5/wg3/) and [Our World in Data](https://ourworldindata.org/safest-sources-of-energy). Capacity factors are illustrative fleet values.

## Develop and verify

The app uses React 19, TanStack Start and Router, Vite, Tailwind CSS, Radix UI, Zustand and Recharts. Nitro builds the Vercel output. The original App Builder deployment hooks remain in place with authentication disabled.

| Files | Purpose |
| --- | --- |
| `src/routes/` | Course overview, lesson reader, labs, glossary and comparison |
| `src/lib/curriculum.ts` | Lessons, quizzes, glossary, element names and energy data |
| `src/lib/progress.ts` | Completion rules, saved scores and cross-tab updates |
| `src/lib/lab-models.ts`, `src/lib/reactor-physics.ts` | URL validation and teaching models |
| `src/components/labs/` | Shared lab controls, diagrams and plots |
| `public/models/` | Original 3D illustrations rendered to WebP |

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

The preview defaults to [127.0.0.1:8081](http://127.0.0.1:8081). To check it in Chromium, leave the preview running and use another terminal.

```sh
npx playwright install chromium
npm run test:browser -- http://127.0.0.1:8081/
```

The same browser checks work against a running development server. GitHub Actions runs checks on pull requests and pushes to `main`. Keep generated output out of Git. Vercel builds from source.
