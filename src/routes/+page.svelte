<script lang="ts">
    import { onMount } from 'svelte';
    import { marked } from 'marked';
    import { appState } from '$lib/physics.svelte';
    // Remove withBase if you are mocking, or ensure utils/url.ts exists
    // import { withBase } from '$lib/utils/url'; 

    import Starfield from '../components/Starfield.svelte';
    import TextViewer from '../components/TextViewer.svelte';
    import IntroOverlay from '../components/IntroOverlay.svelte';
    import StatusBar from '../components/StatusBar.svelte';
    import TocOverlay from '../components/TocOverlay.svelte';

    let content = $state<string[]>([]);
    let tocItems = $state<{text: string, id: number}[]>([]);
    let viewer: any; 
    let audioEl: HTMLAudioElement;

    // 1. Load Issue
    async function loadIssue(url: string) {
        // Ensure the path is correct relative to your static folder
        const res = await fetch(url);
        if (res.ok) {
            const text = await res.text();
            const html = await marked.parse(text);
            content = html.split(/(?=<h[1-2])/g);
            
            tocItems = content.map((html, id) => {
                const match = html.match(/^<(h[1-2]).*?>(.*?)<\/\1>/i);
                return match ? { text: match[2].replace(/<[^>]+>/g, ''), id } : null;
            }).filter(Boolean) as any;

            appState.isPlaying = true;
            appState.audioActive = true;
        } else {
            console.error("Failed to load issue:", url);
        }
    }

    // 2. Physics Loop
    onMount(() => {
        const loop = () => {
            appState.update();
            requestAnimationFrame(loop);
        };
        loop();
    });

    // 3. Audio Effect
    $effect(() => {
        if (!audioEl) return;
        if (appState.audioActive) audioEl.play().catch(() => {});
        else audioEl.pause();
    });

    // 4. Input Handling
    function onKey(e: KeyboardEvent) {
        if (e.code === 'Escape' && appState.isPlaying) {
            appState.isMenuOpen = !appState.isMenuOpen;
        }
        appState.keys.add(e.code);
    }
</script>

<svelte:window 
    onkeydown={onKey} 
    onkeyup={e => appState.keys.delete(e.code)} 
/>

<div 
    class="diskmag-root" 
    role="application"
    data-theme={appState.theme}
    onpointerdown={e => appState.startDrag(e.clientY)}
    onpointermove={e => appState.drag(e.clientY)}
    onpointerup={() => appState.endDrag()}
    onpointercancel={() => appState.endDrag()}
>
    <Starfield />
    
    {#if !appState.isPlaying}
        <IntroOverlay onSelect={loadIssue} />
    {/if}

    <TextViewer 
        bind:this={viewer}
        chunks={content} 
        onReady={() => {}}
    />

    <TocOverlay 
        items={tocItems} 
        onJump={(id: number) => {
            const offset = viewer.getOffset(id);
            appState.y = -offset; 
            appState.isMenuOpen = false;
        }}
    />

    <StatusBar />

    <audio bind:this={audioEl} src="/music01.mp3" loop></audio>
</div>