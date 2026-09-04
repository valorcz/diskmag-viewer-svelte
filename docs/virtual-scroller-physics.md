# Virtual Scroller & Physics Engine

## The Challenge

Standard web browsers render entire documents in the DOM. In long-form diskmag articles containing thousands of lines of text, tables, and embedded media, rendering the full DOM degrades frame rates, increases memory consumption, and impairs smooth kinetic scrolling.

`diskmag-svelte` employs a custom two-tier virtualization and physics engine:

1. **Virtual Scroller** (`src/lib/virtual.svelte.ts`): Chunk-based DOM windowing.
2. **Physics Engine** (`src/lib/physics.svelte.ts`): Damped harmonic spring physics.

---

## 1. Chunk-Based Virtualization

### Splitting Strategy

Instead of splitting text arbitrarily by lines or characters (which breaks HTML tags, tables, and code blocks), the markdown parser breaks content at `<h1>` and `<h2>` boundaries:

```typescript
const content = html.split(/(?=<h[1-2])/g);
content.push('<div class="end-marker">END OF LINE</div>');
```

Each chunk represents a complete semantic article section.

### Height Estimation & Refinement

Before a chunk is mounted, its height is estimated based on text character volume:

```typescript
estimateChunkHeight(html: string): number {
    const textLength = html.replace(/<[^>]*>/g, "").length;
    return Math.max(160, Math.min(1800, textLength * 0.9));
}
```

When a chunk enters the viewport, a single shared `ResizeObserver` in `TextViewer.svelte` measures the exact rendered height:

```typescript
scroller.updateHeight(id, entry.contentRect.height);
```

Heights are cached in an internal offset map, ensuring zero layout shift.

### Visible Window Calculation

The engine queries visible chunks using binary search across accumulated chunk offsets:

```typescript
getVisible(scrollY: number, viewportHeight: number, buffer = 800)
```

A generous 800px buffer above and below the viewport ensures completely seamless scrolling with no pop-in.

---

## 2. Physics & Momentum Engine

### Coordinate Space & Clamping

The current scroll position is tracked as a negative Y coordinate (`y <= 0`). The maximum negative scroll bound is calculated as:

```typescript
get maxScroll(): number {
    if (this.viewport <= 0) return 0;
    const topPadding = this.viewport * 0.15;       // 15vh top margin
    const bottomClearance = 140;                  // Status bar clearance
    const scrollPastEnd = this.viewport * 0.3;     // 30vh breathing room
    const total = this.height + topPadding + bottomClearance + scrollPastEnd;
    return -Math.max(0, total - this.viewport);
}
```

### Damped Harmonic Motion

Every animation frame, spring forces and friction are computed:

```typescript
const PHYSICS = {
	ACCEL: 1.8,
	FRICTION: 0.91,
	SPRING: 0.12,
	DAMPING: 0.76,
	MAX_VEL: 65
};
```

- Within bounds: `velocity *= PHYSICS.FRICTION`
- Beyond bounds (rubber-banding): `velocity += (bound - y) * PHYSICS.SPRING; velocity *= PHYSICS.DAMPING`
- Micro-movements (< 0.08px/s) are halted to preserve CPU cycles when idle.

### Multi-Input Normalization

- **Mouse Wheel**: Normalized across `deltaMode` (Pixels, Lines, Pages).
- **Touch / Pointer Drag**: Direct tracking with momentum transfer on release.
- **Keyboard**: Smooth directional impulses for <kbd>↑</kbd>/<kbd>↓</kbd>, <kbd>J</kbd>/<kbd>K</kbd>, <kbd>PgUp</kbd>/<kbd>PgDn</kbd>, and <kbd>Space</kbd>.
- **Scroll Track Scrubbing**: Clicking or dragging the right rail smoothly jumps to proportional offsets.
