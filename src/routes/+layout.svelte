<script lang="ts">
    import '../app.css'; 
    import Starfield from '$components/Starfield.svelte';
    import { appState } from '$lib/physics.svelte'; // Import global state
    
    let { children } = $props();
</script>

<div class="diskmag-root" role="application" data-theme={appState.theme}>
    <Starfield />
    {@render children()}
</div>

<style>
    .diskmag-root {
        width: 100vw; height: 100vh;
        overflow: hidden;
        position: relative;
        background: var(--bg-color); /* Now this variable will exist */
        color: var(--text-primary);
        transition: background 0.5s, color 0.5s;
    }
</style>
