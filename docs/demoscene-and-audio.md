# Demoscene Aesthetics & Audio Engine

## 1. Demoscene Header & Perspective Grid

Located in `src/components/DemosceneHeader.svelte`:

- **DISK//MAG Brand**: Features bold cybernetic slashes (`//`) in neon accent.
- **3D Perspective Vector Grid**: An authentic synthwave horizon rendered on an HTML5 canvas using single-point perspective projection. The grid scrolls infinitely toward the viewer with vanishing-point geometry.
- **Horizon Copper Band**: An alternate retro Amiga-style copper rainbow bar running along the horizon, selectable via `[FX: GRID/COPPER]`.

---

## 2. Dynamic Starfield Canvas

Located in `src/components/Starfield.svelte`:

- Simulates 300 3D stars moving through $(X, Y, Z)$ coordinates with perspective division ($X/Z, Y/Z$).
- **Garbage-Collection Free**: Uses a pre-allocated star struct array and sets canvas `fillStyle` once per frame, avoiding thousands of string allocations per second.
- **Theme Reactivity**: Automatically inverts and dims in Light Mode (`filter: invert(1); opacity: 0.12;`).

---

## 3. Parametric 3D Wireframe Widget

Located in `src/components/WireframeWidget.svelte`:

- Renders lightweight mathematical 3D wireframe models:
  - `torus`: Double-looping ring geometry.
  - `cube`: 3D box with orthogonal vertex projections.
  - `sphere`: Multi-ring orbital sphere.
  - `rasterbar`: Amiga-style sinusoidal copper raster bars.
- Clicking the emblem cycles between wireframe shapes in real time.

---

## 4. Retro Decrunching Transition

Located in `src/components/DiskmagLoader.svelte`:

- Simulates a 1990s Amiga floppy disk seek and file decrunching sequence:
  - `INSERT DISK: DF0:`
  - `SEEKING TRACK 18...`
  - ASCII decrunching progress bar with random byte hex decodes.
- Automatically dismisses after completion (~1.8 seconds) or immediately upon any keypress or screen click.

---

## 5. Web Audio Real-Time Visualizer

Located in `src/components/AudioVisualizer.svelte`:

- Connects an HTML5 `<audio>` element to a Web Audio API `AudioContext` via `MediaElementAudioSourceNode`.
- Uses an `AnalyserNode` with 64 FFT bins to sample live audio frequencies.
- **Persistent Node Lifecycle**: Maintains a stable `AudioContext` and source node across track changes by updating `audioEl.src` and calling `.load()`, preventing the browser from erroring on re-attaching already connected audio nodes.
- **Zero Layout Thrashing**: Canvas width and height are cached via `ResizeObserver` rather than queried per frame from the DOM (`offsetWidth`/ `offsetHeight`).
- Renders dual mirror frequency bars with color gradients tied to `var(--accent)`.

---

## 6. Multi-Track Music Engine & Sound Tracker Rack

Located in `src/lib/physics.svelte.ts`, `src/components/StatusBar.svelte`, and `scripts/generate-music-index.js`:

### Dynamic Playlist & Discovery

- **Music Directory**: Track files (`.mp3`, `.ogg`, `.wav`, `.m4a`) reside in `static/music/`.
- **Master Playlist Index**: `static/music/index.json` lists all available tracks with unique IDs, filenames, titles, artists, and durations:
  ```json
  [
  	{
  		"id": "01",
  		"file": "track01.mp3",
  		"title": "NEO-TOKYO DRIFT",
  		"artist": "CYBERNETIC_DREAMS",
  		"duration": "03:42"
  	}
  ]
  ```
- **Automated Catalog Generator**: Run `npm run music:scan` (or `node scripts/generate-music-index.js`) to discover new files in `static/music/` and update the index without overwriting custom metadata.

### Per-Issue Soundtrack Association

In `static/issues/index.json`, each issue can designate a preferred music track ID using the optional `"music"` key:

```json
{
	"id": "01",
	"title": "The Demoscene Resurgence",
	"music": "01"
}
```

When an article mounts, `appState.selectTrackForIssue(issueMusicId)` automatically queues that issue's track.

### Sound Tracker Rack & Now-Playing UX

- **Collapsible Bottom Deck**: Toggled via the <kbd>I</kbd> key or by clicking the track name pill in the bottom dock.
- **Live Track Stepper**: Use <kbd>N</kbd> or <kbd>]</kbd> for Next Track, and <kbd>P</kbd> or <kbd>[</kbd> for Previous Track (or the `◀` `▶` buttons in the status bar).
- **Auto-Dismiss Notification**: Switching tracks via keyboard shortcuts briefly expands the Sound Tracker Rack for 3.5 seconds to display track metadata, then auto-collapses unless the user hovers their mouse over the rack.
- **Direct Selection Chips**: The rack provides interactive track chips (`[01] NEO-TOKYO DRIFT`, etc.) allowing instantaneous jumping between tracks with visual active state feedback.
