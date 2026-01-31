// src/lib/virtual.svelte.ts
export interface Chunk {
    id: number;
    html: string;
    h: number; // height
    y: number; // offset
}

export class VirtualScroller {
    chunks = $state<Chunk[]>([]);
    
    // Load raw HTML chunks
    setChunks(htmlStrings: string[]) {
        this.chunks = htmlStrings.map((html, id) => ({ id, html, h: 0, y: 0 }));
    }

    // Update specific chunk height (from ResizeObserver)
    updateHeight(id: number, height: number) {
        if (this.chunks[id] && this.chunks[id].h !== height) {
            this.chunks[id].h = height;
            this.recalcOffsets();
        }
    }

    // Recalculate all positions (Fixes the overlap bug)
    private recalcOffsets() {
        let currentY = 0;
        for (const chunk of this.chunks) {
            chunk.y = currentY;
            currentY += chunk.h;
        }
    }

    // Get visible items for a given scroll position
    getVisible(scrollY: number, viewportH: number) {
        const absY = Math.abs(scrollY);
        const buffer = viewportH * 0.5; // 50% screen buffer
        
        return {
            items: this.chunks.filter(c => 
                (c.y + c.h > absY - buffer) && 
                (c.y < absY + viewportH + buffer)
            ),
            totalHeight: this.chunks.reduce((sum, c) => sum + c.h, 0)
        };
    }
}