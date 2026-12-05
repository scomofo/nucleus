# Nucleus

An interactive nuclear-science course. Learn the modules in order, then use
the labs: build atoms, run fission experiments, compare elements and read
the energy charts. A glossary covers the terms.

## Run it

```sh
npm ci
npm run dev   # http://localhost:8080
```

## Layout

- `src/routes/` — course home, `learn.$moduleId`, labs, compare, glossary
- `src/components/labs/` — atom lab and fission lab
- `src/components/energy-charts.tsx` — binding-energy and decay charts

Exported from a Grok App Builder project.
