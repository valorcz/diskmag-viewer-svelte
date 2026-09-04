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

	// Touch / Pointer Swipe tracking
	let touchStartX = 0;
	let touchDeltaX = $state(0);
	let isSwiping = $state(false);

	function prev() {
		if (issues.length === 0) return;
		selectedIndex = (selectedIndex - 1 + issues.length) % issues.length;
	}

	function next() {
		if (issues.length === 0) return;
		selectedIndex = (selectedIndex + 1) % issues.length;
	}

	function goTo(idx: number) {
		selectedIndex = idx;
	}

	function handleTouchStart(e: TouchEvent) {
		touchStartX = e.touches[0].clientX;
		touchDeltaX = 0;
		isSwiping = true;
	}

	function handleTouchMove(e: TouchEvent) {
		if (!isSwiping) return;
		touchDeltaX = e.touches[0].clientX - touchStartX;
	}

	function handleTouchEnd() {
		if (!isSwiping) return;
		isSwiping = false;
		if (touchDeltaX < -45) {
			next();
		} else if (touchDeltaX > 45) {
			prev();
		}
		touchDeltaX = 0;
	}

	// Calculate shortest circular distance between indices
	function getCircularOffset(idx: number, active: number, total: number): number {
		if (total <= 1) return 0;
		let diff = idx - active;
		while (diff > total / 2) diff -= total;
		while (diff < -total / 2) diff += total;
		return diff;
	}
</script>

<div
	class="carousel-container"
	role="region"
	aria-label="Diskmag Article Carousel"
	ontouchstart={handleTouchStart}
	ontouchmove={handleTouchMove}
	ontouchend={handleTouchEnd}
>
	<!-- Side Navigation Arrow: Previous -->
	<button
		type="button"
		class="nav-btn nav-btn-prev"
		onclick={prev}
		title="Previous Article (H or ←)"
		aria-label="Previous article"
	>
		<span class="nav-arrow">◄</span>
		<span class="nav-key">H</span>
	</button>

	<!-- 3D Perspective Stage -->
	<div class="carousel-stage">
		{#each issues as issue, idx}
			{@const offset = getCircularOffset(idx, selectedIndex, issues.length)}
			{@const isCurrent = offset === 0}
			{@const isPrev = offset === -1}
			{@const isNext = offset === 1}
			{@const isVisible = Math.abs(offset) <= 1}

			{#if isVisible || issues.length <= 3}
				<!-- Article Card -->
				<div
					class="carousel-card"
					class:is-active={isCurrent}
					class:is-prev={isPrev}
					class:is-next={isNext}
					style:--offset={offset}
					aria-label="Issue {issue.id}: {issue.title}"
				>
					{#if !isCurrent}
						<button
							type="button"
							class="card-focus-btn"
							onclick={() => goTo(idx)}
							title="Focus Issue #{issue.id}: {issue.title}"
							aria-label="Focus Issue #{issue.id}: {issue.title}"
						></button>
					{/if}
					<div class="card-inner">
						<!-- Card Top Sector Bar -->
						<div class="card-topbar">
							<div class="card-id-badge">
								<span class="badge-slot">SECTOR</span>
								<span class="badge-num">#{issue.id}</span>
							</div>

							{#if issue.category}
								<span class="card-category">{issue.category}</span>
							{/if}

							<span class="card-date">{issue.date || issue.created}</span>
						</div>

						<!-- Article Title & Meta -->
						<div class="card-body">
							<h2 class="card-title">
								<a
									href="{base}/issue/{issue.id}"
									tabindex={isCurrent ? 0 : -1}
									onclick={(e) => {
										e.preventDefault();
										onmount(issue);
									}}
								>
									{issue.title}
								</a>
							</h2>

							<!-- Authors -->
							{#if issue.authors && issue.authors.length > 0}
								<div class="card-authors">
									<span class="author-label">BY //</span>
									{#each issue.authors as author, aIdx}
										<span class="author-item">
											{author.name}{#if author.handle}
												<span class="author-handle">(@{author.handle})</span
												>{/if}{#if aIdx < issue.authors.length - 1},{/if}
										</span>
									{/each}
								</div>
							{/if}

							<!-- Summary Box -->
							{#if issue.summary}
								<div class="card-summary">
									<p>{issue.summary}</p>
								</div>
							{/if}

							<!-- Tags / Labels -->
							{#if issue.labels && issue.labels.length > 0}
								<div class="card-tags">
									{#each issue.labels as tag}
										<span class="tag-pill">#{tag}</span>
									{/each}
								</div>
							{/if}
						</div>

						<!-- Card Bottom Action Bar -->
						<div class="card-footer">
							<div class="footer-meta">
								{#if issue.music}
									<span class="music-pill">
										<span class="note-icon">♫</span>
										TRACK #{issue.music}
									</span>
								{/if}
							</div>

							{#if isCurrent}
								<button
									type="button"
									class="mount-action-btn"
									onclick={() => onmount(issue)}
									title="Mount and execute article"
								>
									<span class="btn-bracket">[</span>
									<span class="btn-text">MOUNT & READ</span>
									<span class="btn-key">↵ ENTER</span>
									<span class="btn-bracket">]</span>
								</button>
							{:else}
								<span class="click-select-hint">CLICK TO FOCUS</span>
							{/if}
						</div>
					</div>
				</div>
			{/if}
		{/each}
	</div>

	<!-- Side Navigation Arrow: Next -->
	<button
		type="button"
		class="nav-btn nav-btn-next"
		onclick={next}
		title="Next Article (L or →)"
		aria-label="Next article"
	>
		<span class="nav-arrow">►</span>
		<span class="nav-key">L</span>
	</button>
</div>

<!-- Sector Pips Navigation Strip -->
<div class="sector-strip" role="tablist" aria-label="Issue Selector Strip">
	<span class="strip-label">DISK SECTORS:</span>
	<div class="strip-pips">
		{#each issues as issue, idx}
			{@const isSelected = idx === selectedIndex}
			<button
				type="button"
				role="tab"
				aria-selected={isSelected}
				class="sector-pip"
				class:is-active={isSelected}
				onclick={() => goTo(idx)}
				title="Jump to Issue #{issue.id}: {issue.title}"
			>
				<span class="pip-bracket">[</span>
				<span class="pip-num">{issue.id}</span>
				<span class="pip-bracket">]</span>
			</button>
		{/each}
	</div>
</div>

<style>
	.carousel-container {
		position: relative;
		width: 100%;
		display: flex;
		align-items: center;
		padding: 1.2rem 0.5rem;
		user-select: none;
		touch-action: pan-y;
	}

	.carousel-stage {
		position: relative;
		width: 100%;
		height: 360px;
		perspective: 1100px;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
	}

	/* Nav Chevrons */
	.nav-btn {
		position: absolute;
		top: 50%;
		transform: translateY(-50%);
		z-index: 25;
		background: var(--deck-topbar-bg);
		border: 1px solid var(--bar-border);
		color: var(--text-secondary);
		padding: 0.8rem 0.6rem;
		border-radius: 4px;
		cursor: pointer;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
		font-family: var(--font-mono, monospace);
		transition: all 0.2s ease;
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
	}

	.nav-btn-prev {
		left: 0.5rem;
	}

	.nav-btn-next {
		right: 0.5rem;
	}

	.nav-btn:hover {
		color: var(--accent);
		border-color: var(--accent);
		background: rgba(var(--accent-rgb), 0.12);
		box-shadow: 0 0 14px rgba(var(--accent-rgb), 0.25);
	}

	.nav-arrow {
		font-size: 1.1rem;
		line-height: 1;
	}

	.nav-key {
		font-size: 0.65rem;
		opacity: 0.6;
		font-weight: bold;
	}

	/* 3D Coverflow Card */
	.carousel-card {
		position: absolute;
		width: 88%;
		max-width: 620px;
		height: 100%;
		display: flex;
		flex-direction: column;
		border-radius: 8px;
		background: var(--deck-bg);
		border: 1px solid var(--bar-border);
		box-shadow: var(--card-shadow);
		transition:
			transform 0.42s cubic-bezier(0.16, 1, 0.3, 1),
			opacity 0.38s ease,
			filter 0.38s ease,
			border-color 0.3s ease,
			box-shadow 0.3s ease;
		transform-style: preserve-3d;
		overflow: hidden;
	}

	/* Active Card */
	.carousel-card.is-active {
		transform: translateX(0) scale(1) translateZ(0);
		opacity: 1;
		z-index: 10;
		border-color: var(--accent);
		box-shadow:
			0 0 28px rgba(var(--accent-rgb), 0.2),
			var(--card-shadow);
	}

	/* Flanking Previous Card */
	.carousel-card.is-prev {
		transform: translateX(-68%) scale(0.85) rotateY(18deg) translateZ(-60px);
		opacity: 0.35;
		filter: blur(0.5px);
		z-index: 4;
		cursor: pointer;
	}

	.carousel-card.is-prev:hover {
		opacity: 0.65;
		filter: blur(0);
	}

	/* Flanking Next Card */
	.carousel-card.is-next {
		transform: translateX(68%) scale(0.85) rotateY(-18deg) translateZ(-60px);
		opacity: 0.35;
		filter: blur(0.5px);
		z-index: 4;
		cursor: pointer;
	}

	.carousel-card.is-next:hover {
		opacity: 0.65;
		filter: blur(0);
	}

	/* Cards further out */
	.carousel-card:not(.is-active):not(.is-prev):not(.is-next) {
		transform: translateX(calc(var(--offset) * 80%)) scale(0.7) translateZ(-120px);
		opacity: 0;
		pointer-events: none;
	}

	.card-focus-btn {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: 20;
		background: transparent;
		border: none;
		cursor: pointer;
		padding: 0;
		margin: 0;
	}

	.card-inner {
		display: flex;
		flex-direction: column;
		height: 100%;
		padding: 1.2rem 1.6rem;
		font-family: var(--font-mono, monospace);
		justify-content: space-between;
	}

	/* Topbar */
	.card-topbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.8rem;
		border-bottom: 1px solid var(--bar-border);
		padding-bottom: 0.75rem;
		font-size: 0.75rem;
	}

	.card-id-badge {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-weight: 800;
		color: var(--accent);
		letter-spacing: 1px;
	}

	.badge-slot {
		font-size: 0.68rem;
		opacity: 0.7;
	}

	.badge-num {
		background: rgba(var(--accent-rgb), 0.15);
		border: 1px solid var(--accent);
		padding: 0.1rem 0.4rem;
		border-radius: 3px;
	}

	.card-category {
		color: var(--accent);
		text-transform: uppercase;
		font-size: 0.72rem;
		letter-spacing: 0.5px;
		background: rgba(var(--accent-rgb), 0.08);
		padding: 0.15rem 0.5rem;
		border-radius: 3px;
		border: 1px solid rgba(var(--accent-rgb), 0.25);
	}

	.card-date {
		color: var(--text-muted);
		font-size: 0.72rem;
	}

	/* Body */
	.card-body {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 0.65rem;
		padding: 0.8rem 0;
	}

	.card-title {
		margin: 0;
		font-family: var(--font-sans, sans-serif);
		font-size: 1.55rem;
		font-weight: 900;
		line-height: 1.2;
		letter-spacing: -0.01em;
		text-transform: uppercase;
	}

	.card-title a {
		color: var(--text-primary);
		text-decoration: none;
		transition: color 0.2s ease;
	}

	.card-title a:hover,
	.is-active .card-title a:focus {
		color: var(--accent);
	}

	.card-authors {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.76rem;
		color: var(--text-secondary);
	}

	.author-label {
		color: var(--accent);
		font-weight: bold;
	}

	.author-handle {
		color: var(--text-muted);
		margin-left: 0.2rem;
	}

	.card-summary {
		background: rgba(var(--accent-rgb), 0.04);
		border-left: 3px solid var(--accent);
		padding: 0.6rem 0.9rem;
		border-radius: 0 4px 4px 0;
	}

	.card-summary p {
		margin: 0;
		font-family: var(--font-sans, sans-serif);
		font-size: 0.88rem;
		line-height: 1.45;
		color: var(--text-secondary);
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.card-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 0.2rem;
	}

	.tag-pill {
		font-size: 0.68rem;
		color: var(--accent-secondary, var(--accent));
		background: rgba(var(--accent-secondary-rgb, var(--accent-rgb)), 0.08);
		border: 1px solid rgba(var(--accent-secondary-rgb, var(--accent-rgb)), 0.25);
		padding: 0.1rem 0.4rem;
		border-radius: 3px;
		letter-spacing: 0.3px;
	}

	/* Footer */
	.card-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		border-top: 1px solid var(--bar-border);
		padding-top: 0.75rem;
	}

	.footer-meta {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}

	.music-pill {
		font-size: 0.7rem;
		color: var(--accent);
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-weight: bold;
	}

	.mount-action-btn {
		background: rgba(var(--accent-rgb), 0.16);
		border: 1px solid var(--accent);
		color: var(--text-primary);
		padding: 0.45rem 0.9rem;
		border-radius: 4px;
		font-family: var(--font-mono, monospace);
		font-size: 0.78rem;
		font-weight: bold;
		letter-spacing: 1px;
		cursor: pointer;
		display: flex;
		align-items: center;
		gap: 0.4rem;
		transition: all 0.2s ease;
		box-shadow: 0 0 10px rgba(var(--accent-rgb), 0.15);
	}

	.mount-action-btn:hover {
		background: var(--accent);
		color: #ffffff;
		box-shadow: 0 0 20px rgba(var(--accent-rgb), 0.5);
		transform: translateY(-1px);
	}

	.btn-bracket {
		color: var(--accent);
	}

	.mount-action-btn:hover .btn-bracket {
		color: #ffffff;
	}

	.btn-key {
		font-size: 0.68rem;
		opacity: 0.75;
		background: rgba(0, 0, 0, 0.25);
		padding: 0.1rem 0.3rem;
		border-radius: 2px;
	}

	.click-select-hint {
		font-size: 0.7rem;
		color: var(--accent);
		opacity: 0.6;
		letter-spacing: 1px;
		font-weight: bold;
	}

	/* Sector Strip Navigation */
	.sector-strip {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.8rem;
		padding: 0.7rem 1.2rem;
		background: var(--deck-topbar-bg);
		border-top: 1px solid var(--bar-border);
		font-family: var(--font-mono, monospace);
		font-size: 0.72rem;
		flex-wrap: wrap;
	}

	.strip-label {
		color: var(--text-muted);
		font-weight: bold;
		letter-spacing: 1px;
	}

	.strip-pips {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		flex-wrap: wrap;
	}

	.sector-pip {
		background: none;
		border: 1px solid transparent;
		color: var(--text-secondary);
		font-family: inherit;
		font-size: 0.75rem;
		padding: 0.2rem 0.45rem;
		border-radius: 3px;
		cursor: pointer;
		display: flex;
		align-items: center;
		gap: 0.15rem;
		transition: all 0.15s ease;
	}

	.sector-pip:hover {
		color: var(--accent);
		border-color: rgba(var(--accent-rgb), 0.3);
		background: rgba(var(--accent-rgb), 0.08);
	}

	.sector-pip.is-active {
		color: var(--accent);
		border-color: var(--accent);
		background: rgba(var(--accent-rgb), 0.18);
		font-weight: bold;
		box-shadow: 0 0 10px rgba(var(--accent-rgb), 0.3);
	}

	.pip-bracket {
		opacity: 0.5;
	}

	.sector-pip.is-active .pip-bracket {
		opacity: 1;
	}

	@media (max-width: 640px) {
		.carousel-stage {
			height: 380px;
		}

		.carousel-card {
			width: 92%;
		}

		.carousel-card.is-prev {
			transform: translateX(-90%) scale(0.85) translateZ(-60px);
			opacity: 0.15;
		}

		.carousel-card.is-next {
			transform: translateX(90%) scale(0.85) translateZ(-60px);
			opacity: 0.15;
		}

		.card-inner {
			padding: 1rem 1.1rem;
		}

		.card-title {
			font-size: 1.25rem;
		}

		.card-category {
			display: none;
		}

		.nav-btn {
			padding: 0.5rem 0.4rem;
		}
	}
</style>
