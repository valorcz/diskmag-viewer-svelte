<script lang="ts">
	import { goto } from '$app/navigation';
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import StatusBar from '$components/StatusBar.svelte';
	import DemosceneHeader from '$components/DemosceneHeader.svelte';
	import WireframeWidget from '$components/WireframeWidget.svelte';
	import IssueCarousel from '$components/IssueCarousel.svelte';
	import IssueMagazine from '$components/IssueMagazine.svelte';
	import { appState } from '$lib/physics.svelte';

	// Receive the data prop from +page.ts
	let { data } = $props();
	let issues = $derived(data.issues || []);

	let selectedIndex = $state(0);
	let shapeType = $state<'torus' | 'cube' | 'sphere'>('torus');
	let viewMode = $state<'carousel' | 'magazine' | 'deck'>('carousel');

	let deckItemLinks: HTMLAnchorElement[] = $state([]);
	let deckSelectorContainer: HTMLDivElement | null = $state(null);
	let lastKeyboardNavTime = 0;

	$effect(() => {
		if (viewMode === 'deck') {
			const link = deckItemLinks[selectedIndex];
			if (link && deckSelectorContainer) {
				const containerTop = deckSelectorContainer.scrollTop;
				const containerHeight = deckSelectorContainer.clientHeight;
				const elemTop = link.offsetTop;
				const elemHeight = link.offsetHeight;

				if (elemTop < containerTop) {
					deckSelectorContainer.scrollTo({ top: elemTop, behavior: 'auto' });
				} else if (elemTop + elemHeight > containerTop + containerHeight) {
					deckSelectorContainer.scrollTo({
						top: elemTop + elemHeight - containerHeight,
						behavior: 'auto'
					});
				}
			}
		}
	});

	onMount(() => {
		try {
			const saved = localStorage.getItem('diskmag_view_mode');
			if (saved === 'carousel' || saved === 'magazine' || saved === 'deck') {
				viewMode = saved;
			}
		} catch (_) {}
	});

	function setViewMode(mode: 'carousel' | 'magazine' | 'deck') {
		viewMode = mode;
		try {
			localStorage.setItem('diskmag_view_mode', mode);
		} catch (_) {}
	}

	function toggleViewMode() {
		const modes: ('carousel' | 'magazine' | 'deck')[] = ['carousel', 'magazine', 'deck'];
		const nextIdx = (modes.indexOf(viewMode) + 1) % modes.length;
		setViewMode(modes[nextIdx]);
	}

	function cycleShape() {
		const shapes: ('torus' | 'cube' | 'sphere')[] = ['torus', 'cube', 'sphere'];
		const nextIndex = (shapes.indexOf(shapeType) + 1) % shapes.length;
		shapeType = shapes[nextIndex];
	}

	function mountIssue(target: any) {
		if (target?.id) {
			goto(`${base}/issue/${target.id}`);
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (appState.isHelpOpen) {
			if (e.code === 'Escape' || e.key === '?' || e.code === 'F1') {
				e.preventDefault();
				appState.isHelpOpen = false;
			}
			return;
		}

		if (e.key === '?' || e.code === 'F1') {
			e.preventDefault();
			appState.toggleHelp();
			return;
		}

		// View mode toggle hotkey: 'v' or 'V'
		if (e.key === 'v' || e.key === 'V') {
			e.preventDefault();
			toggleViewMode();
			return;
		}

		// Status bar minimal mode toggle: 'b' or 'B'
		if (e.key === 'b' || e.key === 'B' || e.code === 'KeyB') {
			e.preventDefault();
			appState.toggleBar();
			return;
		}

		// Quick number selection (1-9)
		const num = parseInt(e.key, 10);
		if (!isNaN(num) && num >= 1 && num <= issues.length) {
			e.preventDefault();
			const target = issues[num - 1];
			if (target) mountIssue(target);
			return;
		}

		// Navigation: VIM (j/k, h/l) + Arrow keys
		const isNext =
			e.code === 'ArrowDown' ||
			e.code === 'ArrowRight' ||
			e.key === 'j' ||
			e.key === 'J' ||
			e.key === 'l' ||
			e.key === 'L';
		const isPrev =
			e.code === 'ArrowUp' ||
			e.code === 'ArrowLeft' ||
			e.key === 'k' ||
			e.key === 'K' ||
			e.key === 'h' ||
			e.key === 'H';

		if (isNext) {
			e.preventDefault();
			lastKeyboardNavTime = performance.now();
			selectedIndex = (selectedIndex + 1) % issues.length;
		} else if (isPrev) {
			e.preventDefault();
			lastKeyboardNavTime = performance.now();
			selectedIndex = (selectedIndex - 1 + issues.length) % issues.length;
		} else if (e.key === 'g' || e.code === 'Home') {
			e.preventDefault();
			lastKeyboardNavTime = performance.now();
			selectedIndex = 0;
		} else if (e.key === 'G' || e.code === 'End') {
			e.preventDefault();
			lastKeyboardNavTime = performance.now();
			selectedIndex = issues.length - 1;
		} else if (e.code === 'Enter' || e.code === 'Space' || e.key === 'o' || e.key === 'O') {
			e.preventDefault();
			const target = issues[selectedIndex];
			if (target) mountIssue(target);
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="intro-screen">
	<div
		class="intro-box"
		class:carousel-mode={viewMode === 'carousel'}
		class:magazine-mode={viewMode === 'magazine'}
	>
		<!-- Demoscene Shader Header -->
		<DemosceneHeader />

		<div class="terminal-deck">
			<div class="deck-topbar">
				<button
					type="button"
					class="emblem-group"
					onclick={cycleShape}
					title="Click to cycle 3D shape"
				>
					<WireframeWidget type={shapeType} />
					<div class="deck-meta">
						<span class="deck-title">// VIRTUAL DRIVE DF0: //</span>
						<span class="deck-hint">
							{#if viewMode === 'carousel'}
								[H/L] [←/→] FLIP · [ENTER] READ · [V] VIEW
							{:else if viewMode === 'magazine'}
								[J/K] [↑/↓] TRACKS · [ENTER] READ · [V] VIEW
							{:else}
								[J/K] [↑/↓] SCROLL · [1-{issues.length}] MOUNT · [V] VIEW
							{/if}
						</span>
					</div>
				</button>

				<div class="topbar-actions">
					<!-- View Mode Switcher -->
					<div class="view-switcher" role="group" aria-label="Index View Mode">
						<button
							type="button"
							class="view-toggle-btn"
							class:is-active={viewMode === 'carousel'}
							onclick={() => setViewMode('carousel')}
							title="Showcase 3D Carousel View (Hotkey: V)"
						>
							<span class="view-icon">❖</span>
							<span class="view-label">CAROUSEL</span>
						</button>
						<button
							type="button"
							class="view-toggle-btn"
							class:is-active={viewMode === 'magazine'}
							onclick={() => setViewMode('magazine')}
							title="Magazine Hero & Tracklist View (Hotkey: V)"
						>
							<span class="view-icon">◫</span>
							<span class="view-label">MAGAZINE</span>
						</button>
						<button
							type="button"
							class="view-toggle-btn"
							class:is-active={viewMode === 'deck'}
							onclick={() => setViewMode('deck')}
							title="Classic Terminal Floppy Deck List (Hotkey: V)"
						>
							<span class="view-icon">≡</span>
							<span class="view-label">DECK</span>
						</button>
					</div>

					<span class="disk-badge">INSERTED</span>
				</div>
			</div>

			<!-- Dynamic Content: Carousel vs Magazine vs Classic List Deck -->
			{#if viewMode === 'carousel'}
				<IssueCarousel {issues} bind:selectedIndex onmount={mountIssue} />
			{:else if viewMode === 'magazine'}
				<IssueMagazine {issues} bind:selectedIndex onmount={mountIssue} />
			{:else}
				<div class="issue-selector" bind:this={deckSelectorContainer}>
					{#each issues as issue, idx}
						{@const isSelected = idx === selectedIndex}
						<a
							href="{base}/issue/{issue.id}"
							bind:this={deckItemLinks[idx]}
							class="issue-item"
							class:keyboard-selected={isSelected}
							onpointermove={(e) => {
								if (performance.now() - lastKeyboardNavTime < 350) return;
								if (e.movementX === 0 && e.movementY === 0) return;
								selectedIndex = idx;
							}}
						>
							<span class="issue-marker">{isSelected ? '▶' : '·'}</span>
							<span class="issue-slot">[{issue.id.padStart(2, '0')}]</span>
							<div class="issue-main">
								<div class="issue-header-line">
									<span class="issue-title">{issue.title}</span>
									<span class="issue-date">{issue.date}</span>
								</div>
								<div class="issue-meta-line">
									{#if issue.authors && issue.authors.length > 0}
										<span class="meta-author">
											by {issue.authors
												.map((a: any) => (a.handle ? `${a.name} (@${a.handle})` : a.name))
												.join(', ')}
										</span>
									{/if}
									{#if issue.category}
										<span class="meta-sep">/</span>
										<span class="meta-category">{issue.category}</span>
									{/if}
								</div>
							</div>
						</a>
					{/each}
				</div>
			{/if}

			<div class="deck-footer">
				<span
					>STATUS: ALL SECTORS VALID // {issues.length} ISSUES ON DISK // MODE: {viewMode.toUpperCase()}</span
				>
			</div>
		</div>
	</div>
</div>

<StatusBar />

<style>
	.intro-screen {
		position: fixed;
		inset: 0;
		z-index: 10;
		display: flex;
		justify-content: center;
		align-items: center;
		padding: 1rem;
		padding-bottom: calc(100px + 1.5rem); /* Clearance for status bar */
		box-sizing: border-box;
		overflow: hidden;
	}

	.intro-box {
		width: 100%;
		max-width: 580px;
		display: flex;
		flex-direction: column;
		margin: auto;
		transition: max-width 0.35s cubic-bezier(0.16, 1, 0.3, 1);
	}

	.intro-box.carousel-mode {
		max-width: 880px;
	}

	.intro-box.magazine-mode {
		max-width: 980px;
	}

	.terminal-deck {
		background: var(--deck-bg);
		border: 1px solid var(--bar-border);
		border-radius: 8px;
		overflow: hidden;
		box-shadow: var(--card-shadow);
		font-family: var(--font-mono, monospace);
		transition:
			background 0.3s ease,
			border-color 0.3s ease;
	}

	.deck-topbar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.8rem 1.2rem;
		background: var(--deck-topbar-bg);
		border-bottom: 1px solid var(--bar-border);
	}

	.emblem-group {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		cursor: pointer;
		background: none;
		border: none;
		padding: 0;
		text-align: left;
		font-family: inherit;
	}

	.deck-meta {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}

	.deck-title {
		font-weight: bold;
		color: var(--accent);
		font-size: 0.85rem;
		letter-spacing: 1px;
	}

	.deck-hint {
		font-size: 0.7rem;
		opacity: 0.6;
		letter-spacing: 0.5px;
	}

	.topbar-actions {
		display: flex;
		align-items: center;
		gap: 0.65rem;
	}

	.view-switcher {
		display: flex;
		align-items: center;
		background: rgba(0, 0, 0, 0.06);
		border: 1px solid var(--bar-border);
		border-radius: 4px;
		padding: 2px;
		gap: 2px;
	}

	:global([data-theme='dark']) .view-switcher {
		background: rgba(0, 0, 0, 0.25);
	}

	.view-toggle-btn {
		background: none;
		border: none;
		color: var(--text-secondary);
		font-family: inherit;
		font-size: 0.68rem;
		font-weight: bold;
		letter-spacing: 0.5px;
		padding: 0.22rem 0.55rem;
		border-radius: 3px;
		cursor: pointer;
		display: flex;
		align-items: center;
		gap: 0.3rem;
		transition: all 0.18s ease;
	}

	.view-toggle-btn:hover {
		color: var(--text-primary);
		background: var(--deck-item-hover);
	}

	.view-toggle-btn.is-active {
		background: var(--accent);
		color: #ffffff;
		box-shadow: 0 0 10px rgba(var(--accent-rgb), 0.35);
	}

	.view-icon {
		font-size: 0.75rem;
		line-height: 1;
	}

	.disk-badge {
		font-size: 0.7rem;
		background: rgba(var(--accent-rgb), 0.15);
		border: 1px solid var(--accent);
		color: var(--accent);
		padding: 0.2rem 0.5rem;
		border-radius: 3px;
		font-weight: bold;
		letter-spacing: 1px;
	}

	.issue-selector {
		position: relative;
		max-height: 45vh;
		overflow-y: auto;
		scrollbar-width: thin;
		scrollbar-color: rgba(var(--accent-rgb), 0.4) transparent;
	}

	.issue-item {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		padding: 0.8rem 1.25rem;
		text-decoration: none;
		color: var(--text-secondary);
		border-left: 3px solid transparent;
		transition: all 0.18s ease;
		border-bottom: 1px solid var(--bar-border);
	}

	.issue-item:last-child {
		border-bottom: none;
	}

	.issue-item:hover,
	.issue-item.keyboard-selected {
		background: var(--deck-item-hover);
		color: var(--text-primary);
		padding-left: 1.6rem;
		border-left-color: var(--accent);
	}

	.issue-marker {
		color: var(--accent);
		width: 12px;
		font-weight: bold;
		flex-shrink: 0;
	}

	.issue-slot {
		color: var(--accent);
		font-weight: bold;
		font-size: 0.82rem;
		letter-spacing: 0.5px;
		flex-shrink: 0;
		opacity: 0.85;
	}

	.issue-main {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: 0.25rem;
	}

	.issue-header-line {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.8rem;
	}

	.issue-title {
		font-weight: 800;
		font-size: 1.02rem;
		color: var(--text-primary);
		text-transform: uppercase;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		letter-spacing: 0.5px;
		transition: color 0.15s ease;
	}

	.issue-item:hover .issue-title,
	.issue-item.keyboard-selected .issue-title {
		color: var(--accent);
	}

	.issue-date {
		font-size: 0.75rem;
		opacity: 0.5;
		white-space: nowrap;
		flex-shrink: 0;
		font-family: var(--font-mono);
	}

	.issue-meta-line {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.72rem;
		opacity: 0.6;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.meta-author {
		color: var(--text-secondary);
	}

	.meta-sep {
		opacity: 0.35;
	}

	.meta-category {
		color: var(--accent);
		opacity: 0.85;
		letter-spacing: 0.3px;
	}

	.deck-footer {
		padding: 0.6rem 1.2rem;
		border-top: 1px solid var(--bar-border);
		font-size: 0.7rem;
		color: var(--text-secondary);
		opacity: 0.6;
		text-align: center;
		letter-spacing: 1px;
	}

	@media (max-width: 600px) {
		.issue-date {
			display: none;
		}
		.deck-hint {
			display: none;
		}
		.view-label {
			display: none;
		}
	}
</style>
