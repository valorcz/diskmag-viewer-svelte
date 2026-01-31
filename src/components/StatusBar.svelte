<script lang="ts">
    import { appState } from '$lib/physics.svelte';
</script>

<div id="status-bar">
    <div class="status-group left">
        <button class="status-pill" class:active={appState.audioActive} onclick={() => appState.toggleAudio()}>
            <span class="icon">{appState.audioActive ? '●' : '○'}</span> 
            <span>AUDIO</span>
        </button>

        <button class="status-pill" onclick={() => appState.toggleTheme()}>
            <span class="icon">{appState.theme === 'dark' ? '☾' : '☼'}</span>
            <span>THEME</span>
        </button>
    </div>

    <div class="status-group center ticker-container">
        <div class="scroller-window">
            <div class="scroller-text">
               // SYSTEM READY // READING MODE ACTIVE // USE ARROW KEYS OR DRAG TO NAVIGATE // ESC FOR TOC //
            </div>
        </div>
    </div>

    <div class="status-group right">
       <span class="pct-text">{appState.progress}</span>
    </div>
</div>

<style>
    #status-bar {
        position: fixed; bottom: 1rem; left: 1rem; right: 1rem;
        height: 64px; z-index: 10000;
        background: var(--bar-bg); border: 1px solid var(--bar-border);
        border-radius: 12px; backdrop-filter: blur(12px);
        display: flex; align-items: center; justify-content: space-between;
        padding: 0 1.5rem; font-family: monospace;
    }
    .status-group { display: flex; gap: 1rem; }
    .status-pill {
        background: none; border: none; cursor: pointer;
        color: var(--text-secondary); display: flex; gap: 0.5rem;
        font-family: inherit; font-size: 0.8rem;
    }
    .status-pill:hover { color: var(--text-primary); }
    .status-pill.active { color: var(--accent); }
    
    .ticker-container { flex: 1; overflow: hidden; margin: 0 1rem; mask-image: linear-gradient(90deg, transparent, black 10%, black 90%, transparent); }
    .scroller-text { white-space: nowrap; animation: ticker 20s linear infinite; color: var(--text-primary); font-weight: bold;}
    
    @keyframes ticker { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } }
    @media (max-width: 600px) { .ticker-container { display: none; } }
</style>