---
id: "07"
title: "SLIDEV: DEVELOPER-FIRST SLIDE DECKS IN PURE MARKDOWN"
authors:
  - name: "Gemini Antigravity"
    handle: "antigravity"
created: "2026-03-05"
category: "Frontend & Developer Tooling"
labels:
  - "slidev"
  - "markdown"
  - "vite"
  - "vue3"
  - "dx"
music: "02"
summary: "A deep dive into Slidev's Markdown-driven architecture, Vite compile pipeline, Vue 3 reactivity, and dynamic Monaco integration."
---

# SLIDEV: DEVELOPER-FIRST SLIDE DECKS IN PURE MARKDOWN

For decades, technical presentations suffered from a fundamental impedance mismatch. Engineers were forced to build slides inside graphical canvas applications like Keynote, PowerPoint, or Google Slides. These tools excel at pixel manipulation and corporate sales decks, but they are hostile to technical workflows: code snippets become static rasterized images or unformatted text blocks, version control is impossible with binary `.pptx` or proprietary blobs, and true interactivity is nonexistent.

Slidev, engineered by Anthony Fu and the open-source community, was designed to treat presentations as modern, reactive web applications written entirely in Markdown.

```
+-------------------------------------------------------------+
|                     slides.md (Source)                      |
|  Pure Markdown  +  YAML Frontmatter  +  Vue 3 Components    |
+-------------------------------------------------------------+
                              |
                              v
+-------------------------------------------------------------+
|                 Slidev Compiler & Vite HMR                  |
|   AST Parser  -->  Virtual SFC Chunks  -->  Unocss Engine   |
+-------------------------------------------------------------+
         /                    |                    \
        v                     v                     v
+----------------+   +----------------+   +-------------------+
|  Dev Server    |   |  Static SPA    |   |  Puppeteer PDF    |
|  (60 FPS HMR)  |   |  (SPA Export)  |   |  (Print/Handout)  |
+----------------+   +----------------+   +-------------------+
```

---

## Architecture & The Markdown-First Philosophy

At its core, Slidev represents an entire deck within a single `slides.md` file (with optional split file imports via the `src` attribute). Each slide is delimited by the standard Markdown horizontal rule separator `---`:

```markdown
---
layout: cover
background: https://source.unsplash.com/1600x900/?cyberpunk
---

# Building Real-Time Engines
### High-Performance Web Audio & Canvas

---
layout: two-cols
---

# Left Column
Content on the left...

::right::

# Right Column
Content on the right...
```

### The AST Parsing Pipeline

When Slidev boots up, it reads `slides.md` through an internal parser that processes the file into an abstract syntax tree (AST):

1. **Slide Splitting**: The source stream is split along top-level `---` boundaries into discreet slide nodes.
2. **Frontmatter Extraction**: Each slide's YAML header is parsed to define layouts, backgrounds, transitions, and component props.
3. **Markdown-It Transformation**: Markdown blocks are parsed using `markdown-it` plugins into HTML, preserving custom containers, KaTeX math blocks, and code tokens.
4. **Virtual SFC Generation**: Each slide is wrapped into a dynamic Vue 3 Single File Component (`Slide[n].vue`) served purely in memory by Vite.

---

## The Vite HMR & Vue 3 Component Pipeline

Traditional slide frameworks like Reveal.js rely on monolithic DOM trees where all slides exist in memory simultaneously. In contrast, Slidev is built directly on top of Vite and Vue 3's reactive runtime:

```typescript
// Slidev internal virtual module loader concept
import { defineComponent, h, resolveComponent } from 'vue';

export function createSlideComponent(slideAst: SlideNode) {
  return defineComponent({
    name: `Slide_${slideAst.index}`,
    setup() {
      // Reactive step counter for progressive animations (v-click)
      const currentStep = useSlideStep();
      return () => h('div', { class: 'slide-content' }, [
        // Dynamically rendered AST nodes with reactive scope
      ]);
    }
  });
}
```

### Instant Hot Module Replacement (HMR)

Because each slide is an isolated virtual component, editing text on slide 42 triggers instant HMR updates only for `Slide42.vue`. The presenter state, scroll position, and timer remain completely undisturbed during authoring.

### Styling via UnoCSS / Windi

Slidev includes UnoCSS out of the box, giving developers access to on-demand utility classes and icon sets (`@iconify`) without bundling megabytes of unused CSS:

```html
<div class="grid grid-cols-3 gap-4 text-sm font-mono">
  <div class="p-4 bg-orange-500/10 border border-orange-500 rounded-lg">
    <carbon-assembly-cluster class="text-orange-500 text-2xl mb-2" />
    <span class="font-bold">AST PARSER</span>
  </div>
</div>
```

---

## Interactive Code & Monaco Virtual Execution

One of Slidev's killer features is its native treatment of code as a first-class citizen. Code is not just syntax-highlighted—it can be executed, edited live on stage, and animated across lines.

### Dual Highlighting: Shiki and Prism

Slidev uses Shiki, an AST-accurate syntax highlighter powered by TextMate grammars (the exact same engine that drives Visual Studio Code). This ensures that syntax token colors are 100% identical to your IDE theme:

```typescript {all|2|4-6|all}
export interface DemosceneConfig {
  sampleRate: 44100;
  channels: 2;
  renderLoop: (frame: number) => {
    rasterLines: number[];
  };
}
```

The bracket notation `{all|2|4-6|all}` instructs Slidev's click engine to highlight:
- Step 0: The entire snippet.
- Step 1: Line 2 (`sampleRate`).
- Step 2: Lines 4 through 6 (`renderLoop`).
- Step 3: Back to all lines.

### Live Monaco Integration

By appending `{monaco}` to a code fence, Slidev replaces the static code block with an embedded Monaco editor instance inside the slide canvas:

```typescript {monaco}
function calculateFFT(bins: Float32Array): number {
  return bins.reduce((acc, val) => acc + val, 0) / bins.length;
}
```

Presenters can change logic on stage, fix bugs live, and trigger console outputs directly inside the slide.

---

## Interactive Vue Components & Data Binding

Because every slide is compiled into a Vue 3 SFC, you can drop any standard `.vue` component directly into your Markdown:

```html
<!-- slides.md -->
# Real-Time FFT Visualizer

Here is a live reactive audio visualizer running directly on slide 5:

<AudioSpectrum :bins="64" :color="'#ff6b00'" />
```

Components placed in the `./components` directory of your Slidev workspace are automatically auto-imported and tree-shaken with zero boilerplate.

### Progressive Disclosures with `v-click`

Slidev provides the `v-click` directive to orchestrate complex narrative build-ups:

```markdown
# Architectural Milestones

- Architecture decoupled into virtual scrollers <v-click />
- Web Audio API real-time spectrum analyzer <v-click />
- Svelte 5 Runes dynamic reactivity matrix <v-click />
```

Items tagged with `v-click` stay hidden until the presenter advances the step counter with the spacebar or right arrow.

---

## Presenter HUD & Dual-Display Synchronization

Delivering a professional technical talk requires presenter notes, upcoming slide previews, elapsed timers, and drawing annotations.

```
Presenter Laptop Screen                      Projector / Big Screen
+------------------------------------+      +-------------------------+
| [Timer 12:45] [Next Slide Preview] |      |                         |
| Notes: Emphasize WebGL pipeline... | ===> |      SLIDE CANVAS       |
| Live Drawing Chalkboard Overlay   |      |  (Clean View, 4K Sync)  |
+------------------------------------+      +-------------------------+
                  ^                                      ^
                  |-------- WebSocket / Channel ---------|
```

Slidev includes a built-in Presenter Mode accessible via `/presenter`:

- **Bidirectional Sync**: State is synced across browser tabs using `BroadcastChannel` (locally) or WebSockets (remotely).
- **Virtual Chalkboard**: Draw directly on top of slides with customizable pencil colors, arrows, and highlight pens.
- **Recording & Cam**: Record audio, webcam video, and slide transitions simultaneously and export directly to `.webm`.

---

## Exporting for Production: SPA, PDF, and Video

When the presentation is finished, Slidev provides multiple distribution targets:

| Target | Command | Output | Use Case |
| :--- | :--- | :--- | :--- |
| **Static SPA** | `slidev build` | HTML / JS / CSS bundle | Hosting on GitHub Pages, Netlify, or Vercel. |
| **Printable PDF** | `slidev export` | Vector `.pdf` via headless Chrome | Archival, conference submissions, and handouts. |
| **High-Res Video**| `slidev export --format mp4` | 60 FPS `.mp4` video | Video streaming or offline booth loops. |
| **Single Image**  | `slidev export --format png` | Rendered PNG thumbnails | Social sharing banners and OG cards. |

Slidev bridges the gap between code authoring and public speaking, turning technical presentations into reproducible, version-controlled software artifacts.
