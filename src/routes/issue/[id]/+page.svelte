<script lang="ts">
    import { page } from '$app/stores';
    import { goto } from '$app/navigation';
    import { onMount, onDestroy } from 'svelte';
    import { marked } from 'marked';
    import { appState } from '$lib/physics.svelte';

    import TextViewer from '$components/TextViewer.svelte';
    import StatusBar from '$components/StatusBar.svelte';
    import TocOverlay from '$components/TocOverlay.svelte';

    let content = $state<string[]>([]);
    let tocItems = $state<any[]>([]);
    let viewer: any;
    let audioEl: HTMLAudioElement;
    let frameId: number;

    // Load content based on ID from URL
    async function loadContent(id: string) {
        try {
            // 1. Fetch index
            // FIX: Ensure this is absolute too
            const idxRes = await fetch('/issues/index.json'); 
            const issues = await idxRes.json();
            const issueData = issues.find((i: any) => i.id === id);

            if (!issueData) throw new Error("Issue ID not found");

            // 2. Fetch Markdown
            // FIX: Force absolute path by prepending '/' if missing
            const safePath = issueData.file.startsWith('/') 
                ? issueData.file 
                : '/' + issueData.file;

            const res = await fetch(safePath);
            if (!res.ok) throw new Error(`File not found: ${safePath}`);

            const text = await res.text();
	    const html = await marked.parse(text);
            
            content = html.split(/(?=<h[1-2])/g);
            tocItems = content.map((h, i) => {
                const m = h.match(/^<(h[1-2]).*?>(.*?)<\/\1>/i);
                return m ? { text: m[2].replace(/<[^>]+>/g,''), id: i } : null;
            }).filter(Boolean);

            // 3. Initialize Physics
            appState.y = 0;
            appState.velocity = 0;
            appState.isPlaying = true;
            appState.audioActive = true;

        } catch (e) {
            console.error(e);
            alert("Could not load issue " + id);
            goto('/'); // Bail back to menu
        }
    }

    onMount(() => {
        // Start Game Loop
        const loop = () => {
            if (appState.isPlaying) appState.update();
            frameId = requestAnimationFrame(loop);
        };
        loop();

        // Load the issue defined in the URL param [id]
        loadContent($page.params.id);
    });

    onDestroy(() => {
        // Guard against server-side execution
        if (typeof window !== 'undefined' && frameId) {
            cancelAnimationFrame(frameId);
        }
        appState.isPlaying = false;
    });

    // Reactive Audio Handling
    $effect(() => {
        if (!audioEl) return;
        appState.audioActive ? audioEl.play().catch(()=>{}) : audioEl.pause();
    });

    function handleKey(e: KeyboardEvent) {
        if (e.code === 'Backspace') goto('/');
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
    
    <StatusBar />
    
    <audio bind:this={audioEl} src="/music01.mp3" loop></audio>
</div>

<style>
    /* Fill space to catch pointer events */
    .reader-container { width: 100%; height: 100%; touch-action: none; }
</style>
