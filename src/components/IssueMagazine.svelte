<script lang="ts">
	import { base } from '$app/paths';

	let {
		issues,
		selectedIndex = $bindable(0),
		onmount
	}: {
		issues: any[];
		selectedIndex: number;
		onmount: (issue: any) => void;
	} = $props();

	let currentIssue = $derived(issues[selectedIndex] || issues[0]);
	let trackButtons: HTMLButtonElement[] = $state([]);
	let sidebarContainer: HTMLDivElement | null = $state(null);

	$effect(() => {
		const btn = trackButtons[selectedIndex];
		if (btn && sidebarContainer) {
			const containerTop = sidebarContainer.scrollTop;
			const containerHeight = sidebarContainer.clientHeight;
			const btnTop = btn.offsetTop;
			const btnHeight = btn.offsetHeight;

			if (btnTop < containerTop) {
				sidebarContainer.scrollTo({ top: btnTop, behavior: 'smooth' });
			} else if (btnTop + btnHeight > containerTop + containerHeight) {
				sidebarContainer.scrollTo({
					top: btnTop + btnHeight - containerHeight,
					behavior: 'smooth'
				});
			}
		}
	});

	function select(idx: number) {
		selectedIndex = idx;
	}
</script>

<div class="magazine-split" role="region" aria-label="Magazine Hero and Tracklist View">
	<!-- Left: Hero Feature Showcase -->
	<section class="hero-showcase">
		{#key currentIssue?.id}
			<div class="hero-card-animate">
				<!-- Hero Top Header -->
				<div class="hero-topbar">
					<div class="hero-badge">
						<span class="hero-badge-marker">▶</span>
						<span class="hero-badge-slot">SECTOR #{currentIssue?.id}</span>
					</div>

					<div class="hero-meta-right">
						{#if currentIssue?.category}
							<span class="hero-category">{currentIssue.category}</span>
						{/if}
						<span class="hero-date">{currentIssue?.date || currentIssue?.created}</span>
					</div>
				</div>

				<!-- Hero Title -->
				<div class="hero-body">
					<h2 class="hero-title">
						<a
							href="{base}/issue/{currentIssue?.id}"
							onclick={(e) => {
								e.preventDefault();
								if (currentIssue) onmount(currentIssue);
							}}
						>
							{currentIssue?.title}
						</a>
					</h2>

					<!-- Authors -->
					{#if currentIssue?.authors && currentIssue.authors.length > 0}
						<div class="hero-authors">
							<span class="hero-by">BY //</span>
							{#each currentIssue.authors as author, aIdx}
								<span class="author-name">
									{author.name}{#if author.handle}
										<span class="author-handle">(@{author.handle})</span
										>{/if}{#if aIdx < currentIssue.authors.length - 1},{/if}
								</span>
							{/each}
						</div>
					{/if}

					<!-- Summary Box -->
					{#if currentIssue?.summary}
						<div class="hero-summary">
							<p>{currentIssue.summary}</p>
						</div>
					{/if}

					<!-- Tags -->
					{#if currentIssue?.labels && currentIssue.labels.length > 0}
						<div class="hero-tags">
							{#each currentIssue.labels as tag}
								<span class="tag-chip">#{tag}</span>
							{/each}
						</div>
					{/if}
				</div>

				<!-- Hero Bottom Action Bar -->
				<div class="hero-footer">
					<div class="hero-footer-meta">
						{#if currentIssue?.music}
							<span class="hero-music-chip">
								<span class="note">♫</span>
								SOUNDTRACK #{currentIssue.music}
							</span>
						{/if}
					</div>

					<button
						type="button"
						class="hero-mount-btn"
						onclick={() => {
							if (currentIssue) onmount(currentIssue);
						}}
						title="Mount and execute this issue"
					>
						<span class="bracket">[</span>
						<span class="text">MOUNT & READ</span>
						<span class="key-hint">↵ ENTER</span>
						<span class="bracket">]</span>
					</button>
				</div>
			</div>
		{/key}
	</section>

	<!-- Right: Compact Tracklist Sidebar -->
	<aside class="tracklist-sidebar" aria-label="Floppy Tracklist">
		<div class="sidebar-header">
			<span class="sidebar-title">// DISK TRACKLIST //</span>
			<span class="sidebar-counter"
				>[{String(selectedIndex + 1).padStart(2, '0')}/{String(issues.length).padStart(
					2,
					'0'
				)}]</span
			>
		</div>

		<div
			class="sidebar-items"
			role="listbox"
			aria-label="Issue Tracklist"
			bind:this={sidebarContainer}
		>
			{#each issues as issue, idx}
				{@const isSelected = idx === selectedIndex}
				<button
					type="button"
					bind:this={trackButtons[idx]}
					role="option"
					aria-selected={isSelected}
					class="track-item"
					class:is-active={isSelected}
					onclick={() => select(idx)}
					ondblclick={() => onmount(issue)}
				>
					<span class="track-marker">{isSelected ? '▶' : '·'}</span>
					<span class="track-slot">[{issue.id.padStart(2, '0')}]</span>

					<div class="track-info">
						<span class="track-title">{issue.title}</span>
						<div class="track-sub">
							<span class="track-date">{issue.date || issue.created}</span>
							{#if issue.category}
								<span class="track-cat">/ {issue.category}</span>
							{/if}
						</div>
					</div>
				</button>
			{/each}
		</div>

		<div class="sidebar-hint">
			<span>USE [J/K] [↑/↓] TO SELECT · [ENTER] TO OPEN</span>
		</div>
	</aside>
</div>

<style>
	.magazine-split {
		display: grid;
		grid-template-columns: 1.35fr 1fr;
		height: 380px;
		font-family: var(--font-mono, monospace);
		user-select: none;
	}

	/* Hero Left Panel */
	.hero-showcase {
		background: var(--deck-bg);
		border-right: 1px solid var(--bar-border);
		display: flex;
		flex-direction: column;
		height: 100%;
		padding: 1.2rem 1.6rem;
		position: relative;
		overflow: hidden;
	}

	.hero-card-animate {
		display: flex;
		flex-direction: column;
		height: 100%;
		animation: heroFadeIn 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	}

	@keyframes heroFadeIn {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.hero-topbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		border-bottom: 1px solid var(--bar-border);
		padding-bottom: 0.75rem;
		font-size: 0.75rem;
		gap: 0.8rem;
		flex-shrink: 0;
	}

	.hero-badge {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-weight: 800;
		color: var(--accent);
		letter-spacing: 1px;
	}

	.hero-badge-marker {
		animation: pulse 1.5s infinite ease-in-out;
	}

	@keyframes pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.35;
		}
	}

	.hero-badge-slot {
		background: rgba(var(--accent-rgb), 0.15);
		border: 1px solid var(--accent);
		padding: 0.15rem 0.45rem;
		border-radius: 3px;
	}

	.hero-meta-right {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}

	.hero-category {
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.5px;
		color: var(--accent);
		background: rgba(var(--accent-rgb), 0.08);
		border: 1px solid rgba(var(--accent-rgb), 0.25);
		padding: 0.15rem 0.45rem;
		border-radius: 3px;
	}

	.hero-date {
		font-size: 0.72rem;
		color: var(--text-muted);
	}

	/* Hero Body: Anchored from top with natural heights to eliminate jitter and overlapping */
	.hero-body {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
		gap: 0.6rem;
		padding: 0.75rem 0;
	}

	.hero-title {
		margin: 0;
		font-family: var(--font-sans, sans-serif);
		font-size: 1.5rem;
		font-weight: 900;
		line-height: 1.2;
		letter-spacing: -0.01em;
		text-transform: uppercase;
	}

	.hero-title a {
		color: var(--text-primary);
		text-decoration: none;
		transition: color 0.2s ease;
	}

	.hero-title a:hover {
		color: var(--accent);
	}

	.hero-authors {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.78rem;
		color: var(--text-secondary);
	}

	.hero-by {
		color: var(--accent);
		font-weight: bold;
	}

	.author-handle {
		color: var(--text-muted);
		margin-left: 0.2rem;
	}

	.hero-summary {
		background: rgba(var(--accent-rgb), 0.04);
		border-left: 3px solid var(--accent);
		padding: 0.6rem 0.9rem;
		border-radius: 0 4px 4px 0;
	}

	.hero-summary p {
		margin: 0;
		font-family: var(--font-sans, sans-serif);
		font-size: 0.88rem;
		line-height: 1.45;
		color: var(--text-secondary);
	}

	.hero-tags {
		display: flex;
		flex-wrap: nowrap;
		overflow-x: auto;
		gap: 0.35rem 0.45rem;
		min-height: 1.6rem;
		scrollbar-width: none;
		-ms-overflow-style: none;
		align-items: center;
	}

	.hero-tags::-webkit-scrollbar {
		display: none;
	}

	.tag-chip {
		font-size: 0.68rem;
		color: var(--accent-secondary, var(--accent));
		background: rgba(var(--accent-secondary-rgb, var(--accent-rgb)), 0.08);
		border: 1px solid rgba(var(--accent-secondary-rgb, var(--accent-rgb)), 0.25);
		padding: 0.12rem 0.4rem;
		border-radius: 3px;
		white-space: nowrap;
		flex-shrink: 0;
	}

	/* Hero Footer: Pinned cleanly to bottom */
	.hero-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		border-top: 1px solid var(--bar-border);
		padding-top: 0.85rem;
		margin-top: auto;
		flex-shrink: 0;
	}

	.hero-footer-meta {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.hero-music-chip {
		font-size: 0.72rem;
		color: var(--accent);
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-weight: bold;
	}

	.hero-mount-btn {
		background: rgba(var(--accent-rgb), 0.16);
		border: 1px solid var(--accent);
		color: var(--text-primary);
		padding: 0.5rem 1rem;
		border-radius: 4px;
		font-family: var(--font-mono, monospace);
		font-size: 0.8rem;
		font-weight: bold;
		letter-spacing: 1px;
		cursor: pointer;
		display: flex;
		align-items: center;
		gap: 0.4rem;
		transition: all 0.2s ease;
		box-shadow: 0 0 12px rgba(var(--accent-rgb), 0.2);
	}

	.hero-mount-btn:hover {
		background: var(--accent);
		color: #ffffff;
		box-shadow: 0 0 22px rgba(var(--accent-rgb), 0.55);
		transform: translateY(-1px);
	}

	.bracket {
		color: var(--accent);
	}

	.hero-mount-btn:hover .bracket {
		color: #ffffff;
	}

	.key-hint {
		font-size: 0.68rem;
		opacity: 0.8;
		background: rgba(0, 0, 0, 0.25);
		padding: 0.1rem 0.35rem;
		border-radius: 2px;
	}

	/* Right: Tracklist Sidebar */
	.tracklist-sidebar {
		display: flex;
		flex-direction: column;
		background: rgba(0, 0, 0, 0.12);
	}

	:global([data-theme='light']) .tracklist-sidebar {
		background: rgba(0, 0, 0, 0.025);
	}

	.sidebar-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.8rem 1.1rem;
		background: var(--deck-topbar-bg);
		border-bottom: 1px solid var(--bar-border);
		font-size: 0.75rem;
	}

	.sidebar-title {
		color: var(--accent);
		font-weight: bold;
		letter-spacing: 1px;
	}

	.sidebar-counter {
		color: var(--text-muted);
		font-size: 0.7rem;
	}

	.sidebar-items {
		position: relative;
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		scrollbar-width: thin;
		scrollbar-color: rgba(var(--accent-rgb), 0.4) transparent;
	}

	.track-item {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem 1rem;
		background: none;
		border: none;
		border-left: 3px solid transparent;
		border-bottom: 1px solid var(--bar-border);
		text-align: left;
		cursor: pointer;
		font-family: inherit;
		color: var(--text-secondary);
		transition: all 0.16s ease;
		width: 100%;
	}

	.track-item:last-child {
		border-bottom: none;
	}

	.track-item:hover {
		background: var(--deck-item-hover);
		color: var(--text-primary);
	}

	.track-item.is-active {
		background: var(--deck-item-hover);
		color: var(--text-primary);
		border-left-color: var(--accent);
		padding-left: 1.25rem;
	}

	.track-marker {
		color: var(--accent);
		width: 10px;
		font-weight: bold;
		flex-shrink: 0;
	}

	.track-slot {
		color: var(--accent);
		font-size: 0.8rem;
		font-weight: bold;
		flex-shrink: 0;
		opacity: 0.85;
	}

	.track-info {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: 0.15rem;
	}

	.track-title {
		font-weight: 700;
		font-size: 0.9rem;
		color: var(--text-primary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		text-transform: uppercase;
		transition: color 0.15s ease;
	}

	.track-item.is-active .track-title,
	.track-item:hover .track-title {
		color: var(--accent);
	}

	.track-sub {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.68rem;
		color: var(--text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.track-cat {
		color: var(--accent);
		opacity: 0.75;
	}

	.sidebar-hint {
		padding: 0.5rem 0.8rem;
		border-top: 1px solid var(--bar-border);
		font-size: 0.65rem;
		color: var(--text-muted);
		text-align: center;
		letter-spacing: 0.5px;
		background: var(--deck-topbar-bg);
	}

	/* Responsive Media Queries */
	@media (max-width: 768px) {
		.magazine-split {
			grid-template-columns: 1fr;
			height: auto;
		}

		.hero-showcase {
			border-right: none;
			border-bottom: 1px solid var(--bar-border);
			padding: 1.2rem;
			height: auto;
		}

		.hero-title {
			font-size: 1.35rem;
		}

		.sidebar-items {
			max-height: 220px;
		}
	}
</style>
