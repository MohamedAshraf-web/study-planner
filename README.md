# Study Planner — مخطط المذاكرة

**Live demo:** https://mohamedashraf-web.github.io/study-planner/

An Arabic-first focus timer and task list for studying. Pick a task, start a focus session, and the app tracks the sessions you finish today. Everything is saved in the browser, so a reload loses nothing.

![Screenshot](./screenshot.png)

## What this project demonstrates

**Interaction and state.** Three session lengths (25 / 45 / 5 minutes), start, pause, resume and reset. The countdown is driven by a timestamp (`Date.now()` + remaining seconds) and corrected on every tick, so a throttled background tab doesn't make the timer drift.

**State that survives a reload.** Tasks, per-task session counts and today's total go through `useLocalState`, a small hook in `src/useLocalState.ts` that wraps `localStorage` with lazy initialisation, a JSON fallback and a save status the UI shows. Today's count resets by date instead of by a stored flag.

**Real derived UI.** The progress ring is an SVG circle driven by `stroke-dasharray` / `stroke-dashoffset`. The stats row is computed from state, not duplicated. A finished session increments the count only for a focus session, not for a break.

**Arabic numerals and Arabic-first layout.** Times, counts and dates are formatted with `Intl.NumberFormat('ar-EG')`, and the date key comes from `Intl.DateTimeFormat` in `Africa/Cairo`, so "today" means the user's today.

## Features

- Focus / long focus / break modes
- Add, complete, delete tasks; choose the active task; session count per task
- Today's sessions and approximate minutes, plus completed tasks
- Full keyboard support: `Enter` adds a task, checkboxes are real buttons with `role="checkbox"` and `aria-checked`
- 44px targets, visible focus rings, `aria-live` status messages

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
```

Node 18 or newer. No backend: storage is `localStorage` on the device.

## Structure

```
src/main.tsx          mount the app
src/App.tsx           timer, tasks, stats
src/useLocalState.ts  localStorage-backed state hook
src/style.css         all styles
```
