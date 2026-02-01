<script lang="ts">
    import { goto } from '$app/navigation';
    import { base } from '$app/paths';
    import { onMount, onDestroy } from 'svelte';
    import { appState } from '$lib/physics.svelte';

    import TextViewer from '$components/TextViewer.svelte';
    import StatusBar from '$components/StatusBar.svelte';
    import TocOverlay from '$components/TocOverlay.svelte';

    // 1. Receive the pre-calculated data from +page.ts
    let { data } = $props();

    // 2. Derive state from the data
    let content = $derived(data.content);
    let tocItems = $derived(data.tocItems);

    let viewer: any;
    let audioEl = $state<HTMLAudioElement>();
    let frameId: number;

    // 3. Setup Physics & Audio (Browser Only)
    onMount(() => {
        // Reset Physics State
        appState.y = 0;
        appState.velocity = 0;
        appState.isPlaying = true;
        appState.audioActive = true;

        // Start Loop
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

    // Reactive Audio Handling
    $effect(() => {
        if (!audioEl) return;
        // Simple safe-check for play/pause
        appState.audioActive ? audioEl.play().catch(()=>{}) : audioEl.pause();
    });

    function handleKey(e: KeyboardEvent) {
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
    
    <audio 
        bind:this={audioEl} 
        src="{base}/music01.mp3" 
        loop 
        crossorigin="anonymous"
    ></audio>
</div>

<style>
    .reader-container { width: 100%; height: 100%; touch-action: none; }
</style>