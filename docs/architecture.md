# Architecture Overview

## Introduction

`diskmag-svelte` is a modern reinterpretation of the classic 1990s demoscene disk magazine (diskmag) built on **SvelteKit 2** and **Svelte 5 Runes**. It fuses retro visual atmosphere (synthwave vector horizon, starfield, floppy disk decrunching sequence, Web Audio frequency analyzer) with contemporary high-end editorial typography inspired by publications like _The Verge_.

---

## Directory Structure

```text
diskmag-svelte/
├── docs/                     # Technical architecture and authoring documentation
├── static/
│   ├── config.json           # Runtime configuration (visualizers, theme, accent color)
│   ├── music01.mp3           # Ambient background chiptune/audio track
│   └── issues/
│       ├── index.json        # Master catalogue of available diskmag issues
│       ├── issue01.md        # Article content files (GitHub Flavored Markdown)
│       └── ...
├── src/
│   ├── app.css               # Global editorial styling, GFM rules, dark/light themes
│   ├── app.html              # HTML shell
│   ├── components/
│   │   ├── AudioVisualizer.svelte   # Web Audio FFT frequency visualizer
│   │   ├── DemosceneHeader.svelte   # DISK//MAG logo with 3D vector grid shader
│   │   ├── DiskmagLoader.svelte     # Amiga/PC floppy seek decrunching sequence
│   │   ├── Starfield.svelte         # 3D starfield canvas background
│   │   ├── StatusBar.svelte         # Bottom cybernetic control dock
│   │   ├── TextViewer.svelte        # Virtualized article DOM renderer
│   │   ├── TocOverlay.svelte        # Slide-out Table of Contents HUD drawer
│   │   └── WireframeWidget.svelte   # Parametric 3D wireframe shapes (torus, cube, sphere)
│   ├── lib/
│   │   ├── state/
│   │   │   ├── theme.svelte.ts      # Theme mode ('dark'|'light'), WCAG AA calibrated accents, duotone
│   │   │   ├── audio.svelte.ts      # Chiptune playlist, track indexing, playback controls
│   │   │   ├── scroll.svelte.ts     # Damped harmonic spring physics, momentum, velocity
│   │   │   ├── config.svelte.ts     # Diskmag configuration loading & parsing
│   │   │   ├── ui.svelte.ts         # Overlay modal states (Help, Menu)
│   │   │   └── index.ts             # Unified facade & state exports
│   │   ├── physics.svelte.ts        # Backward-compatibility bridge
│   │   ├── virtual.svelte.ts        # Chunk-based virtual scroller engine
│   │   └── utils/
│   │       ├── color.ts             # WCAG contrast, luminance & duotone calculations
│   │       ├── fiction.ts           # Fiction dialogue typographic enhancement
│   │       ├── octicons.ts          # Primer Octicons monochrome vector mapper
│   │       └── url.ts               # Base path URL resolution helpers
│   └── routes/
│       ├── +layout.svelte           # Root layout: starfield, theme attribute, config loader
│       ├── +page.svelte             # Virtual drive home deck (issue selector)
│       ├── +page.ts                 # Home route data loader
│       └── issue/
│           └── [id]/
│               ├── +page.svelte     # Article reading route: scroller, track, ToC HUD
│               └── +page.ts         # Markdown loader, GFM emoji parser, route entries
```

---

## Svelte 5 Runes Architecture

The application is built entirely on Svelte 5 runes:

- `$state`: Reactive variables in components and state classes (`y`, `velocity`, `theme`, `selectedIndex`).
- `$derived` / `$derived.by`: Memoized calculations (`activeTocId`, `progressRatio`, `musicSrc`, `visibleData`).
- `$props`: Strict typed component inputs.
- `$effect`: Managed side-effects for audio playback, scroller synchronization, and ResizeObservers.

---

## Static Site Generation & Prerendering

The project uses `@sveltejs/adapter-static`. Every route is prerendered into standalone HTML and static assets:

1. In `src/routes/issue/[id]/+page.ts`, the `entries()` function imports `static/issues/index.json` directly.
2. During `npm run build`, SvelteKit crawls every issue ID in the index and builds static HTML files.
3. Subdirectory deployments are supported out of the box using the `BASE_PATH` environment variable (e.g. `BASE_PATH=/diskmag npm run build`).
