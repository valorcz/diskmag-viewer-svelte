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

                {:else if chunk.html.includes('class="end-marker"')}
                    <div class="title-wrapper footer-chunk">
                        <WireframeWidget />
                        <div class="chunk-content end-text">
                            // END OF TRANSMISSION //
                        </div>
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
    
    .title-wrapper {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        /* Ensure cube has space */
        gap: 2rem; 
    }
    .chunk-content { flex: 1; }

    /* FOOTER STYLES */
    .footer-chunk {
        /* 1/3 Viewport Height */
        min-height: 33vh; 
        align-items: flex-start; /* Align cube to top of footer area */
        padding-top: 2rem;
        opacity: 0.5; /* Slightly dimmed */
    }
    .end-text {
        font-family: monospace;
        font-size: 1.2rem;
        color: var(--accent);
        letter-spacing: 0.2em;
        margin-top: 1rem; /* Align text with cube visual center */
    }

    /* Mobile Tweak */
    @media (max-width: 600px) {
        .title-wrapper { flex-direction: column; align-items: flex-start; gap: 1rem; }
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
        pointer-events: none;
    }
</style>
