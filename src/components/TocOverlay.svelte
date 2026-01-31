<script lang="ts">
    import { appState } from '$lib/physics.svelte';
    
    // Props: Items = { text, id }
    let { items, onJump } = $props();
</script>

<div id="toc-overlay" class:is-open={appState.isMenuOpen} aria-hidden={!appState.isMenuOpen}>
    <div class="toc-window">
        <div class="toc-header">
            <span>CONTENTS</span>
            <span class="hint">ESC to Close</span>
        </div>
        <ul class="toc-list">
            {#each items as item, i}
                <li>
                    <button class="toc-item-btn" onclick={() => onJump(item.id)}>
                        <span class="idx">{(i+1).toString().padStart(2,'0')}</span>
                        {item.text}
                    </button>
                </li>
            {/each}
        </ul>
    </div>
</div>

<style>
    #toc-overlay {
        position: fixed; inset: 0; z-index: 8000;
        background: rgba(0,0,0,0.9); backdrop-filter: blur(10px);
        display: flex; justify-content: center; align-items: center;
        opacity: 0; pointer-events: none; transition: opacity 0.3s;
        color: white;
    }
    #toc-overlay.is-open { opacity: 1; pointer-events: auto; }
    
    .toc-window { width: 100%; max-width: 600px; max-height: 80vh; display: flex; flex-direction: column; }
    .toc-header { display: flex; justify-content: space-between; padding: 1rem; border-bottom: 1px solid #333; font-family: sans-serif; font-weight: bold; }
    .toc-list { list-style: none; padding: 0; margin: 0; overflow-y: auto; }
    
    .toc-list li { border-bottom: 1px solid #222; }

    /* Button Reset Styles */
    .toc-item-btn {
        width: 100%; text-align: left;
        background: none; border: none; padding: 1rem;
        cursor: pointer;
        display: flex; gap: 1rem;
        font-family: monospace; font-size: 1.1rem;
        color: inherit;
        transition: 0.2s;
    }
    .toc-item-btn:hover { background: var(--accent); color: black; }
    .toc-item-btn:focus { outline: 2px solid var(--accent); outline-offset: -2px; }
    
    .idx { opacity: 0.5; }
</style>