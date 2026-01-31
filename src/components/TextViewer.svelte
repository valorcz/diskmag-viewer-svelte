<script lang="ts">
    import { appState } from '$lib/physics.svelte';
    import { VirtualScroller } from '$lib/virtual.svelte';
    import { onMount } from 'svelte';

    let { chunks, onReady } = $props(); // Added onReady callback
    const scroller = new VirtualScroller();

    $effect(() => { 
        scroller.setChunks(chunks); 
        // Notify parent that chunks are loaded so we can build ToC
        if (chunks.length > 0) onReady(scroller);
    });

    $effect(() => { 
        const { totalHeight } = scroller.getVisible(appState.y, appState.viewport);
        appState.height = totalHeight;
    });

    function measure(node: HTMLElement, id: number) {
        const obs = new ResizeObserver(e => scroller.updateHeight(id, e[0].contentRect.height));
        obs.observe(node);
        return { destroy: () => obs.disconnect() };
    }

    // Export helper for parent
    export function getOffset(id: number) {
        return scroller.chunks[id]?.y || 0;
    }
</script>

<div id="scroll-container">
    <div id="content" style:transform="translateY({appState.y.toFixed(1)}px)">
        {#each scroller.getVisible(appState.y, appState.viewport).items as chunk (chunk.id)}
            <div 
                class="content-chunk"
                style:position="absolute"
                style:top="{chunk.y}px"
                style:width="100%"
                use:measure={chunk.id}
            >
                {@html chunk.html}
            </div>
        {/each}
    </div>
</div>