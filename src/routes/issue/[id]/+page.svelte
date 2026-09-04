<script lang="ts">
	import { goto } from '$app/navigation';
	import { base } from '$app/paths';
	import { onMount, onDestroy } from 'svelte';
	import { appState } from '$lib/physics.svelte';

	import TextViewer from '$components/TextViewer.svelte';
	import StatusBar from '$components/StatusBar.svelte';
	import TocOverlay from '$components/TocOverlay.svelte';
	import DiskmagLoader from '$components/DiskmagLoader.svelte';

	let { data } = $props();

	let content = $derived(data.content);
	let tocItems: { text: string; id: number }[] = $derived(data.tocItems || []);
	let articleTitle = $derived(data.title);

	let viewer: { getOffset: (id: number) => number } | undefined = $state();
	let audioEl = $state<HTMLAudioElement>();
	let frameId: number;

	// Scroll track interaction state
	let isTrackDragging = $state(false);

	// Show header when scrolled past 300px
	let showSticky = $derived(appState.y < -300);

	const musicSrc = $derived(appState.currentTrackUrl);

	// Dynamically compute currently reading section
	let activeTocId = $derived.by(() => {
		if (!tocItems?.length || !viewer) return 0;
		const currentScroll = -appState.y;
		const triggerThreshold = currentScroll + (appState.viewport || 800) * 0.35;

		let active = tocItems[0]?.id ?? 0;
		for (const item of tocItems) {
			if (!item) continue;
			const offset = viewer.getOffset(item.id);
			if (offset <= triggerThreshold) {
				active = item.id;
			} else {
				break;
			}
		}
		return active;
	});

	// Dynamically compute chapter marks with normalized relative offsets
	let chapterMarks = $derived.by(() => {
		if (!tocItems?.length || !viewer || appState.height <= 0) return [];
		const maxScroll = Math.abs(appState.maxScroll);
		if (maxScroll <= 0) return [];

		return tocItems.map((item, idx) => {
			const offset = viewer?.getOffset(item.id) ?? 0;
			const percent = Math.min(100, Math.max(0, (offset / maxScroll) * 100));
			return {
				id: item.id,
				index: idx + 1,
				text: item.text,
				offset,
				percent
			};
		});
	});

	function jumpToChapter(offset: number) {
		appState.scrollTo(-offset);
	}

	onMount(() => {
		appState.y = 0;
		appState.velocity = 0;
		appState.isPlaying = true;
		appState.audioActive = true;
		if (data.music) {
			appState.selectTrackForIssue(data.music);
		}

		const loop = () => {
			if (appState.isPlaying) {
				appState.update();
			}
			frameId = requestAnimationFrame(loop);
		};
		loop();
	});

	onDestroy(() => {
		if (typeof window !== 'undefined' && frameId) {
			cancelAnimationFrame(frameId);
		}
		appState.isPlaying = false;
	});

	$effect(() => {
		if (!audioEl) return;
		const src = musicSrc; // Reactive track url dependency
		if (appState.audioActive) {
			if (audioEl.src !== src && !audioEl.src.endsWith(src)) {
				audioEl.src = src;
				audioEl.load();
			}
			audioEl.play().catch(() => {});
		} else {
			audioEl.pause();
		}
	});

	function handleFirstInteraction() {
		if (appState.audioActive && audioEl && audioEl.paused) {
			audioEl.play().catch(() => {});
		}
	}

	function handleKey(e: KeyboardEvent) {
		handleFirstInteraction();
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

		if (e.code === 'Backspace') {
			goto(`${base}/`);
			return;
		}
		if (e.code === 'Escape' || e.code === 'KeyT') {
			e.preventDefault();
			appState.isMenuOpen = !appState.isMenuOpen;
			return;
		}
		if (e.code === 'KeyI') {
			e.preventDefault();
			appState.toggleTrackInfo();
			return;
		}
		if (e.code === 'KeyB') {
			e.preventDefault();
			appState.toggleBar();
			return;
		}
		if (e.code === 'KeyN' || e.code === 'BracketRight') {
			e.preventDefault();
			appState.nextTrack();
			return;
		}
		if (e.code === 'KeyP' || e.code === 'BracketLeft') {
			e.preventDefault();
			appState.prevTrack();
			return;
		}
		if (appState.handleKeyDown(e.code)) {
			e.preventDefault();
		}
		appState.keys.add(e.code);
	}

	function handleWheel(e: WheelEvent) {
		handleFirstInteraction();
		e.preventDefault();
		appState.handleWheel(e);
	}

	function handlePointerDown(e: PointerEvent) {
		handleFirstInteraction();
		// Allow normal desktop mouse text selection on content
		if (e.pointerType === 'mouse') {
			const target = e.target as HTMLElement | null;
			if (
				target?.closest(
					'a, button, input, pre, code, p, h1, h2, h3, blockquote, .toc-window, .scroll-track-container'
				)
			) {
				return;
			}
		}
		appState.startDrag(e.clientY);
	}

	function handleTrackPointerDown(e: PointerEvent) {
		isTrackDragging = true;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
		scrubTrack(e);
	}

	function handleTrackPointerMove(e: PointerEvent) {
		if (!isTrackDragging) return;
		scrubTrack(e);
	}

	function handleTrackPointerUp(e: PointerEvent) {
		isTrackDragging = false;
	}

	function scrubTrack(e: PointerEvent) {
		const rail = document.querySelector('.scroll-track-rail') as HTMLElement | null;
		if (!rail) return;
		const rect = rail.getBoundingClientRect();
		const ratio = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
		appState.scrollTo(-ratio * Math.abs(appState.maxScroll));
	}
</script>

<svelte:window onkeydown={handleKey} onkeyup={(e) => appState.keys.delete(e.code)} />

<!-- Demoscene Decrunching/Loading Transition -->
<DiskmagLoader issueTitle={articleTitle} />

<!-- Reading Progress Bar with Chapter Marks -->
<div
	class="top-progress-rail"
	class:under-sticky={showSticky}
	class:hidden={appState.isMenuOpen}
	role="progressbar"
	aria-label="Article reading progress"
	aria-valuenow={Math.round(appState.progressRatio * 100)}
	aria-valuemin={0}
	aria-valuemax={100}
>
	<div class="top-progress-fill" style:width="{appState.progressRatio * 100}%"></div>
	<div class="top-chapter-marks">
		{#each chapterMarks as ch}
			<button
				type="button"
				class="top-chapter-pip"
				class:active={ch.id === activeTocId}
				class:passed={ch.percent <= appState.progressRatio * 100}
				style:left="{ch.percent}%"
				onclick={() => jumpToChapter(ch.offset)}
				title="Chapter {ch.index}: {ch.text}"
			>
				<span class="pip-notch"></span>
				<div class="pip-tooltip">
					<span class="pip-index">CH.{ch.index.toString().padStart(2, '0')}</span>
					<span class="pip-name">{ch.text}</span>
				</div>
			</button>
		{/each}
	</div>
</div>

<div
	class="reader-container"
	role="application"
	onwheel={handleWheel}
	onpointerdown={handlePointerDown}
	onpointermove={(e) => appState.drag(e.clientY)}
	onpointerup={() => appState.endDrag()}
	onpointercancel={() => appState.endDrag()}
>
	<div class="sticky-header" class:visible={showSticky}>
		<div class="header-nav">
			<button class="back-btn" onclick={() => goto(`${base}/`)}> ← INDEX </button>
			<button
				class="toc-btn"
				class:active={appState.isMenuOpen}
				onclick={() => (appState.isMenuOpen = !appState.isMenuOpen)}
				title="Table of Contents (T / Esc)"
			>
				☰ TOC
			</button>
		</div>
		<span class="sticky-title">{articleTitle}</span>
		<div class="spacer"></div>
	</div>

	<TextViewer
		bind:this={viewer}
		chunks={content}
		metadata={data.metadata}
		activeId={activeTocId}
		onReady={() => {}}
	/>

	<!-- Retro Diskmag Scroll Track (Right Margin) -->
	<div
		class="scroll-track-container"
		role="slider"
		tabindex="0"
		aria-label="Article scroll position"
		aria-orientation="vertical"
		aria-valuenow={Math.round(appState.progressRatio * 100)}
		aria-valuemin={0}
		aria-valuemax={100}
		onpointerdown={handleTrackPointerDown}
		onpointermove={handleTrackPointerMove}
		onpointerup={handleTrackPointerUp}
		onpointercancel={handleTrackPointerUp}
		title="Scroll track - drag or click to jump"
	>
		<div class="scroll-track-rail">
			<div class="scroll-track-thumb" style:top="{appState.progressRatio * 100}%">
				<div class="thumb-marker"></div>
			</div>

			<!-- Dynamic Chapter Marks on Vertical Rail -->
			<div class="rail-chapter-marks">
				{#each chapterMarks as ch}
					<button
						type="button"
						class="rail-chapter-pip"
						class:active={ch.id === activeTocId}
						class:passed={ch.percent <= appState.progressRatio * 100}
						style:top="{ch.percent}%"
						onclick={(e) => {
							e.stopPropagation();
							jumpToChapter(ch.offset);
						}}
						title="Chapter {ch.index}: {ch.text}"
					>
						<span class="rail-pip-dash"></span>
						<span class="rail-pip-idx">{ch.index}</span>
						<div class="rail-pip-tooltip">
							<span class="rail-tt-num">CH.{ch.index.toString().padStart(2, '0')}</span>
							<span class="rail-tt-name">{ch.text}</span>
						</div>
					</button>
				{/each}
			</div>
		</div>
	</div>

	<TocOverlay
		items={tocItems}
		activeId={activeTocId}
		onJump={(id: number) => {
			if (viewer) {
				const offset = viewer.getOffset(id);
				appState.scrollTo(-offset);
			}
			appState.isMenuOpen = false;
		}}
	/>

	<StatusBar audio={audioEl} />

	<audio bind:this={audioEl} src={musicSrc} loop crossorigin="anonymous"></audio>
</div>

<style>
	.reader-container {
		width: 100%;
		height: 100%;
		touch-action: none;
		position: relative;
	}

	/* --- STICKY HEADER STYLES --- */
	.sticky-header {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: 64px;
		background: var(--bar-bg);
		border-bottom: 1px solid var(--bar-border);
		color: var(--text-primary);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 1.5rem;
		z-index: 5000;
		transform: translateY(-100%);
		transition:
			transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
			background-color 0.5s,
			border-color 0.5s;
		font-family: monospace;
	}

	.sticky-header.visible {
		transform: translateY(0);
	}

	.header-nav {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}

	.back-btn {
		background: none;
		border: 1px solid var(--accent);
		color: var(--accent);
		padding: 0.4rem 0.8rem;
		font-family: inherit;
		font-size: 0.8rem;
		cursor: pointer;
		transition: all 0.2s;
		text-transform: uppercase;
		letter-spacing: 1px;
	}

	.back-btn:hover {
		background: var(--accent);
		color: var(--bg-color);
	}

	.toc-btn {
		background: none;
		border: 1px solid var(--bar-border);
		color: var(--text-primary);
		padding: 0.4rem 0.8rem;
		font-family: inherit;
		font-size: 0.8rem;
		cursor: pointer;
		transition: all 0.2s;
		text-transform: uppercase;
		letter-spacing: 1px;
	}

	.toc-btn:hover,
	.toc-btn.active {
		border-color: var(--accent);
		color: var(--accent);
		background: rgba(var(--accent-rgb), 0.1);
	}

	.sticky-title {
		font-weight: bold;
		text-transform: uppercase;
		font-size: 0.9rem;
		letter-spacing: 1px;
		opacity: 0.8;
	}

	.spacer {
		width: 160px;
	}

	/* --- RETRO SCROLL TRACK (Right margin) --- */
	.scroll-track-container {
		position: fixed;
		right: 1.2rem;
		top: 20vh;
		bottom: 25vh;
		width: 28px;
		z-index: 200;
		cursor: pointer;
		user-select: none;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: opacity 0.3s;
	}

	.scroll-track-rail {
		position: relative;
		width: 4px;
		height: 100%;
		background: rgba(125, 125, 125, 0.25);
		border-radius: 2px;
	}

	.scroll-track-thumb {
		position: absolute;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 14px;
		height: 14px;
		pointer-events: none;
		transition: top 0.05s linear;
	}

	.thumb-marker {
		width: 100%;
		height: 100%;
		background: var(--accent);
		border: 2px solid var(--bg-color);
		box-shadow: 0 0 8px var(--accent);
		border-radius: 50%;
	}

	/* --- TOP READING PROGRESS RAIL --- */
	.top-progress-rail {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: 4px;
		z-index: 9000;
		background: rgba(125, 125, 125, 0.15);
		backdrop-filter: blur(4px);
		transition:
			top 0.3s cubic-bezier(0.16, 1, 0.3, 1),
			height 0.15s ease,
			opacity 0.2s ease,
			visibility 0.2s ease;
		cursor: pointer;
	}

	.top-progress-rail.hidden {
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}

	.top-progress-rail:hover {
		height: 8px;
	}

	.top-progress-rail.under-sticky {
		top: 64px;
	}

	.top-progress-fill {
		height: 100%;
		background: linear-gradient(90deg, var(--accent), var(--accent-hover, var(--accent)));
		box-shadow: 0 0 10px var(--accent);
		transition: width 0.05s linear;
	}

	.top-chapter-marks {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.top-chapter-pip {
		position: absolute;
		top: 0;
		bottom: 0;
		transform: translateX(-50%);
		width: 14px;
		height: 100%;
		background: none;
		border: none;
		padding: 0;
		cursor: pointer;
		pointer-events: auto;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.pip-notch {
		width: 2px;
		height: 100%;
		background: rgba(255, 255, 255, 0.5);
		transition: all 0.2s ease;
	}

	.top-chapter-pip:hover .pip-notch,
	.top-chapter-pip.active .pip-notch {
		width: 4px;
		background: var(--accent);
		box-shadow: 0 0 8px var(--accent);
	}

	.pip-tooltip {
		position: absolute;
		top: 100%;
		left: 50%;
		transform: translateX(-50%) translateY(8px);
		background: var(--deck-bg);
		border: 1px solid var(--accent);
		color: var(--text-primary);
		padding: 0.35rem 0.65rem;
		border-radius: 4px;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		white-space: nowrap;
		pointer-events: none;
		opacity: 0;
		visibility: hidden;
		transition:
			opacity 0.2s ease,
			transform 0.2s ease;
		box-shadow: var(--card-shadow);
		display: flex;
		gap: 0.4rem;
		align-items: center;
		z-index: 9200;
	}

	.top-chapter-pip:hover .pip-tooltip {
		opacity: 1;
		visibility: visible;
		transform: translateX(-50%) translateY(3px);
	}

	.pip-index {
		color: var(--accent);
		font-weight: bold;
	}

	.pip-name {
		opacity: 0.9;
	}

	/* --- RAIL CHAPTER MARKS (Right Margin) --- */
	.rail-chapter-marks {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.rail-chapter-pip {
		position: absolute;
		right: -6px;
		transform: translateY(-50%);
		background: none;
		border: none;
		padding: 0;
		cursor: pointer;
		pointer-events: auto;
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.rail-pip-dash {
		width: 8px;
		height: 2px;
		background: rgba(125, 125, 125, 0.45);
		transition: all 0.2s;
	}

	.rail-pip-idx {
		font-family: var(--font-mono);
		font-size: 8px;
		color: var(--text-secondary);
		opacity: 0.5;
		line-height: 1;
	}

	.rail-chapter-pip:hover .rail-pip-dash,
	.rail-chapter-pip.active .rail-pip-dash {
		width: 14px;
		height: 3px;
		background: var(--accent);
		box-shadow: 0 0 8px var(--accent);
	}

	.rail-chapter-pip:hover .rail-pip-idx,
	.rail-chapter-pip.active .rail-pip-idx {
		color: var(--accent);
		opacity: 1;
		font-weight: bold;
	}

	.rail-pip-tooltip {
		position: absolute;
		right: calc(100% + 12px);
		top: 50%;
		transform: translateY(-50%) translateX(6px);
		background: var(--deck-bg);
		border: 1px solid var(--accent);
		color: var(--text-primary);
		padding: 0.35rem 0.65rem;
		border-radius: 4px;
		font-family: var(--font-mono);
		font-size: 0.72rem;
		white-space: nowrap;
		pointer-events: none;
		opacity: 0;
		visibility: hidden;
		transition:
			opacity 0.2s ease,
			transform 0.2s ease;
		box-shadow: var(--card-shadow);
		display: flex;
		gap: 0.4rem;
		align-items: center;
		z-index: 9200;
	}

	.rail-chapter-pip:hover .rail-pip-tooltip {
		opacity: 1;
		visibility: visible;
		transform: translateY(-50%) translateX(0);
	}

	.rail-tt-num {
		color: var(--accent);
		font-weight: bold;
	}

	.rail-tt-name {
		opacity: 0.9;
	}

	@media (max-width: 900px) {
		.scroll-track-container {
			display: none;
		}
	}
</style>
