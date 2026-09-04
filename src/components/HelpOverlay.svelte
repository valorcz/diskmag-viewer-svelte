<script lang="ts">
	import { appState } from '$lib/physics.svelte';
	import WireframeWidget from '$components/WireframeWidget.svelte';

	function close() {
		appState.isHelpOpen = false;
	}
</script>

<div
	id="help-overlay"
	class:is-open={appState.isHelpOpen}
	aria-hidden={!appState.isHelpOpen}
	role="dialog"
	aria-modal="true"
	aria-label="System Command Matrix and Shortcuts Manual"
	onclick={(e) => {
		if (e.target === e.currentTarget) close();
	}}
>
	<div class="help-modal">
		<!-- Header -->
		<div class="help-header">
			<div class="header-left">
				<WireframeWidget type="cube" />
				<div class="header-titles">
					<div class="modal-tag">// SYSTEM COMMAND MATRIX //</div>
					<div class="modal-sub">DISK//MAG OPERATING MANUAL & INPUT REFERENCE</div>
				</div>
			</div>
			<button class="close-btn" onclick={close} title="Close Help (? or Esc)"> [✕ ESC] </button>
		</div>

		<!-- Body -->
		<div class="help-body">
			<div class="help-grid">
				<!-- Section 1: Navigation & Physics -->
				<div class="help-card">
					<div class="card-title">
						<span class="card-num">[01]</span>
						<span>READING & KINETIC NAVIGATION</span>
					</div>
					<ul class="shortcut-list">
						<li>
							<span class="keys"><kbd>↑</kbd> <kbd>↓</kbd> / <kbd>J</kbd> <kbd>K</kbd></span>
							<span class="desc">Continuous smooth kinetic vertical scroll</span>
						</li>
						<li>
							<span class="keys"><kbd>PgUp</kbd> <kbd>PgDn</kbd> / <kbd>Space</kbd></span>
							<span class="desc">Page-at-a-time viewport jumping</span>
						</li>
						<li>
							<span class="keys"><kbd>Wheel</kbd> / <kbd>Touch</kbd></span>
							<span class="desc">Fluid momentum scrolling with spring edge damping</span>
						</li>
						<li>
							<span class="keys"><kbd>Right Rail</kbd></span>
							<span class="desc">Scrub thumb or click track to jump to article depth</span>
						</li>
						<li>
							<span class="keys"><kbd>Backspace</kbd></span>
							<span class="desc">Eject article and return to DF0: Virtual Drive Index</span>
						</li>
					</ul>
				</div>

				<!-- Section 2: Sound Tracker Subsystem -->
				<div class="help-card">
					<div class="card-title">
						<span class="card-num">[02]</span>
						<span>SOUND TRACKER RACK</span>
					</div>
					<ul class="shortcut-list">
						<li>
							<span class="keys"><kbd>I</kbd></span>
							<span class="desc">Toggle Sound Tracker Rack (Now Playing info & playlist)</span>
						</li>
						<li>
							<span class="keys"><kbd>N</kbd> / <kbd>]</kbd></span>
							<span class="desc">Next soundtrack in playlist (flashes rack for 3.5s)</span>
						</li>
						<li>
							<span class="keys"><kbd>P</kbd> / <kbd>[</kbd></span>
							<span class="desc">Previous soundtrack in playlist (flashes rack for 3.5s)</span>
						</li>
						<li>
							<span class="keys"><kbd>Playlist Chips</kbd></span>
							<span class="desc">Direct click in expanded rack to jump to any track</span>
						</li>
						<li>
							<span class="keys"><kbd>AUDIO Pill</kbd></span>
							<span class="desc">Toggle ambient background audio playback</span>
						</li>
					</ul>
				</div>

				<!-- Section 3: Interface & Virtual Drive -->
				<div class="help-card">
					<div class="card-title">
						<span class="card-num">[03]</span>
						<span>INTERFACE & VIRTUAL DRIVE</span>
					</div>
					<ul class="shortcut-list">
						<li>
							<span class="keys"
								><kbd>J</kbd> <kbd>K</kbd> / <kbd>H</kbd> <kbd>L</kbd> / <kbd>Arrows</kbd></span
							>
							<span class="desc">VIM & arrow navigation across Index deck & carousel</span>
						</li>
						<li>
							<span class="keys"><kbd>V</kbd></span>
							<span class="desc">Toggle Index view mode (Carousel ↔ Magazine ↔ Deck)</span>
						</li>
						<li>
							<span class="keys"><kbd>Enter</kbd> / <kbd>Space</kbd> / <kbd>O</kbd></span>
							<span class="desc">Mount and read currently focused issue</span>
						</li>
						<li>
							<span class="keys"><kbd>1</kbd> – <kbd>9</kbd></span>
							<span class="desc">Direct numeric slot mount (Home selector)</span>
						</li>
						<li>
							<span class="keys"><kbd>T</kbd></span>
							<span class="desc">Toggle slide-out Table of Contents HUD drawer</span>
						</li>
						<li>
							<span class="keys"><kbd>?</kbd> / <kbd>F1</kbd></span>
							<span class="desc">Toggle this System Command Matrix and Help manual</span>
						</li>
						<li>
							<span class="keys"><kbd>Esc</kbd></span>
							<span class="desc">Dismiss open modal, HUD drawer, or Sound Tracker rack</span>
						</li>
						<li>
							<span class="keys"><kbd>B</kbd></span>
							<span class="desc">Toggle Status Bar / Minimal Reading Mode</span>
						</li>
						<li>
							<span class="keys"><kbd>THEME Pill</kbd></span>
							<span class="desc">Toggle Cyberpunk Neon (Dark) / Editorial Paper (Light)</span>
						</li>
					</ul>
				</div>

				<!-- Section 4: Engine Architecture & Specs -->
				<div class="help-card specs-card">
					<div class="card-title">
						<span class="card-num">[04]</span>
						<span>SYSTEM SPECS & CAPABILITIES</span>
					</div>
					<div class="specs-body">
						<div class="spec-row">
							<span class="spec-label">ENGINE</span>
							<span class="spec-val">SvelteKit 2 + Svelte 5 Runes ($state, $derived)</span>
						</div>
						<div class="spec-row">
							<span class="spec-label">VIRTUAL SCROLLER</span>
							<span class="spec-val">Dynamic chunk-based DOM virtualization at 60 FPS</span>
						</div>
						<div class="spec-row">
							<span class="spec-label">AUDIO FFT</span>
							<span class="spec-val">Web Audio API 64-bin real-time frequency spectrum</span>
						</div>
						<div class="spec-row">
							<span class="spec-label">MARKDOWN MATRIX</span>
							<span class="spec-val">Full GFM, syntax tables, task lists & ~1,900 emojis</span>
						</div>
						<div class="spec-row">
							<span class="spec-label">PRERENDER</span>
							<span class="spec-val">100% static SPA build with configurable BASE_PATH</span>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Footer -->
		<div class="help-footer">
			<span class="footer-hint">PRESS [?] OR [ESC] TO CLOSE · CLICK OUTSIDE TO DISMISS</span>
		</div>
	</div>
</div>

<style>
	#help-overlay {
		position: fixed;
		inset: 0;
		z-index: 96000;
		background: rgba(0, 0, 0, 0.78);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.5rem;
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.22s ease;
	}

	#help-overlay.is-open {
		opacity: 1;
		pointer-events: auto;
	}

	.help-modal {
		width: 100%;
		max-width: 860px;
		max-height: 88vh;
		background: var(--deck-bg);
		border: 1px solid var(--accent);
		box-shadow:
			0 0 35px rgba(var(--accent-rgb), 0.2),
			0 20px 60px rgba(0, 0, 0, 0.85);
		display: flex;
		flex-direction: column;
		transform: scale(0.96) translateY(12px);
		transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
		font-family: monospace;
		color: var(--text-primary);
		position: relative;
		overflow: hidden;
	}

	#help-overlay.is-open .help-modal {
		transform: scale(1) translateY(0);
	}

	/* Demoparty corner tech-brackets */
	.help-modal::before,
	.help-modal::after {
		content: '';
		position: absolute;
		width: 12px;
		height: 12px;
		pointer-events: none;
		z-index: 2;
	}

	.help-modal::before {
		top: 0;
		left: 0;
		border-top: 2px solid var(--accent);
		border-left: 2px solid var(--accent);
	}

	.help-modal::after {
		bottom: 0;
		right: 0;
		border-bottom: 2px solid var(--accent);
		border-right: 2px solid var(--accent);
	}

	.help-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1.2rem 1.6rem;
		border-bottom: 1px solid var(--bar-border);
		background: rgba(0, 0, 0, 0.25);
	}

	.header-left {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.header-titles {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.modal-tag {
		font-weight: 900;
		letter-spacing: 1.5px;
		color: var(--accent);
		font-size: 1.05rem;
	}

	.modal-sub {
		font-size: 0.72rem;
		opacity: 0.55;
		letter-spacing: 1px;
	}

	.close-btn {
		background: none;
		border: 1px solid var(--bar-border);
		color: var(--text-secondary);
		padding: 0.4rem 0.8rem;
		font-family: inherit;
		font-size: 0.8rem;
		cursor: pointer;
		transition: all 0.2s;
	}

	.close-btn:hover {
		color: var(--accent);
		border-color: var(--accent);
		background: rgba(var(--accent-rgb), 0.08);
	}

	.help-body {
		flex: 1;
		overflow-y: auto;
		padding: 1.5rem;
	}

	.help-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 1.2rem;
	}

	.help-card {
		background: rgba(255, 255, 255, 0.02);
		border: 1px solid var(--bar-border);
		padding: 1.1rem 1.2rem;
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
	}

	.card-title {
		font-size: 0.82rem;
		font-weight: bold;
		letter-spacing: 1px;
		color: var(--text-primary);
		display: flex;
		align-items: center;
		gap: 0.5rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.06);
		padding-bottom: 0.5rem;
	}

	.card-num {
		color: var(--accent);
	}

	.shortcut-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.shortcut-list li {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.keys {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.8rem;
		color: var(--accent);
	}

	kbd {
		background: rgba(255, 255, 255, 0.08);
		border: 1px solid var(--bar-border);
		border-bottom: 2px solid var(--bar-border);
		padding: 0.15rem 0.45rem;
		border-radius: 3px;
		font-family: inherit;
		font-size: 0.72rem;
		color: var(--text-primary);
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
	}

	.desc {
		font-size: 0.78rem;
		color: var(--text-secondary);
		line-height: 1.35;
	}

	/* Specs Card */
	.specs-card {
		grid-column: 1 / -1;
		background: rgba(var(--accent-rgb), 0.02);
	}

	.specs-body {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.8rem 1.2rem;
	}

	.spec-row {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}

	.spec-label {
		font-size: 0.7rem;
		color: var(--accent);
		letter-spacing: 0.5px;
		font-weight: bold;
	}

	.spec-val {
		font-size: 0.75rem;
		color: var(--text-secondary);
		line-height: 1.3;
	}

	.help-footer {
		padding: 0.9rem 1.5rem;
		border-top: 1px solid var(--bar-border);
		background: rgba(0, 0, 0, 0.25);
		text-align: center;
	}

	.footer-hint {
		font-size: 0.72rem;
		letter-spacing: 1px;
		opacity: 0.55;
	}

	@media (max-width: 768px) {
		.help-grid {
			grid-template-columns: 1fr;
		}

		.specs-card {
			grid-column: 1;
		}

		.specs-body {
			grid-template-columns: 1fr;
		}
	}
</style>
