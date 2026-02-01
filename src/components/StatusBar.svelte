<script lang="ts">
    import { appState } from '$lib/physics.svelte';
    import AudioVisualizer from './AudioVisualizer.svelte';

    let { audio } = $props();
</script>

<div id="status-bar" class:compact={!appState.config.enableVisualizer}>
    
    {#if appState.config.enableVisualizer}
        <div class="status-row top">
            {#if audio}
                <AudioVisualizer {audio} />
            {:else}
                <div class="vis-placeholder"></div>
            {/if}
        </div>
    {/if}

    <div class="status-row bottom">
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
                    {#if appState.config.debug}
                        // DEBUG MODE ACTIVE // VELOCITY: {appState.velocity.toFixed(2)} // CHUNKS LOADED //
                    {:else}
                        // SYSTEM READY // READING MODE ACTIVE // USE ARROW KEYS OR DRAG TO NAVIGATE //
                    {/if}
                </div>
            </div>
        </div>

        <div class="status-group right">
           <span class="pct-text">{appState.progress}</span>
        </div>
    </div>
</div>

<style>
    #status-bar {
        position: fixed; bottom: 1rem; left: 1rem; right: 1rem;
        /* Increased height for two rows */
        height: 100px; 
        z-index: 10000;
        background: var(--bar-bg); 
        border: 1px solid var(--bar-border);
        border-radius: 12px; 
        backdrop-filter: blur(12px);
        
        display: flex; 
        flex-direction: column; /* Stack rows */
        overflow: hidden; /* Clip the canvas */
        
        font-family: monospace;
        transition: background 0.3s, border 0.3s;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    }

    .status-row {
        width: 100%;
        display: flex; 
        align-items: center;
    }

    /* Visualizer Area */
    .status-row.top {
        height: 40%; /* Top 40% */
        border-bottom: 1px solid var(--bar-border);
        background: rgba(0,0,0,0.05);
    }

    /* Controls Area */
    .status-row.bottom {
        height: 60%;
        justify-content: space-between;
        padding: 0 1.5rem;
    }

    .vis-placeholder { width: 100%; height: 100%; }

    .status-group { display: flex; gap: 1rem; }
    
    .status-pill {
        background: none; border: none; cursor: pointer;
        color: var(--text-secondary); display: flex; gap: 0.5rem;
        font-family: inherit; font-size: 0.8rem;
        padding: 0;
    }
    .status-pill:hover { color: var(--text-primary); }
    .status-pill.active { color: var(--accent); }
    
    .ticker-container { 
        flex: 1; overflow: hidden; margin: 0 1rem; 
        mask-image: linear-gradient(90deg, transparent, black 10%, black 90%, transparent); 
    }
    .scroller-text { 
        white-space: nowrap; 
        animation: ticker 20s linear infinite; 
        color: var(--text-primary); 
        font-weight: bold;
    }
    .status-row.top {
        height: 40%;
        border-bottom: 1px solid var(--bar-border);
        background: rgba(0,0,0,0.2); /* Darker background behind lights */
        opacity: 0.6; /* Tame the brightness */
    }

    /* COMPACT MODE: When visualizer is disabled */
    #status-bar.compact {
        height: 64px;
        justify-content: center;
    }
    #status-bar.compact .status-row.bottom {
        height: 100%; /* Take full height */
    }
    
    @keyframes ticker { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } }
    @media (max-width: 600px) { .ticker-container { display: none; } }
</style>
