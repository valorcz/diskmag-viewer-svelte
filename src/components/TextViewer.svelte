<script lang="ts">
    import { appState } from '$lib/physics.svelte';
    import { VirtualScroller } from '$lib/virtual.svelte';
    import WireframeWidget from '$components/WireframeWidget.svelte';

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

<div id="scroll-container" class:debug-mode={appState.config.debug}>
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

                {#if appState.config.debug}
                    <div class="debug-overlay">
                        <span>ID: {chunk.id}</span>
                        <span>Y: {chunk.y.toFixed(0)}</span>
                        <span>H: {chunk.h.toFixed(0)}</span>
                    </div>
                {/if}
            </div>
        {/each}
    </div>
</div>

<style>
    #content { position: relative; width: 100%; will-change: transform; }
    
    /* Title Layout */
    .title-wrapper {
        display: flex;
        align-items: center;
        justify-content: flex-start;
    }
    .chunk-content { flex: 1; }

    /* Mobile Tweak */
    @media (max-width: 600px) {
        .title-wrapper { flex-direction: column; align-items: flex-start; }
        :global(.scene) { margin-bottom: 1rem; }
    }

    /* Debug Styles */
    .debug-mode .content-chunk {
        outline: 1px dashed red;
        background: rgba(255, 0, 0, 0.05);
    }
    .debug-overlay {
        position: absolute; top: 0; right: 0;
        background: red; color: white;
        font-family: monospace; font-size: 10px;
        padding: 2px 4px; z-index: 100;
        pointer-events: none; display: flex; gap: 8px;
    }
</style>
