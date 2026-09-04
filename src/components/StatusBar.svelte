<script lang="ts">
	import { appState } from '$lib/physics.svelte';
	import AudioVisualizer from './AudioVisualizer.svelte';

	let { audio = undefined }: { audio?: HTMLAudioElement } = $props();
</script>

<div
	id="status-bar"
	class:compact={!appState.config.enableVisualizer}
	class:deck-open={appState.isTrackInfoOpen}
	class:is-collapsed={appState.isBarCollapsed}
>
	{#if appState.isTrackInfoOpen}
		<!-- Retro Sound Tracker / Audio Deck Rack -->
		<div
			class="track-deck-rack"
			role="region"
			aria-label="Audio Track Player"
			onmouseenter={() => appState.keepTrackInfoOpen()}
			onmouseleave={() => appState.flashTrackInfo(3500)}
		>
			<div class="deck-track-info">
				<span class="deck-badge">♫ SOUND TRACKER</span>
				<span class="deck-track-idx"
					>[{appState.currentTrack.id}/{String(appState.playlist.length).padStart(2, '0')}]</span
				>
				<span class="deck-track-title">{appState.currentTrack.title}</span>
				<span class="deck-track-artist">// {appState.currentTrack.artist}</span>
			</div>

			<div class="deck-playlist-pills">
				{#each appState.playlist as track, idx}
					<button
						type="button"
						class="deck-chip"
						class:active={idx === appState.currentTrackIndex}
						onclick={() => appState.selectTrack(idx)}
						title="Play {track.title}"
					>
						<span class="chip-dot">{idx === appState.currentTrackIndex ? '▶' : '·'}</span>
						<span class="chip-idx">{track.id}</span>
						<span class="chip-title">{track.title}</span>
					</button>
				{/each}
			</div>

			<div class="deck-ctrls">
				<button class="deck-btn" onclick={() => appState.prevTrack()} title="Previous Track (P)">
					⏮ PREV
				</button>
				<button class="deck-btn" onclick={() => appState.nextTrack()} title="Next Track (N)">
					NEXT ⏭
				</button>
				<button
					class="deck-close-btn"
					onclick={() => appState.toggleTrackInfo()}
					title="Close Deck (I)"
				>
					✕
				</button>
			</div>
		</div>
	{/if}

	{#if appState.config.enableVisualizer}
		<div class="status-row top">
			{#if audio}
				<AudioVisualizer {audio} />
			{:else}
				<div class="vis-placeholder"></div>
			{/if}
		</div>
	{/if}

	<div class="status-row bottom">
		<div class="status-group left">
			<button
				class="status-pill"
				class:active={appState.isMenuOpen}
				onclick={() => (appState.isMenuOpen = !appState.isMenuOpen)}
				title="Table of Contents (T / Esc)"
			>
				<span class="icon">☰</span>
				<span>TOC</span>
			</button>
			<button
				class="status-pill"
				class:active={appState.audioActive}
				onclick={() => appState.toggleAudio()}
				title="Toggle Audio"
			>
				<span class="icon">{appState.audioActive ? '●' : '○'}</span>
				<span>AUDIO</span>
			</button>
			<div class="track-stepper">
				<button
					class="step-btn"
					onclick={() => appState.prevTrack()}
					title="Previous Track (P)"
					aria-label="Previous Track"
				>
					◀
				</button>
				<button
					class="status-pill track-pill"
					class:active={appState.isTrackInfoOpen}
					onclick={() => appState.toggleTrackInfo()}
					title="Track Info & Playlist (Press I)"
				>
					<span class="icon">♫</span>
					<span class="track-label">{appState.currentTrack.title}</span>
				</button>
				<button
					class="step-btn"
					onclick={() => appState.nextTrack()}
					title="Next Track (N)"
					aria-label="Next Track"
				>
					▶
				</button>
			</div>
			<button class="status-pill" onclick={() => appState.toggleTheme()}>
				<span class="icon">{appState.theme === 'dark' ? '☾' : '☼'}</span>
				<span>THEME</span>
			</button>
			<button
				class="status-pill"
				class:active={appState.isHelpOpen}
				onclick={() => appState.toggleHelp()}
				title="System Command Matrix & Shortcuts (Press ? or F1)"
			>
				<span class="icon">?</span>
				<span>HELP</span>
			</button>
		</div>

		<div class="status-group center ticker-container">
			<div class="scroller-window">
				<div class="scroller-text">
					{#if appState.config.debug}
						// DEBUG ACTIVE // Y: {appState.y.toFixed(0)} // MAX: {appState.maxScroll.toFixed(0)} // VEL:
						{appState.velocity.toFixed(2)} //
					{:else}
						// SOUND: [{appState.currentTrack.id}] {appState.currentTrack.title} ({appState
							.currentTrack.artist}) // SHORTCUTS: [?] HELP // [B] HIDE // [I] TRACK INFO // [N]
						NEXT // [P] PREV // [T] TOC //
					{/if}
				</div>
			</div>
		</div>

		<div class="status-group right">
			<span class="pct-text">{appState.progress}</span>
			<button
				type="button"
				class="status-pill bar-hide-btn"
				onclick={() => appState.toggleBar()}
				title="Collapse Status Bar (Press B)"
				aria-label="Collapse Status Bar"
			>
				<span class="icon">▼</span>
				<span class="btn-text">HIDE</span>
				<span class="shortcut-key">B</span>
			</button>
		</div>
	</div>
</div>

{#if appState.isBarCollapsed}
	<aside class="bar-dock-pill" aria-label="Collapsed Status Bar Dock">
		<button
			type="button"
			class="dock-pill-btn"
			onclick={() => appState.toggleBar()}
			title="Expand Status Bar & Music Controls (Press B)"
			aria-label="Expand Status Bar (Press B)"
		>
			<span class="dock-badge">
				<span class="dock-icon">{appState.audioActive ? '♫' : '○'}</span>
				<span class="dock-track">[{appState.currentTrack.id}] {appState.currentTrack.title}</span>
			</span>
			<span class="dock-sep">/</span>
			<span class="dock-pct">{appState.progress}</span>
			<span class="dock-expand">
				<span class="dock-expand-arrow">▲</span>
				<span>EXPAND</span>
				<span class="dock-key">B</span>
			</span>
		</button>
	</aside>
{/if}

<style>
	#status-bar {
		position: fixed;
		bottom: 1rem;
		left: 1rem;
		right: 1rem;
		height: 100px;
		z-index: 10000;
		background: var(--bar-bg);
		border: 1px solid var(--bar-border);
		border-radius: 12px;
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		display: flex;
		flex-direction: column;
		overflow: hidden;
		font-family: monospace;
		transition:
			transform 0.35s cubic-bezier(0.16, 1, 0.3, 1),
			opacity 0.25s ease,
			height 0.3s cubic-bezier(0.16, 1, 0.3, 1),
			background 0.3s,
			border 0.3s;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
	}

	#status-bar.is-collapsed {
		transform: translateY(calc(100% + 2rem));
		opacity: 0;
		pointer-events: none;
	}

	/* COMPACT MODE: When visualizer is disabled */
	#status-bar.compact {
		height: 64px;
	}

	/* DECK OPEN: Expanded for Sound Tracker Drawer */
	#status-bar.deck-open {
		height: 144px;
	}
	#status-bar.compact.deck-open {
		height: 108px;
	}

	/* --- TRACK DECK RACK (Expanded Info Drawer) --- */
	.track-deck-rack {
		height: 44px;
		min-height: 44px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0 1.2rem;
		border-bottom: 1px solid var(--bar-border);
		background: var(--deck-topbar-bg);
		font-size: 0.76rem;
		overflow-x: auto;
		white-space: nowrap;
	}

	.deck-track-info {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-shrink: 0;
	}

	.deck-badge {
		background: rgba(var(--accent-rgb), 0.15);
		border: 1px solid var(--accent);
		color: var(--accent);
		padding: 2px 6px;
		border-radius: 3px;
		font-weight: bold;
		font-size: 0.7rem;
		letter-spacing: 1px;
	}

	.deck-track-idx {
		color: var(--accent);
		font-weight: bold;
	}

	.deck-track-title {
		color: var(--text-primary);
		font-weight: bold;
		letter-spacing: 0.5px;
	}

	.deck-track-artist {
		color: var(--text-secondary);
		opacity: 0.7;
	}

	.deck-playlist-pills {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		overflow-x: auto;
	}

	.deck-chip {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		background: rgba(125, 125, 125, 0.08);
		border: 1px solid var(--bar-border);
		color: var(--text-secondary);
		padding: 2px 8px;
		border-radius: 4px;
		cursor: pointer;
		font-family: inherit;
		font-size: 0.72rem;
		transition: all 0.15s ease;
	}

	.deck-chip:hover,
	.deck-chip.active {
		border-color: var(--accent);
		color: var(--text-primary);
		background: rgba(var(--accent-rgb), 0.12);
	}

	.deck-chip.active .chip-dot {
		color: var(--accent);
	}

	.deck-ctrls {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex-shrink: 0;
	}

	.deck-btn {
		background: none;
		border: 1px solid var(--bar-border);
		color: var(--text-primary);
		padding: 2px 6px;
		border-radius: 3px;
		font-family: inherit;
		font-size: 0.7rem;
		cursor: pointer;
		transition: all 0.15s;
	}

	.deck-btn:hover {
		border-color: var(--accent);
		color: var(--accent);
	}

	.deck-close-btn {
		background: none;
		border: none;
		color: var(--text-secondary);
		font-family: inherit;
		font-size: 0.85rem;
		cursor: pointer;
		padding: 0 4px;
		transition: color 0.15s;
	}

	.deck-close-btn:hover {
		color: var(--accent);
	}

	/* --- STATUS ROWS --- */
	.status-row {
		width: 100%;
		display: flex;
		align-items: center;
	}

	.status-row.top {
		height: 38px;
		border-bottom: 1px solid var(--bar-border);
		background: rgba(0, 0, 0, 0.12);
		opacity: 0.75;
	}

	.status-row.bottom {
		flex: 1;
		justify-content: space-between;
		padding: 0 1.2rem;
	}

	.vis-placeholder {
		width: 100%;
		height: 100%;
	}

	.status-group {
		display: flex;
		align-items: center;
		gap: 0.8rem;
	}

	.status-pill {
		background: none;
		border: none;
		cursor: pointer;
		color: var(--text-secondary);
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-family: inherit;
		font-size: 0.8rem;
		padding: 0;
		transition: color 0.15s;
	}

	.status-pill:hover {
		color: var(--text-primary);
	}

	.status-pill.active {
		color: var(--accent);
	}

	/* Track Stepper Pill */
	.track-stepper {
		display: flex;
		align-items: center;
		gap: 0.2rem;
		background: rgba(var(--accent-rgb), 0.08);
		border: 1px solid var(--bar-border);
		border-radius: 4px;
		padding: 2px 6px;
	}

	.step-btn {
		background: none;
		border: none;
		color: var(--text-secondary);
		cursor: pointer;
		font-size: 0.72rem;
		padding: 0 3px;
		line-height: 1;
		transition: color 0.15s;
	}

	.step-btn:hover {
		color: var(--accent);
	}

	.track-pill {
		max-width: 140px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.track-label {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: bold;
		font-size: 0.75rem;
	}

	.ticker-container {
		flex: 1;
		overflow: hidden;
		margin: 0 1rem;
		mask-image: linear-gradient(90deg, transparent, black 10%, black 90%, transparent);
	}

	.scroller-text {
		white-space: nowrap;
		animation: ticker 20s linear infinite;
		color: var(--text-primary);
		font-weight: bold;
		font-size: 0.78rem;
	}

	@keyframes ticker {
		0% {
			transform: translateX(100%);
		}
		100% {
			transform: translateX(-100%);
		}
	}

	@media (max-width: 768px) {
		.ticker-container {
			display: none;
		}
		.deck-track-artist {
			display: none;
		}
	}

	/* Collapse Button in Status Bar */
	.bar-hide-btn {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.2rem 0.5rem;
		font-size: 0.68rem;
		margin-left: 0.3rem;
		cursor: pointer;
	}

	.bar-hide-btn .icon {
		font-size: 0.62rem;
		color: var(--accent);
		transition: transform 0.2s ease;
	}

	.bar-hide-btn:hover .icon {
		transform: translateY(1px);
	}

	.shortcut-key {
		font-size: 0.58rem;
		background: rgba(var(--accent-rgb), 0.15);
		border: 1px solid var(--accent);
		color: var(--accent);
		padding: 1px 4px;
		border-radius: 2px;
		line-height: 1;
		font-weight: bold;
	}

	/* Minimal Floating Dock Pill (When Bar is Collapsed) */
	.bar-dock-pill {
		position: fixed;
		bottom: 1rem;
		right: 1.5rem;
		z-index: 10001;
		animation: dockPillFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	}

	@keyframes dockPillFadeIn {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.dock-pill-btn {
		background: var(--deck-bg);
		border: 1px solid var(--bar-border);
		color: var(--text-secondary);
		padding: 0.38rem 0.85rem;
		border-radius: 20px;
		font-family: monospace;
		font-size: 0.72rem;
		letter-spacing: 0.5px;
		cursor: pointer;
		display: flex;
		align-items: center;
		gap: 0.6rem;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.35);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
	}

	.dock-pill-btn:hover {
		border-color: var(--accent);
		color: var(--text-primary);
		box-shadow: 0 0 16px rgba(var(--accent-rgb), 0.35);
		transform: translateY(-2px);
	}

	.dock-badge {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		color: var(--accent);
		font-weight: bold;
	}

	.dock-icon {
		animation: pulse 2s infinite ease-in-out;
	}

	.dock-track {
		max-width: 150px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.dock-sep {
		opacity: 0.3;
	}

	.dock-pct {
		color: var(--text-primary);
		font-weight: bold;
	}

	.dock-expand {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		color: var(--accent);
		font-weight: bold;
		font-size: 0.68rem;
	}

	.dock-expand-arrow {
		font-size: 0.62rem;
		transition: transform 0.2s ease;
	}

	.dock-pill-btn:hover .dock-expand-arrow {
		transform: translateY(-1px);
	}

	.dock-key {
		font-size: 0.6rem;
		background: rgba(var(--accent-rgb), 0.15);
		border: 1px solid var(--accent);
		color: var(--accent);
		padding: 1px 4px;
		border-radius: 2px;
	}

	@media (max-width: 600px) {
		.bar-dock-pill {
			right: 0.8rem;
			bottom: 0.75rem;
		}
		.dock-track {
			max-width: 95px;
		}
		.bar-hide-btn .btn-text {
			display: none;
		}
	}
</style>
