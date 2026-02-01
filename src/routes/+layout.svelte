<script lang="ts">
    import { onMount } from 'svelte';
    import '../app.css'; 
    import Starfield from '$components/Starfield.svelte';
    import { appState } from '$lib/physics.svelte';
    
    let { children } = $props();

    onMount(() => {
        appState.loadConfig();
    });
</script>

<div 
    class="diskmag-root" 
    role="application" 
    data-theme={appState.theme}
    style="--accent: {appState.config.accentColor}"
>
    {#if appState.config.enableStarfield}
        <Starfield />
    {/if}

    {#if appState.isConfigLoaded}
        {@render children()}
    {:else}
        <div class="loading-screen">INITIALIZING...</div>
    {/if}
</div>

<style>
    .diskmag-root {
        width: 100vw; height: 100vh;
        overflow: hidden;
        position: relative;
        background: var(--bg-color);
        color: var(--text-primary);
        transition: background 0.5s, color 0.5s;
    }
    .loading-screen {
        display: grid; place-items: center; height: 100%;
        font-family: monospace; color: var(--accent);
    }
</style>
