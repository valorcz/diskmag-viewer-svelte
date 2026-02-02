<script lang="ts">
    import { goto } from '$app/navigation';
    import { base } from '$app/paths';
    import { onMount, onDestroy } from 'svelte';
    import { appState } from '$lib/physics.svelte';

    import TextViewer from '$components/TextViewer.svelte';
    import StatusBar from '$components/StatusBar.svelte';
    import TocOverlay from '$components/TocOverlay.svelte';

    let { data } = $props();

    let content = $derived(data.content);
    let tocItems = $derived(data.tocItems);
    let articleTitle = $derived(data.title);

    let viewer: any;
    let audioEl = $state<HTMLAudioElement>();
    let frameId: number;

    // Show header when scrolled past 300px
    let showSticky = $derived(appState.y < -300);

    const musicSrc = $derived.by(() => {
        const url = appState.config.musicUrl;
        if (url.startsWith('http')) return url;
        const clean = url.startsWith('/') ? url.slice(1) : url;
        return `${base}/${clean}`;
    });

    onMount(() => {
        appState.y = 0;
        appState.velocity = 0;
        appState.isPlaying = true;
        appState.audioActive = true;

        const loop = () => {
            if (appState.isPlaying) appState.update();
            frameId = requestAnimationFrame(loop);
        };
        loop();
    });

    onDestroy(() => {
        if (typeof window !== 'undefined' && frameId) {
            cancelAnimationFrame(frameId);
        }
        appState.isPlaying = false;
    });

    $effect(() => {
        if (!audioEl) return;
        appState.audioActive ? audioEl.play().catch(()=>{}) : audioEl.pause();
    });

    function handleKey(e: KeyboardEvent) {
        if (['ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
        if (e.code === 'Backspace') goto(`${base}/`);
        if (e.code === 'Escape') appState.isMenuOpen = !appState.isMenuOpen;
        appState.keys.add(e.code);
    }
</script>

<svelte:window 
    onkeydown={handleKey} 
    onkeyup={e => appState.keys.delete(e.code)} 
/>

<div 
    class="reader-container"
    role="application"
    onpointerdown={e => appState.startDrag(e.clientY)}
    onpointermove={e => appState.drag(e.clientY)}
    onpointerup={() => appState.endDrag()}
    onpointercancel={() => appState.endDrag()}
>
    <div class="sticky-header" class:visible={showSticky}>
        <button class="back-btn" onclick={() => goto(`${base}/`)}>
            ← INDEX
        </button>
        <span class="sticky-title">{articleTitle}</span>
        <div class="spacer"></div>
    </div>

    <TextViewer bind:this={viewer} chunks={content} onReady={()=>{}} />

    <TocOverlay 
        items={tocItems} 
        onJump={(id) => {
            const offset = viewer.getOffset(id);
            appState.y = -offset;
            appState.isMenuOpen = false;
        }} 
    />
    
    <StatusBar audio={audioEl} />
    
    <audio bind:this={audioEl} src={musicSrc} loop crossorigin="anonymous"></audio>
</div>

<style>
    .reader-container { width: 100%; height: 100%; touch-action: none; }

    /* --- STICKY HEADER STYLES --- */
    .sticky-header {
        position: fixed; top: 0; left: 0; right: 0;
        height: 64px; /* Consistent with var(--bar-height) */
        
        /* THEME VARIABLES (Matches Status Bar) */
        background: var(--bar-bg);
        border-bottom: 1px solid var(--bar-border);
        color: var(--text-primary);
        
        /* GLASS EFFECT */
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        box-shadow: 0 5px 20px rgba(0,0,0,0.1);

        display: flex; align-items: center; justify-content: space-between;
        padding: 0 1.5rem;
        z-index: 5000;
        
        transform: translateY(-100%);
        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), 
                    background-color 0.5s, 
                    border-color 0.5s; /* Smooth theme transition */
        
        font-family: monospace;
    }

    .sticky-header.visible {
        transform: translateY(0);
    }

    .back-btn {
        background: none; 
        border: 1px solid var(--accent);
        color: var(--accent);
        padding: 0.4rem 0.8rem;
        font-family: inherit; 
        font-size: 0.8rem;
        cursor: pointer;
        transition: all 0.2s;
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    
    .back-btn:hover {
        background: var(--accent); 
        color: var(--bg-color); /* Invert text color on hover */
    }

    .sticky-title {
        font-weight: bold;
        text-transform: uppercase;
        font-size: 0.9rem;
        letter-spacing: 1px;
        opacity: 0.8;
    }
    
    .spacer { width: 90px; }
</style>
