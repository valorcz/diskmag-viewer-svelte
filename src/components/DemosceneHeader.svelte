<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { appState } from '$lib/physics.svelte';

	let canvas: HTMLCanvasElement;
	let frameId: number | null = null;
	let resizeObserver: ResizeObserver | null = null;

	const effects = ['grid', 'copper'] as const;
	type EffectMode = (typeof effects)[number];
	let mode = $state<EffectMode>('grid');

	onMount(() => {
		mode = effects[Math.floor(Math.random() * effects.length)];

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		let width = (canvas.width = canvas.offsetWidth);
		let height = (canvas.height = canvas.offsetHeight);

		resizeObserver = new ResizeObserver(() => {
			if (!canvas) return;
			width = canvas.width = canvas.offsetWidth;
			height = canvas.height = canvas.offsetHeight;
		});
		resizeObserver.observe(canvas);

		let time = 0;

		const loop = () => {
			time += 0.03;
			ctx.clearRect(0, 0, width, height);
			ctx.fillStyle = '#08090d';
			ctx.fillRect(0, 0, width, height);

			const accent = appState.config.accentColor || '#38bdf8';
			const horizonY = height * 0.62;

			if (mode === 'grid') {
				// --- 3D PERSPECTIVE VECTOR GRID (SYNTHWAVE / DEMOSCENE HORIZON) ---
				// 1. Sky background (deep and crisp)
				const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
				skyGrad.addColorStop(0, '#050608');
				skyGrad.addColorStop(1, '#151720');
				ctx.fillStyle = skyGrad;
				ctx.fillRect(0, 0, width, horizonY);

				// 2. Ground background
				const groundGrad = ctx.createLinearGradient(0, horizonY, 0, height);
				groundGrad.addColorStop(0, '#0d0e14');
				groundGrad.addColorStop(1, '#050608');
				ctx.fillStyle = groundGrad;
				ctx.fillRect(0, horizonY, width, height - horizonY);

				// 3. Grid clipping region
				ctx.save();
				ctx.beginPath();
				ctx.rect(0, horizonY, width, height - horizonY);
				ctx.clip();

				const vanishingX = width / 2;
				const speed = 0.6;
				const offset = (time * speed) % 1;

				// Radiating perspective lines
				const lineCount = 14;
				for (let i = -lineCount; i <= lineCount; i++) {
					const bottomX = vanishingX + i * (width / (lineCount * 0.85));
					const alpha = Math.max(0.06, 0.28 - Math.abs(i) / (lineCount * 1.6));
					ctx.globalAlpha = alpha;
					ctx.strokeStyle = accent;
					ctx.lineWidth = 1;
					ctx.beginPath();
					ctx.moveTo(vanishingX, horizonY);
					ctx.lineTo(bottomX, height);
					ctx.stroke();
				}

				// Horizontal perspective lines (exponential spacing)
				const hLines = 7;
				for (let i = 0; i < hLines; i++) {
					const progress = (i + offset) / hLines;
					const y = horizonY + Math.pow(progress, 2.2) * (height - horizonY);
					const alpha = progress * 0.35;
					ctx.globalAlpha = alpha;
					ctx.strokeStyle = accent;
					ctx.lineWidth = 1;
					ctx.beginPath();
					ctx.moveTo(0, y);
					ctx.lineTo(width, y);
					ctx.stroke();
				}
				ctx.restore();

				// 4. Subtle glowing horizon line
				ctx.globalAlpha = 0.75;
				const hGrad = ctx.createLinearGradient(0, horizonY, width, horizonY);
				hGrad.addColorStop(0, 'transparent');
				hGrad.addColorStop(0.2, accent);
				hGrad.addColorStop(0.5, '#ffffff');
				hGrad.addColorStop(0.8, accent);
				hGrad.addColorStop(1, 'transparent');
				ctx.fillStyle = hGrad;
				ctx.fillRect(0, horizonY - 1, width, 2);
			} else {
				// --- REFINED COPPER HORIZON RIBBON (NON-INTRUSIVE) ---
				// Soft, thin copper lines running strictly beneath the title
				const barCount = 4;
				for (let i = 0; i < barCount; i++) {
					const y = horizonY + Math.sin(time * 1.5 + i * 0.6) * 6 + (i * 4 - 6);
					const grad = ctx.createLinearGradient(0, y, width, y);
					grad.addColorStop(0, 'transparent');
					grad.addColorStop(0.25, accent);
					grad.addColorStop(0.5, '#ffffff');
					grad.addColorStop(0.75, accent);
					grad.addColorStop(1, 'transparent');

					ctx.globalAlpha = 0.2 + (Math.sin(time + i) + 1) * 0.12;
					ctx.fillStyle = grad;
					ctx.fillRect(0, y - 1, width, 2.5);
				}

				// Soft scanlines
				ctx.globalAlpha = 0.05;
				ctx.fillStyle = '#ffffff';
				for (let y = 0; y < height; y += 4) {
					ctx.fillRect(0, y, width, 1);
				}
			}

			ctx.globalAlpha = 1.0;
			frameId = requestAnimationFrame(loop);
		};
		loop();
	});

	onDestroy(() => {
		if (typeof window !== 'undefined') {
			if (frameId !== null) cancelAnimationFrame(frameId);
			resizeObserver?.disconnect();
		}
	});
</script>

<div class="demoscene-header-box">
	<canvas bind:this={canvas} class="shader-canvas"></canvas>
	<div class="header-content">
		<div class="badge-row">
			<span class="retro-badge">// AMIGA / PC VIRTUAL DISKMAG //</span>
		</div>

		<!-- DISK//MAG Logo -->
		<h1 class="glow-title">DISK<span class="slash">//</span>MAG</h1>

		<div class="info-row">
			<span>FLOPPY EMULATION: DF0: ACTIVE</span>
			<span class="dot-separator">•</span>
			<span>HIGH RESOLUTION SCROLLER</span>
		</div>
	</div>
</div>

<style>
	.demoscene-header-box {
		position: relative;
		width: 100%;
		max-width: 580px;
		height: 165px;
		margin: 0 auto 1.8rem auto;
		border: 1px solid var(--bar-border);
		background: #08090d;
		border-radius: 8px;
		overflow: hidden;
		box-shadow:
			0 10px 30px rgba(0, 0, 0, 0.4),
			inset 0 0 25px rgba(0, 0, 0, 0.8);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	:global([data-theme='light']) .demoscene-header-box {
		border: 2px solid #282c35;
		box-shadow:
			0 12px 28px rgba(0, 0, 0, 0.22),
			inset 0 0 0 1px rgba(255, 255, 255, 0.1);
	}

	.shader-canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	.header-content {
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding: 1rem;
		font-family: var(--font-mono, monospace);
		user-select: none;
	}

	.badge-row {
		display: flex;
		gap: 0.8rem;
		align-items: center;
		font-size: 0.75rem;
		letter-spacing: 2px;
		color: var(--accent);
		font-weight: bold;
		text-shadow: 0 0 8px rgba(var(--accent-rgb), 0.4);
	}

	.glow-title {
		font-family: var(--font-sans, sans-serif);
		font-size: 3.4rem;
		font-weight: 900;
		letter-spacing: -0.02em;
		margin: 0.2rem 0;
		color: #ffffff;
		text-transform: uppercase;
		text-shadow:
			0 0 15px rgba(255, 255, 255, 0.3),
			0 0 25px rgba(var(--accent-rgb), 0.25);
		line-height: 1;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.slash {
		color: var(--accent);
		margin: 0 0.12rem;
		text-shadow: 0 0 12px var(--accent);
		font-family: var(--font-mono, monospace);
		font-weight: 800;
	}

	.info-row {
		display: flex;
		gap: 0.5rem;
		font-size: 0.7rem;
		letter-spacing: 1.5px;
		color: rgba(255, 255, 255, 0.75);
	}

	.dot-separator {
		color: var(--accent);
	}

	@media (max-width: 600px) {
		.demoscene-header-box {
			height: 145px;
		}
		.glow-title {
			font-size: 2.6rem;
		}
		.info-row {
			font-size: 0.6rem;
		}
	}
</style>
