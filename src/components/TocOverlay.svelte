<script lang="ts">
	import { appState } from '$lib/physics.svelte';
	import WireframeWidget from '$components/WireframeWidget.svelte';

	let {
		items = [],
		activeId = 0,
		onJump
	}: {
		items: { text: string; id: number }[];
		activeId?: number;
		onJump: (id: number) => void;
	} = $props();

	function close() {
		appState.isMenuOpen = false;
	}
</script>

<div
	id="toc-overlay"
	class:is-open={appState.isMenuOpen}
	aria-hidden={!appState.isMenuOpen}
	role="dialog"
	aria-modal="true"
	aria-label="Table of Contents"
	onclick={(e) => {
		if (e.target === e.currentTarget) close();
	}}
>
	<aside class="toc-drawer">
		<div class="toc-header">
			<div class="header-info-group">
				<WireframeWidget type="cube" />
				<div class="header-info">
					<span class="toc-tag">// CONTENTS //</span>
					<span class="toc-count">{items.length} CHAPTERS</span>
				</div>
			</div>
			<button class="close-btn" onclick={close} title="Close (Esc or T)"> [✕ ESC] </button>
		</div>

		<div class="toc-body">
			<ul class="toc-list">
				{#each items as item, i}
					{@const isActive = item.id === activeId}
					<li>
						<button
							class="toc-item-btn"
							class:active={isActive}
							onclick={() => {
								onJump(item.id);
								close();
							}}
						>
							<span class="status-marker">{isActive ? '▶' : '·'}</span>
							<span class="chapter-badge">CH.{(i + 1).toString().padStart(2, '0')}</span>
							<span class="item-text">{item.text}</span>
							{#if isActive}
								<span class="active-pill">HERE</span>
							{/if}
						</button>
					</li>
				{/each}
			</ul>
		</div>

		<div class="toc-footer">
			<span class="nav-hint">PRESS [T] OR [ESC] TO TOGGLE</span>
		</div>
	</aside>
</div>

<style>
	#toc-overlay {
		position: fixed;
		inset: 0;
		z-index: 95000;
		background: rgba(0, 0, 0, 0.7);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		display: flex;
		justify-content: flex-end;
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.25s ease;
	}

	#toc-overlay.is-open {
		opacity: 1;
		pointer-events: auto;
	}

	.toc-drawer {
		width: 100%;
		max-width: 380px;
		height: 100%;
		background: var(--deck-bg);
		border-left: 1px solid var(--bar-border);
		box-shadow: -12px 0 40px rgba(0, 0, 0, 0.5);
		display: flex;
		flex-direction: column;
		transform: translateX(100%);
		transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
		font-family: var(--font-mono);
		color: var(--text-primary);
		backdrop-filter: blur(16px);
		-webkit-backdrop-filter: blur(16px);
	}

	#toc-overlay.is-open .toc-drawer {
		transform: translateX(0);
	}

	.toc-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1.1rem 1.25rem;
		border-bottom: 1px solid var(--bar-border);
		background: rgba(0, 0, 0, 0.2);
	}

	.header-info-group {
		display: flex;
		align-items: center;
		gap: 0.85rem;
	}

	.header-info {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}

	.toc-tag {
		font-weight: 700;
		letter-spacing: 1px;
		color: var(--accent);
		font-size: 0.82rem;
	}

	.toc-count {
		font-size: 0.68rem;
		opacity: 0.55;
		letter-spacing: 0.5px;
	}

	.close-btn {
		background: none;
		border: 1px solid var(--bar-border);
		color: var(--text-secondary);
		padding: 0.3rem 0.6rem;
		font-family: inherit;
		font-size: 0.72rem;
		cursor: pointer;
		transition: all 0.2s;
	}

	.close-btn:hover {
		color: var(--accent);
		border-color: var(--accent);
		background: rgba(var(--accent-rgb), 0.08);
	}

	.toc-body {
		flex: 1;
		overflow-y: auto;
		padding: 0.85rem 1rem;
	}

	.toc-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.38rem;
	}

	.toc-item-btn {
		width: 100%;
		text-align: left;
		background: rgba(255, 255, 255, 0.02);
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-radius: 4px;
		padding: 0.48rem 0.75rem;
		cursor: pointer;
		display: flex;
		align-items: center;
		gap: 0.55rem;
		font-family: inherit;
		font-size: 0.72rem;
		font-weight: 400;
		color: var(--text-primary);
		transition: all 0.18s ease;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
	}

	.toc-item-btn:hover {
		background: rgba(var(--accent-rgb), 0.06);
		border-color: var(--accent);
		box-shadow: 0 0 10px rgba(var(--accent-rgb), 0.2);
		transform: translateX(-2px);
	}

	.toc-item-btn.active {
		background: rgba(var(--accent-rgb), 0.12);
		border-color: var(--accent);
		box-shadow:
			0 0 12px rgba(var(--accent-rgb), 0.25),
			var(--card-shadow);
	}

	.status-marker {
		color: var(--accent);
		font-size: 0.72rem;
		width: 10px;
		flex-shrink: 0;
		opacity: 0.85;
	}

	.chapter-badge {
		color: var(--accent);
		font-weight: 700;
		font-size: 0.72rem;
		letter-spacing: 0.5px;
		flex-shrink: 0;
	}

	.item-text {
		flex: 1;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		font-size: 0.72rem;
		opacity: 0.88;
		line-height: 1.35;
	}

	.toc-item-btn:hover .item-text,
	.toc-item-btn.active .item-text {
		opacity: 1;
	}

	.active-pill {
		font-size: 0.65rem;
		padding: 0.1rem 0.38rem;
		background: var(--accent);
		color: var(--bg-color);
		border-radius: 2px;
		font-weight: 700;
		letter-spacing: 0.5px;
		flex-shrink: 0;
	}

	.toc-footer {
		padding: 0.9rem 1.25rem;
		border-top: 1px solid var(--bar-border);
		background: rgba(0, 0, 0, 0.2);
		text-align: center;
	}

	.nav-hint {
		font-size: 0.68rem;
		letter-spacing: 0.8px;
		opacity: 0.5;
	}

	@media (max-width: 600px) {
		.toc-drawer {
			max-width: 100%;
		}
	}
</style>
