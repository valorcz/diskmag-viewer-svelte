<script lang="ts">
	import { onMount } from 'svelte';

	let { issueTitle = 'ISSUE', onComplete }: { issueTitle?: string; onComplete?: () => void } =
		$props();

	let visible = $state(true);
	let step = $state(0);
	let progress = $state(0);
	let isClosing = $state(false);

	function finish() {
		if (isClosing) return;
		isClosing = true;
		setTimeout(() => {
			visible = false;
			onComplete?.();
		}, 300);
	}

	onMount(() => {
		const interval = setInterval(() => {
			progress += Math.floor(Math.random() * 25) + 15;
			if (progress >= 100) {
				progress = 100;
				step = 3;
				clearInterval(interval);
				setTimeout(finish, 200);
			} else if (progress > 60) {
				step = 2;
			} else if (progress > 25) {
				step = 1;
			}
		}, 80);

		return () => clearInterval(interval);
	});

	function handleKeydown(e: KeyboardEvent) {
		finish();
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if visible}
	<button
		type="button"
		class="loader-overlay"
		class:closing={isClosing}
		aria-label="Loading issue, click or press any key to skip"
		onclick={finish}
	>
		<div class="terminal-box">
			<div class="terminal-header">
				<span class="drive-label">[DF0: DISKMAG_VIRTUAL_DRIVE]</span>
				<span class="status-badge">MOUNTED</span>
			</div>

			<div class="terminal-body">
				<div class="log-line">> INITIATING READ SEQUENCE...</div>
				<div class="log-line">> TARGET: {issueTitle.toUpperCase()}</div>

				{#if step >= 1}
					<div class="log-line accent">> SEEK TRACK 18 ................. [OK]</div>
				{/if}

				{#if step >= 2}
					<div class="log-line accent">> DECOMPRESSING TEXT BLOCKS ..... [OK]</div>
				{/if}

				{#if step >= 3}
					<div class="log-line ready">> SYSTEM READY // RUNNING READER</div>
				{/if}

				<div class="progress-container">
					<div class="ascii-bar">
						[
						{'█'.repeat(Math.floor(progress / 5))}
						{' '.repeat(20 - Math.floor(progress / 5))}
						] {progress}%
					</div>
				</div>
			</div>

			<div class="terminal-footer">
				<span class="skip-hint">[CLICK OR PRESS ANY KEY TO SKIP]</span>
			</div>
		</div>
	</button>
{/if}

<style>
	.loader-overlay {
		position: fixed;
		inset: 0;
		z-index: 100000;
		background: var(--bg-color);
		opacity: 0.98;
		border: none;
		padding: 0;
		text-align: left;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		user-select: none;
		backdrop-filter: blur(8px);
		transition:
			opacity 0.3s ease,
			transform 0.3s cubic-bezier(0.8, 0, 0.2, 1);
	}

	.loader-overlay.closing {
		opacity: 0;
		transform: scale(1.04);
		pointer-events: none;
	}

	.terminal-box {
		width: 90%;
		max-width: 480px;
		background: var(--deck-bg);
		border: 1px solid var(--accent);
		box-shadow:
			var(--card-shadow),
			0 0 25px rgba(var(--accent-rgb), 0.25);
		font-family: var(--font-mono, monospace);
		color: var(--text-primary);
		border-radius: 6px;
		overflow: hidden;
		transition:
			background 0.3s ease,
			border-color 0.3s ease,
			box-shadow 0.3s ease;
	}

	.terminal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.6rem 1rem;
		background: var(--deck-topbar-bg);
		border-bottom: 1px solid var(--bar-border);
		font-size: 0.8rem;
		font-weight: bold;
		letter-spacing: 1px;
	}

	.drive-label {
		color: var(--accent);
	}

	.status-badge {
		font-size: 0.7rem;
		background: var(--accent);
		color: var(--checkbox-check, #ffffff);
		padding: 0.1rem 0.4rem;
		border-radius: 2px;
		font-weight: 900;
		letter-spacing: 0.5px;
	}

	.terminal-body {
		padding: 1.5rem 1.2rem;
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		font-size: 0.85rem;
		line-height: 1.4;
	}

	.log-line {
		color: var(--text-secondary);
	}

	.log-line.accent {
		color: var(--text-primary);
		font-weight: bold;
	}

	.log-line.ready {
		color: var(--accent);
		font-weight: bold;
	}

	.progress-container {
		margin-top: 1rem;
		padding: 0.5rem;
		background: rgba(var(--accent-rgb), 0.06);
		border: 1px dashed rgba(var(--accent-rgb), 0.35);
		border-radius: 4px;
	}

	.ascii-bar {
		color: var(--accent);
		font-weight: bold;
		letter-spacing: 1px;
		font-size: 0.9rem;
	}

	.terminal-footer {
		padding: 0.6rem 1rem;
		border-top: 1px solid var(--bar-border);
		text-align: center;
	}

	.skip-hint {
		font-size: 0.7rem;
		color: var(--text-muted);
		letter-spacing: 1px;
	}
</style>
