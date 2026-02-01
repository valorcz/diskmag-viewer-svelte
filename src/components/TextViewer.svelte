<script lang="ts">
    import { appState } from '$lib/physics.svelte';
    import { VirtualScroller } from '$lib/virtual.svelte';
    import WireframeWidget from '$components/WireframeWidget.svelte'; // Import the widget

    let { chunks, onReady } = $props();
    const scroller = new VirtualScroller();

    $effect(() => { 
        scroller.setChunks(chunks); 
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
                {#if chunk.html.includes('<h1')}
                    <div class="title-wrapper">
                        <WireframeWidget />
                        <div class="chunk-content">{@html chunk.html}</div>
                    </div>
                {:else}
                    {@html chunk.html}
                {/if}
            </div>
        {/each}
    </div>
</div>

<style>
    #content { position: relative; width: 100%; will-change: transform; }
    
    /* Layout for the H1 chunks */
    .title-wrapper {
        display: flex;
        align-items: center; /* Aligns cube with text center */
        justify-content: flex-start;
    }
    
    /* Ensure text takes remaining space */
    .chunk-content {
        flex: 1;
    }

    /* Mobile tweak: stack them on very small screens */
    @media (max-width: 600px) {
        .title-wrapper { flex-direction: column; align-items: flex-start; }
        :global(.scene) { margin-bottom: 1rem; }
    }
</style>
