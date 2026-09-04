// src/lib/virtual.svelte.ts
export interface Chunk {
	id: number;
	html: string;
	h: number; // height (estimated initially, measured after render)
	y: number; // offset from content top
	measured: boolean;
}

/**
 * Estimates initial chunk height before DOM measurement based on HTML/content length.
 * At standard editorial styling (740px width, 1.1rem serif font), ~0.4px per char + headings/padding.
 */
function estimateChunkHeight(html: string): number {
	if (html.includes('class="end-marker"')) {
		return 280;
	}
	const charCount = html.length;
	// Base padding for sections with headings + estimated line heights
	return Math.max(260, Math.min(4000, Math.round(charCount * 0.38)));
}

export class VirtualScroller {
	chunks = $state<Chunk[]>([]);
	totalHeight = $state(0);

	// Load raw HTML chunks with realistic height estimates
	setChunks(htmlStrings: string[]) {
		let currentY = 0;
		const newChunks: Chunk[] = [];

		for (let id = 0; id < htmlStrings.length; id++) {
			const html = htmlStrings[id];
			const h = estimateChunkHeight(html);
			newChunks.push({
				id,
				html,
				h,
				y: currentY,
				measured: false
			});
			currentY += h;
		}

		this.chunks = newChunks;
		this.totalHeight = currentY;
	}

	// Update specific chunk height (from ResizeObserver)
	updateHeight(id: number, height: number) {
		const chunk = this.chunks[id];
		const roundedHeight = Math.round(height);

		// Ignore minor sub-pixel jitter or identical height
		if (chunk && (!chunk.measured || Math.abs(chunk.h - roundedHeight) >= 2)) {
			chunk.h = roundedHeight;
			chunk.measured = true;
			this.recalcOffsets();
		}
	}

	// Recalculate all chunk offsets and total height
	private recalcOffsets() {
		let currentY = 0;
		for (const chunk of this.chunks) {
			chunk.y = currentY;
			currentY += chunk.h;
		}
		this.totalHeight = currentY;
	}

	// Get visible items for a given scroll position
	getVisible(scrollY: number, viewportH: number) {
		if (this.chunks.length === 0) {
			return { items: [], totalHeight: 0 };
		}

		// When scrolled down, scrollY is negative. Offset from top is -scrollY.
		// During top overscroll (scrollY > 0), offset is clamped to 0.
		const scrollOffset = Math.max(0, -scrollY);
		const buffer = Math.max(viewportH * 0.8, 600); // 80% screen buffer for smooth scrolling

		const items = this.chunks.filter(
			(c) => c.y + c.h > scrollOffset - buffer && c.y < scrollOffset + viewportH + buffer
		);

		// Fallback: if during a big jump no chunks matched, pick the closest chunk so DOM never empties
		if (items.length === 0 && this.chunks.length > 0) {
			let closest = this.chunks[0];
			let minDiff = Math.abs(closest.y - scrollOffset);
			for (let i = 1; i < this.chunks.length; i++) {
				const diff = Math.abs(this.chunks[i].y - scrollOffset);
				if (diff < minDiff) {
					minDiff = diff;
					closest = this.chunks[i];
				}
			}
			items.push(closest);
		}

		return {
			items,
			totalHeight: this.totalHeight
		};
	}

	getOffset(id: number): number {
		return this.chunks[id]?.y ?? 0;
	}
}
