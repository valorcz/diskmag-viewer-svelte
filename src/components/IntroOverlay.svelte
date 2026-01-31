<script lang="ts">
    import { onMount } from 'svelte';
    
    // Props: pass a callback to load the file
    let { onSelect } = $props(); 

    // State
    let issues = $state<any[]>([]);
    let status = $state("LOADING INDEX...");

    onMount(async () => {
        try {
            // Fetch the index from the static folder
            const res = await fetch('/issues/index.json');
            
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            const data = await res.json();
            
            // Map data if you need to adjust file paths (e.g. prepending base URL)
            // For now, we assume the JSON contains full paths like "/issues/issue01.md"
            issues = data;

            if (issues.length === 0) {
                status = "NO ISSUES FOUND";
            } else {
                status = "[ SELECT ISSUE TO INITIALIZE ]";
            }
        } catch (e) {
            console.error(e);
            status = "ERROR LOADING INDEX (CHECK CONSOLE)";
        }
    });
</script>

<div id="intro-overlay">
    <div class="intro-box">
        <h1>DISKMAG READER</h1>
        
        <div id="issue-selector">
            {#if issues.length === 0}
                <div class="issue-item" style="cursor: default; opacity: 0.5;">
                    <span class="issue-title">...</span>
                </div>
            {:else}
                {#each issues as issue}
                    <button class="issue-item" onclick={() => onSelect(issue.file)}>
                        <span class="issue-id">#{issue.id}</span>
                        <span class="issue-title">{issue.title}</span>
                        <span class="issue-date">{issue.date}</span>
                    </button>
                {/each}
            {/if}
        </div>

        <p class="status">{status}</p>
    </div>
</div>

<style>
    #intro-overlay {
        position: fixed; inset: 0; z-index: 9000;
        background: var(--bg-color); color: var(--text-primary);
        display: flex; justify-content: center; align-items: center;
    }
    .intro-box { text-align: center; width: 100%; max-width: 500px; }
    
    h1 { 
        font-family: var(--font-sans);
        font-size: 3rem; 
        margin-bottom: 2rem; 
        font-weight: 900; 
        letter-spacing: -0.04em;
    }

    #issue-selector { 
        border-top: 1px solid var(--border-color); 
        border-bottom: 1px solid var(--border-color); 
        max-height: 300px; 
        overflow-y: auto;
    }

    .issue-item {
        display: flex; width: 100%; 
        background: none; border: none; border-left: 2px solid transparent;
        padding: 1rem; cursor: pointer; text-align: left;
        color: var(--text-secondary); 
        font-family: var(--font-mono); 
        font-size: 0.9rem;
        transition: all 0.2s ease;
    }

    .issue-item:hover { 
        background: var(--code-bg); 
        color: var(--text-primary); 
        padding-left: 1.5rem;
        border-left-color: var(--accent);
    }

    .issue-id { opacity: 0.5; margin-right: 1rem; }
    .issue-title { flex: 1; font-weight: bold; text-transform: uppercase; }
    .issue-date { font-size: 0.8em; opacity: 0.5; }

    .status { 
        margin-top: 2rem; 
        color: var(--accent); 
        font-family: var(--font-mono);
        font-size: 0.8rem;
        letter-spacing: 0.1em;
    }
</style>