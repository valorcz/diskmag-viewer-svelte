<script lang="ts">
    import { base } from '$app/paths';
    import StatusBar from '$components/StatusBar.svelte';

    // 1. Receive the data prop from +page.ts
    let { data } = $props();
    
    // 2. Use the pre-loaded data directly
    let issues = $derived(data.issues);
</script>

<div class="intro-screen">
    <div class="intro-box">
        <h1>DISKMAG READER</h1>
        
        <div class="issue-selector">
            {#each issues as issue}
                <a href="{base}/issue/{issue.id}" class="issue-item">
                    <span class="issue-id">#{issue.id}</span>
                    <span class="issue-title">{issue.title}</span>
                    <span class="issue-date">{issue.date}</span>
                </a>
            {/each}
        </div>
    </div>
</div>

<StatusBar />

<style>
    /* Adapted from previous IntroOverlay styles */
    .intro-screen {
        position: fixed; inset: 0; z-index: 10;
        display: flex; justify-content: center; align-items: center;
    }
    .intro-box { text-align: center; width: 100%; max-width: 500px; }
    h1 { font-size: 3rem; margin-bottom: 2rem; font-weight: 900; letter-spacing: -0.04em; }
    
    .issue-selector { 
        border-top: 1px solid var(--border-color); 
        border-bottom: 1px solid var(--border-color); 
        max-height: 50vh; overflow-y: auto;
    }

    .issue-item {
        display: flex; padding: 1rem; 
        text-decoration: none; /* Reset link style */
        color: var(--text-secondary); 
        font-family: monospace; border-left: 2px solid transparent;
        transition: 0.2s;
    }
    .issue-item:hover { 
        background: var(--code-bg); 
        color: var(--text-primary); 
        padding-left: 1.5rem; 
        border-left-color: var(--accent);
    }
    .issue-id { opacity: 0.5; margin-right: 1rem; }
    .issue-title { flex: 1; font-weight: bold; text-transform: uppercase; text-align: left; }
    .status { margin-top: 2rem; color: var(--accent); font-family: monospace; }
</style>
