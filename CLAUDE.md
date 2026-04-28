# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install       # Install dependencies
npm run dev       # Start dev server at http://localhost:3000 (auto-opens browser)
npm run build     # Production build to build/ directory
```

No test or lint scripts are configured.

## Architecture

This is a React 18 + TypeScript + Vite web game. The entire game logic lives in a single component.

**Entry chain:** `index.html` → `src/main.tsx` → `src/App.tsx`

**`src/App.tsx`** is the only file with game logic (~193 lines). It manages:
- Game state: array of 3 treasure boxes, score, `gameEnded` flag
- Random treasure placement: one box contains treasure, others contain skeletons
- Scoring: +$100 for treasure, -$50 for skeleton
- Win/loss condition: game ends when treasure is found OR all boxes opened
- Animations via `motion/react` (Framer Motion fork) — 3D rotations, scaling, bounce effects

**Assets available but not wired up:**
- `src/audios/chest_open.mp3` and `chest_open_with_evil_laugh.mp3` — imported but no playback code exists
- `src/assets/key.png` — available for cursor customization

**`src/components/ui/`** — Full Shadcn/ui component library (50+ components). These are scaffolded but largely unused by the game itself; available to use freely for UI enhancements.

**Styling:** Tailwind CSS v4 (utility classes in `src/index.css`). Design tokens and light/dark theme variables are in `src/styles/globals.css`. The `@` path alias resolves to `./src/`.

**Vite config** (`vite.config.ts`) defines 50+ path aliases for Radix UI, motion, recharts, etc. — these exist to support the Shadcn/ui component library.
