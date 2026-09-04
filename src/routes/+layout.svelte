<script lang="ts">
	import { onMount } from 'svelte';
	import '../app.css';
	import Starfield from '$components/Starfield.svelte';
	import HelpOverlay from '$components/HelpOverlay.svelte';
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
	style="--accent: {appState.accentColor}; --accent-rgb: {appState.accentRgb}; --accent-secondary: {appState.accentSecondary}; --accent-secondary-rgb: {appState.accentSecondaryRgb}; --accent-hover: {appState.accentHover};"
>
	{#if appState.config.enableStarfield}
		<Starfield />
	{/if}

	{#if appState.isConfigLoaded}
		{@render children()}
		<HelpOverlay />
	{:else}
		<div class="loading-screen" role="status" aria-live="polite">
			<div class="loading-card">
				<div class="loading-title">// DISKMAG KERNEL //</div>
				<div class="loading-status">INITIALIZING SYSTEM...</div>
			</div>
		</div>
	{/if}
</div>

<style>
	.diskmag-root {
		width: 100vw;
		height: 100vh;
		overflow: hidden;
		position: relative;
		background: var(--bg-color);
		color: var(--text-primary);
		transition:
			background 0.5s,
			color 0.5s;
	}
	.loading-screen {
		display: grid;
		place-items: center;
		height: 100%;
		background: var(--bg-color);
		color: var(--text-primary);
		font-family: var(--font-mono, monospace);
		transition:
			background 0.4s ease,
			color 0.4s ease;
	}
	.loading-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
		padding: 1.4rem 2rem;
		background: var(--deck-bg);
		border: 1px solid var(--accent);
		border-radius: 6px;
		box-shadow:
			var(--card-shadow),
			0 0 20px rgba(var(--accent-rgb), 0.2);
	}
	.loading-title {
		color: var(--accent);
		font-weight: bold;
		font-size: 0.85rem;
		letter-spacing: 2px;
	}
	.loading-status {
		color: var(--text-secondary);
		font-size: 0.72rem;
		letter-spacing: 1px;
	}
</style>
