<script lang="ts">
    import { page } from '$app/stores';
    import { goto } from '$app/navigation';
    import { base } from '$app/paths'; // IMPORT THIS
    import { onMount, onDestroy } from 'svelte';
    import { marked } from 'marked';
    import { appState } from '$lib/physics.svelte';

    // ... component imports (TextViewer, StatusBar, etc.) ...
    import TextViewer from '$components/TextViewer.svelte';
    import StatusBar from '$components/StatusBar.svelte';
    import TocOverlay from '$components/TocOverlay.svelte';

    let content = $state<string[]>([]);
    let tocItems = $state<any[]>([]);
    let viewer: any;
    let audioEl = $state<HTMLAudioElement>();
    let frameId: number;

    // Helper to join base + path cleanly
    const resolvePath = (path: string) => {
        const cleanPath = path.startsWith('/') ? path.slice(1) : path;
        return `${base}/${cleanPath}`;
    };

    async function loadContent(id: string) {
        try {
            // FIX: Use base for index fetch
            const idxRes = await fetch(`${base}/issues/index.json`);
            const issues = await idxRes.json();
            const issueData = issues.find((i: any) => i.id === id);

            if (!issueData) throw new Error("Issue ID not found");

            // FIX: Use helper to resolve markdown path
            const fullPath = resolvePath(issueData.file);
            const res = await fetch(fullPath);
            
            if (!res.ok) throw new Error(`File not found: ${fullPath}`);
            const text = await res.text();
            
            /* ... parsing logic (marked) remains same ... */
            const html = await marked.parse(text);
            content = html.split(/(?=<h[1-2])/g);
            tocItems = content.map((h, i) => {
                const m = h.match(/^<(h[1-2]).*?>(.*?)<\/\1>/i);
                return m ? { text: m[2].replace(/<[^>]+>/g,''), id: i } : null;
            }).filter(Boolean);

            /* ... physics reset logic remains same ... */
            appState.y = 0;
            appState.velocity = 0;
            appState.isPlaying = true;
            appState.audioActive = true;

        } catch (e) {
            console.error(e);
            // FIX: Go to base URL on error
            goto(`${base}/`);
        }
    }

    onMount(() => {
        /* ... physics loop remains same ... */
        const loop = () => {
            if (appState.isPlaying) appState.update();
            frameId = requestAnimationFrame(loop);
        };
        loop();
        
        loadContent($page.params.id);
    });

    /* ... onDestroy and $effect remain same ... */
    onDestroy(() => {
        if (typeof window !== 'undefined' && frameId) cancelAnimationFrame(frameId);
        appState.isPlaying = false;
    });

    $effect(() => {
        if (!audioEl) return;
        appState.audioActive ? audioEl.play().catch(()=>{}) : audioEl.pause();
    });

    function handleKey(e: KeyboardEvent) {
        // FIX: Go to base URL on Backspace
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
    
    <audio bind:this={audioEl} src="{base}/music01.mp3" loop crossorigin="anonymous"></audio>
</div>

<style>
    .reader-container { width: 100%; height: 100%; touch-action: none; }
</style>
