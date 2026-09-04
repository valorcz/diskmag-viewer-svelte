<script lang="ts">
	// Props: shape type
	let { type = 'sphere' }: { type?: 'sphere' | 'torus' | 'cube' | 'rasterbar' } = $props();

	// 1. SPHERE CONFIGURATION (Fibonacci Spiral)
	const sphereCount = 36;
	const sphereSize = 36;
	const goldenAngle = Math.PI * (3 - Math.sqrt(5));

	const sphereDots = Array.from({ length: sphereCount }, (_, i) => {
		const y = 1 - (i / (sphereCount - 1)) * 2;
		const radius = Math.sqrt(1 - y * y);
		const theta = goldenAngle * i;
		const x = Math.cos(theta) * radius;
		const z = Math.sin(theta) * radius;
		return {
			x: x * sphereSize,
			y: y * sphereSize,
			z: z * sphereSize,
			color: `hsl(${i * 6}, 100%, 65%)`
		};
	});

	// 2. TORUS CONFIGURATION (3D Donut)
	const torusR = 28; // Major radius
	const torusr = 12; // Minor tube radius
	const torusRings = 8;
	const torusRingPoints = 6;
	const torusDots: { x: number; y: number; z: number; color: string }[] = [];

	for (let ring = 0; ring < torusRings; ring++) {
		const phi = (ring / torusRings) * Math.PI * 2;
		for (let pt = 0; pt < torusRingPoints; pt++) {
			const theta = (pt / torusRingPoints) * Math.PI * 2;
			const x = (torusR + torusr * Math.cos(theta)) * Math.cos(phi);
			const y = (torusR + torusr * Math.cos(theta)) * Math.sin(phi);
			const z = torusr * Math.sin(theta);
			torusDots.push({
				x,
				y,
				z,
				color: `hsl(${ring * 35 + pt * 10}, 100%, 65%)`
			});
		}
	}
</script>

<div class="scene" class:raster-scene={type === 'rasterbar'}>
	{#if type === 'sphere'}
		<div class="shape sphere">
			{#each sphereDots as dot}
				<div
					class="dot"
					style="
                        transform: translate3d({dot.x}px, {dot.y}px, {dot.z}px);
                        background-color: {dot.color};
                    "
				></div>
			{/each}
		</div>
	{:else if type === 'torus'}
		<div class="shape torus">
			{#each torusDots as dot}
				<div
					class="dot ring-dot"
					style="
                        transform: translate3d({dot.x}px, {dot.y}px, {dot.z}px);
                        background-color: {dot.color};
                    "
				></div>
			{/each}
		</div>
	{:else if type === 'cube'}
		<div class="shape cube">
			<div class="face front"></div>
			<div class="face back"></div>
			<div class="face right"></div>
			<div class="face left"></div>
			<div class="face top"></div>
			<div class="face bottom"></div>
		</div>
	{:else if type === 'rasterbar'}
		<div class="raster-container">
			<div class="raster-line r1"></div>
			<div class="raster-line r2"></div>
			<div class="raster-line r3"></div>
			<div class="raster-line r4"></div>
			<div class="raster-line r5"></div>
		</div>
	{/if}
</div>

<style>
	.scene {
		width: 72px;
		height: 72px;
		perspective: 700px;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.raster-scene {
		width: 60px;
		height: 40px;
	}

	.shape {
		position: relative;
		width: 0;
		height: 0;
		transform-style: preserve-3d;
	}

	/* --- SPHERE ANIMATION --- */
	.sphere {
		animation: spinSphere 14s linear infinite;
	}

	.dot {
		position: absolute;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		top: -3px;
		left: -3px;
		box-shadow: 0 0 5px currentColor;
		backface-visibility: hidden;
	}

	@keyframes spinSphere {
		0% {
			transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg);
		}
		100% {
			transform: rotateX(360deg) rotateY(360deg) rotateZ(180deg);
		}
	}

	/* --- TORUS ANIMATION --- */
	.torus {
		animation: spinTorus 12s linear infinite;
	}

	.ring-dot {
		width: 5px;
		height: 5px;
		top: -2.5px;
		left: -2.5px;
	}

	@keyframes spinTorus {
		0% {
			transform: rotateX(55deg) rotateY(0deg) rotateZ(0deg);
		}
		100% {
			transform: rotateX(55deg) rotateY(360deg) rotateZ(360deg);
		}
	}

	/* --- CUBE ANIMATION --- */
	.cube {
		width: 44px;
		height: 44px;
		margin-left: -22px;
		margin-top: -22px;
		animation: spinCube 9s linear infinite;
	}

	.face {
		position: absolute;
		width: 44px;
		height: 44px;
		border: 2px solid var(--accent);
		background: rgba(var(--accent-rgb), 0.08);
		box-shadow: inset 0 0 6px rgba(var(--accent-rgb), 0.2);
	}

	.front {
		transform: rotateY(0deg) translateZ(22px);
	}
	.back {
		transform: rotateY(180deg) translateZ(22px);
	}
	.right {
		transform: rotateY(90deg) translateZ(22px);
	}
	.left {
		transform: rotateY(-90deg) translateZ(22px);
	}
	.top {
		transform: rotateX(90deg) translateZ(22px);
	}
	.bottom {
		transform: rotateX(-90deg) translateZ(22px);
	}

	@keyframes spinCube {
		0% {
			transform: rotateX(0deg) rotateY(0deg);
		}
		100% {
			transform: rotateX(360deg) rotateY(360deg);
		}
	}

	/* --- AMIGA RASTER BARS --- */
	.raster-container {
		display: flex;
		flex-direction: column;
		gap: 3px;
		width: 100%;
		height: 100%;
		justify-content: center;
	}

	.raster-line {
		height: 4px;
		border-radius: 2px;
		background: linear-gradient(90deg, transparent, var(--accent), transparent);
		animation: rasterWave 2s ease-in-out infinite alternate;
	}

	.r1 {
		animation-delay: 0s;
		opacity: 0.4;
	}
	.r2 {
		animation-delay: 0.2s;
		opacity: 0.7;
	}
	.r3 {
		animation-delay: 0.4s;
		opacity: 1;
		height: 6px;
	}
	.r4 {
		animation-delay: 0.6s;
		opacity: 0.7;
	}
	.r5 {
		animation-delay: 0.8s;
		opacity: 0.4;
	}

	@keyframes rasterWave {
		0% {
			transform: scaleX(0.4) translateX(-10px);
		}
		100% {
			transform: scaleX(1) translateX(10px);
		}
	}
</style>
