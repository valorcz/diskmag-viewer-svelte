# DISK//MAG — Modern Demoscene Diskmag Viewer

> A retro-modern digital magazine reader built with **SvelteKit 2** and **Svelte 5 Runes**. Fusing the punchy editorial typography of publications like _The Verge_ with authentic 1990s demoscene aesthetics and a high-performance virtual scroller.

---

## Highlights & Features

- **The Verge-Inspired Editorial Typography**: Massive headlines, bold section kickers (`//`), pull quotes, technical subheadings, and optimal reading measures for deep-dive technical journalism.
- **Full GitHub Flavored Markdown & Emojis**: Complete support for GFM tables, task lists (`- [x]`), syntax-styled code blocks, keyboard badges (`<kbd>`), and ~1,900 emoji shortcodes (`:rocket:`, `:floppy_disk:`).
- **Chunk-Based Virtual Scroller**: Custom virtualization engine that splits articles at semantic headings, mounts only visible DOM chunks, and preserves 60 FPS scrolling for articles of arbitrary length.
- **Damped Spring Physics**: Natural kinetic momentum with normalized mouse wheel handling, touch swiping, keyboard navigation, and an interactive right scroll track with scrub-to-jump.
- **Authentic Demoscene Visuals**:
  - `DISK//MAG` header with an infinite 3D perspective synthwave vector grid.
  - Amiga-style floppy disk track seek and byte decrunching sequence (`DF0:`).
  - Dynamic 3D starfield canvas with zero garbage collection overhead.
  - Parametric 3D wireframe models (torus, cube, sphere, rasterbar).
- **Web Audio Real-Time Visualizer**: 64-bin FFT spectrum analyzer synchronized with the ambient chiptune track, free from per-frame layout thrashing.
- **Dynamic Table of Contents HUD**: Slide-out cybernetic drawer tracking the currently active reading section with instant jump-to capabilities.
- **Dual Theme System**: Carefully balanced **Dark Mode** (Cyberpunk Neon) and **Light Mode** (Warm Editorial Paper) with instant switching and `localStorage` persistence.
- **100% Static Prerendered**: Compiles to pure static HTML/JS via `@sveltejs/adapter-static` with zero server dependencies.

---

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/)

### Installation & Development

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Open browser at http://localhost:5173/
```

### Static Production Build

```bash
# Build static site for deployment
npm run build

# Preview static build locally
npm run preview
```

### Quality & Performance Auditing

```bash
# Audit article chunking, heading hierarchy, frontmatter, and styling
npm run lint:articles

# Parse article YAML frontmatter and compile issues catalog
npm run issues:scan

# Discover audio tracks in static/music/ and update music index
npm run music:scan

# TypeScript type check
npm run check

# Code formatting check
npm run lint
```

### Deploying to a Subdirectory (`BASE_PATH`)

To deploy to a custom root path (e.g. `https://example.com/diskmag/`):

```bash
# Unix / macOS
BASE_PATH=/diskmag npm run build

# Windows PowerShell
$env:BASE_PATH="/diskmag"; npm run build
```

---

## Navigation & Controls

| Input                                                      | Action                                                    |
| :--------------------------------------------------------- | :-------------------------------------------------------- |
| <kbd>↑</kbd> / <kbd>↓</kbd> or <kbd>J</kbd> / <kbd>K</kbd> | Smooth continuous vertical scroll                         |
| <kbd>PgUp</kbd> / <kbd>PgDn</kbd> or <kbd>Space</kbd>      | Page-at-a-time viewport jumps                             |
| <kbd>Mouse Wheel</kbd> / <kbd>Trackpad</kbd>               | Kinetic scrolling with spring boundary damping            |
| <kbd>Touch Drag</kbd>                                      | Natural momentum swipe scrolling                          |
| <kbd>Right Scroll Track</kbd>                              | Click or scrub thumb to jump to relative article depth    |
| <kbd>T</kbd> or <kbd>Esc</kbd>                             | Toggle slide-out Table of Contents HUD drawer             |
| <kbd>?</kbd> or <kbd>F1</kbd>                              | Toggle System Command Matrix & Help Manual modal          |
| <kbd>I</kbd>                                               | Toggle Sound Tracker Rack (Now Playing info & playlist)   |
| <kbd>N</kbd> / <kbd>]</kbd>                                | Next soundtrack in playlist (flashes track deck)          |
| <kbd>P</kbd> / <kbd>[</kbd>                                | Previous soundtrack in playlist (flashes track deck)      |
| <kbd>Backspace</kbd>                                       | Return to Virtual Drive Index menu                        |
| <kbd>[1-9]</kbd> (On Home Deck)                            | Quick-jump directly to issue number                       |
| <kbd>THEME</kbd> Dock Button                               | Toggle Dark (<kbd>☾</kbd>) and Light (<kbd>☼</kbd>) modes |
| <kbd>HELP</kbd> Dock Button                                | Open Command Matrix modal with full input reference       |
| <kbd>AUDIO</kbd> Dock Button                               | Toggle ambient background audio playback                  |

---

## Technical Documentation (`docs/`)

Deep dive into the architecture, authoring, and extension guides in the [`docs/`](docs/) directory:

- [**Architecture Overview**](docs/architecture.md): SvelteKit 2, Svelte 5 runes, component hierarchy, and static routing.
- [**Virtual Scroller & Physics Engine**](docs/virtual-scroller-physics.md): Chunk segmentation, height caching, spring damping math, and multi-input normalization.
- [**Demoscene Aesthetics & Audio Engine**](docs/demoscene-and-audio.md): Canvas starfield, perspective vector horizon, wireframe renderer, floppy decrunching sequence, and Web Audio API visualizer.
- [**Theming & Editorial Styling**](docs/theming-and-styling.md): The Verge-style editorial guidelines, full Markdown matrix, and dual-theme token system.
- [**Authoring & Adding Articles**](docs/adding-articles.md): Step-by-step guide to writing and publishing new issues in the magazine.
- [**Static Deployment & Subdirectories**](docs/deployment-and-base-path.md): Configuring `BASE_PATH`, previewing locally, and deployment recipes (GitHub Pages, Nginx, CDNs).

---

## License

Created for modern web demoscene enthusiasts and technical editorial writers. Open source under the MIT License.
