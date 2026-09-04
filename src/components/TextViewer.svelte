<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { appState } from '$lib/physics.svelte';
	import { VirtualScroller } from '$lib/virtual.svelte';
	import { isFictionArticle } from '$lib/utils/fiction';

	let {
		chunks,
		onReady,
		metadata,
		activeId = 0
	}: {
		chunks: string[];
		onReady: (s: VirtualScroller) => void;
		metadata?: any;
		activeId?: number;
	} = $props();
	const scroller = new VirtualScroller();

	let isFiction = $derived(isFictionArticle(metadata));
	let isEnhancedDialogueActive = $derived(
		isFiction && (appState.config.enhanceFictionDialogue ?? true)
	);

	let sharedObserver: ResizeObserver | null = null;

	onMount(() => {
		sharedObserver = new ResizeObserver((entries) => {
			for (const entry of entries) {
				const target = entry.target as HTMLElement;
				const idAttr = target.dataset.chunkId;
				if (idAttr !== undefined) {
					const id = parseInt(idAttr, 10);
					// Use borderBoxSize or contentRect height
					const h = entry.contentRect.height;
					scroller.updateHeight(id, h);
				}
			}
		});
	});

	onDestroy(() => {
		sharedObserver?.disconnect();
	});

	$effect(() => {
		scroller.setChunks(chunks);
		if (chunks.length > 0) onReady(scroller);
	});

	$effect(() => {
		appState.height = scroller.totalHeight;
	});

	let visibleData = $derived(scroller.getVisible(appState.y, appState.viewport));

	function measure(node: HTMLElement, id: number) {
		node.dataset.chunkId = id.toString();
		sharedObserver?.observe(node);
		return {
			destroy: () => {
				sharedObserver?.unobserve(node);
			}
		};
	}

	export function getOffset(id: number): number {
		return scroller.getOffset(id);
	}
</script>

<div id="scroll-container" class:debug-mode={appState.config.debug}>
	<div
		id="content"
		class:fiction-article={isFiction}
		class:enhanced-dialogue={isEnhancedDialogueActive}
		style:transform="translateY({appState.y.toFixed(1)}px)"
	>
		{#each visibleData.items as chunk (chunk.id)}
			{@const isH1 = chunk.html.includes('<h1')}
			{@const h2Match = !isH1 && chunk.html.match(/^<h2[^>]*>([\s\S]*?)<\/h2>/i)}
			{@const h2CleanText = h2Match ? h2Match[1].replace(/<[^>]+>/g, '').trim() : null}
			{@const isSectionActive = activeId === chunk.id}

			<div
				class="content-chunk"
				class:is-active-section={isSectionActive}
				style:position="absolute"
				style:top="{chunk.y}px"
				style:width="100%"
				use:measure={chunk.id}
			>
				{#if h2CleanText}
					<!-- Demoscene Ghost Header Watermark & Laser Sweep Layer -->
					<div class="ghost-header-wrap" aria-hidden="true">
						<div class="ghost-header-text" class:beam-active={isSectionActive}>
							{h2CleanText}
						</div>
						<div class="laser-track">
							<div class="laser-sweep" class:beam-active={isSectionActive}></div>
						</div>
					</div>
				{/if}

				{#if isH1}
					{@const h1Match = chunk.html.match(/^(<h1[\s\S]*?<\/h1>)([\s\S]*)$/i)}
					{@const h1Html = h1Match ? h1Match[1] : chunk.html}
					{@const restHtml = h1Match ? h1Match[2] : ''}
					<div class="article-title-header">
						<div class="demomode-tag">
							// {metadata?.category ? metadata.category.toUpperCase() : 'TRANSMISSION ARCHIVE'} //
						</div>
						<div class="title-h1">{@html h1Html}</div>
						{#if metadata && (metadata.authors?.length || metadata.created || metadata.labels?.length)}
							<div class="editorial-byline">
								{#if metadata.authors && metadata.authors.length > 0}
									<div class="byline-group">
										<span class="byline-label">BY</span>
										{#each metadata.authors as author, i}
											<span class="byline-author">
												<span class="author-name">{author.name}</span>
												{#if author.handle}
													<span class="author-handle">(@{author.handle})</span>
												{/if}
												{#if i < metadata.authors.length - 1}<span class="byline-bullet">·</span
													>{/if}
											</span>
										{/each}
									</div>
								{/if}
								{#if metadata.created}
									<div class="byline-group dates">
										<span class="byline-date">PUBLISHED: {metadata.created}</span>
										{#if metadata.updated}
											<span class="byline-bullet">·</span>
											<span class="byline-date updated">UPDATED: {metadata.updated}</span>
										{/if}
									</div>
								{/if}
								{#if metadata.labels && metadata.labels.length > 0}
									<div class="byline-group tags">
										{#each metadata.labels as label}
											<span class="tag-chip">#{label}</span>
										{/each}
									</div>
								{/if}
							</div>
						{/if}
						{#if restHtml.trim()}
							<div class="title-rest">{@html restHtml}</div>
						{/if}
					</div>
				{:else if chunk.html.includes('class="end-marker"')}
					<div class="footer-chunk">
						<div class="end-terminal-stamp">
							<div class="end-ascii-rule">
								//////////////////////////////////////////////////////////
							</div>
							<div class="end-badge">// END OF TRANSMISSION //</div>
							<div class="end-meta">ALL BUFFER SEGMENTS LOADED // CHECKSUM: OK</div>
							<div class="end-ascii-rule">
								//////////////////////////////////////////////////////////
							</div>
						</div>
					</div>
				{:else}
					{@html chunk.html}
				{/if}

				{#if appState.config.debug}
					<div class="debug-overlay">
						<span>ID: {chunk.id}</span>
						<span>Y: {chunk.y.toFixed(0)}</span>
						<span>H: {chunk.h.toFixed(0)}</span>
					</div>
				{/if}
			</div>
		{/each}
	</div>
</div>

<style>
	#content {
		position: relative;
		width: 100%;
		will-change: transform;
	}

	/* --- GHOST HEADER & LASER SWEEP (Demoscene Section Transition) --- */

	.ghost-header-wrap {
		position: absolute;
		top: 0;
		left: -0.5rem;
		right: -0.5rem;
		height: 7rem;
		pointer-events: none;
		user-select: none;
		overflow: hidden;
		z-index: -1;
	}

	.ghost-header-text {
		position: absolute;
		top: 0.9rem;
		left: 0;
		width: 100%;
		font-family: var(--font-sans, sans-serif);
		font-weight: 900;
		font-size: clamp(2.8rem, 6vw, 5.2rem);
		text-transform: uppercase;
		letter-spacing: -0.02em;
		line-height: 0.9;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		color: var(--accent);
		opacity: 0.03;
		transform: scale(1) translateY(0);
		transform-origin: left top;
		transition:
			opacity 0.4s ease,
			transform 0.4s ease;
	}

	:global([data-theme='light']) .ghost-header-text {
		color: var(--text-primary);
		opacity: 0.025;
	}

	.ghost-header-text.beam-active {
		animation: ghostZoom 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	}

	@keyframes ghostZoom {
		0% {
			opacity: 0;
			transform: scale(1.25) translateY(-12px);
			filter: blur(4px);
		}
		35% {
			opacity: 0.12;
			filter: blur(1px);
		}
		100% {
			opacity: 0.045;
			transform: scale(1) translateY(0);
			filter: blur(0);
		}
	}

	:global([data-theme='light']) .ghost-header-text.beam-active {
		animation: ghostZoomLight 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	}

	@keyframes ghostZoomLight {
		0% {
			opacity: 0;
			transform: scale(1.25) translateY(-12px);
			filter: blur(4px);
		}
		35% {
			opacity: 0.07;
			filter: blur(1px);
		}
		100% {
			opacity: 0.03;
			transform: scale(1) translateY(0);
			filter: blur(0);
		}
	}

	/* Laser Sweep line along the H2 section divider */
	.laser-track {
		position: absolute;
		top: calc(3.5rem - 1px);
		left: 0;
		right: 0;
		height: 2px;
		overflow: hidden;
		pointer-events: none;
	}

	.laser-sweep {
		width: 100%;
		height: 100%;
		opacity: 0;
		transform: translateX(-100%);
		background: linear-gradient(
			90deg,
			transparent 0%,
			rgba(var(--accent-rgb), 0.3) 25%,
			var(--accent) 50%,
			#ffffff 75%,
			var(--accent) 85%,
			transparent 100%
		);
		box-shadow:
			0 0 10px rgba(var(--accent-rgb), 0.8),
			0 0 20px var(--accent);
	}

	:global([data-theme='light']) .laser-sweep {
		box-shadow: 0 0 6px rgba(var(--accent-rgb), 0.4);
		background: linear-gradient(
			90deg,
			transparent 0%,
			rgba(var(--accent-rgb), 0.2) 25%,
			var(--accent) 50%,
			var(--accent-hover) 75%,
			var(--accent) 85%,
			transparent 100%
		);
	}

	.laser-sweep.beam-active {
		animation: laserBeam 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	}

	@keyframes laserBeam {
		0% {
			opacity: 0;
			transform: translateX(-100%) scaleX(0.2);
		}
		25% {
			opacity: 1;
			transform: translateX(-10%) scaleX(0.8);
		}
		65% {
			opacity: 1;
			transform: translateX(55%) scaleX(1);
		}
		100% {
			opacity: 0;
			transform: translateX(120%) scaleX(0.4);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.ghost-header-text.beam-active {
			animation: none;
			opacity: 0.04;
			transform: none;
		}

		.laser-sweep.beam-active {
			animation: none;
			opacity: 0;
		}
	}

	.article-title-header {
		margin-bottom: 2.5rem;
	}

	.demomode-tag {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		letter-spacing: 2px;
		color: var(--accent);
		font-weight: bold;
		opacity: 0.85;
		margin-bottom: 0.6rem;
	}

	.title-h1 {
		flex: 1;
	}

	.title-rest {
		margin-top: 2rem;
	}

	.editorial-byline {
		margin-top: 1.2rem;
		padding: 0.85rem 1.1rem;
		background: rgba(255, 255, 255, 0.02);
		border-left: 3px solid var(--accent);
		border-top: 1px solid var(--bar-border);
		border-right: 1px solid var(--bar-border);
		border-bottom: 1px solid var(--bar-border);
		border-radius: 0 4px 4px 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.8rem 1.4rem;
		align-items: center;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--text-secondary);
	}

	.byline-group {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-wrap: wrap;
	}

	.byline-label {
		color: var(--accent);
		font-weight: bold;
		font-size: 0.7rem;
		letter-spacing: 0.5px;
	}

	.author-name {
		color: var(--text-primary);
		font-weight: 600;
	}

	.author-handle {
		color: var(--accent);
		opacity: 0.85;
		font-size: 0.72rem;
	}

	.byline-bullet {
		opacity: 0.4;
	}

	.byline-date {
		font-size: 0.72rem;
		opacity: 0.8;
	}

	.byline-date.updated {
		color: var(--accent);
		opacity: 0.9;
	}

	.tag-chip {
		background: rgba(var(--accent-secondary-rgb, var(--accent-rgb)), 0.1);
		border: 1px solid rgba(var(--accent-secondary-rgb, var(--accent-rgb)), 0.3);
		color: var(--accent-secondary, var(--accent));
		padding: 0.15rem 0.45rem;
		border-radius: 3px;
		font-size: 0.68rem;
		letter-spacing: 0.5px;
	}

	/* FOOTER STYLES */
	.footer-chunk {
		min-height: 200px;
		display: flex;
		justify-content: center;
		align-items: center;
		padding: 3rem 0;
	}

	.end-terminal-stamp {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--font-mono);
		text-align: center;
	}

	.end-ascii-rule {
		color: var(--accent);
		letter-spacing: 2px;
		font-size: 0.75rem;
		opacity: 0.35;
	}

	.end-badge {
		font-size: 1.15rem;
		font-weight: 900;
		color: var(--accent);
		letter-spacing: 2px;
	}

	.end-meta {
		font-size: 0.75rem;
		color: var(--text-secondary);
		letter-spacing: 1px;
		opacity: 0.6;
	}

	/* Debug Styles */
	.debug-mode .content-chunk {
		outline: 1px dashed red;
		background: rgba(255, 0, 0, 0.05);
	}
	.debug-overlay {
		position: absolute;
		top: 0;
		right: 0;
		background: red;
		color: white;
		font-family: monospace;
		font-size: 10px;
		padding: 2px 4px;
		z-index: 100;
		pointer-events: none;
	}
</style>
