<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	let canvas: HTMLCanvasElement;
	let frameId: number | null = null;
	let resizeListener: (() => void) | null = null;

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		let w = (canvas.width = window.innerWidth);
		let h = (canvas.height = window.innerHeight);

		resizeListener = () => {
			w = canvas.width = window.innerWidth;
			h = canvas.height = window.innerHeight;
		};
		window.addEventListener('resize', resizeListener);

		const stars = Array(150)
			.fill(0)
			.map(() => ({
				x: Math.random() * w,
				y: Math.random() * h,
				s: Math.random() * 2.5 + 0.5,
				a: Math.random() * 0.8 + 0.2
			}));

		ctx.fillStyle = '#ffffff';

		const loop = () => {
			ctx.clearRect(0, 0, w, h);
			for (let i = 0; i < stars.length; i++) {
				const st = stars[i];
				ctx.globalAlpha = st.a;
				ctx.fillRect(st.x, st.y, st.s, st.s);
				st.y = (st.y + st.s * 0.4) % h;
			}
			frameId = requestAnimationFrame(loop);
		};
		loop();
	});

	onDestroy(() => {
		if (typeof window !== 'undefined') {
			if (frameId !== null) cancelAnimationFrame(frameId);
			if (resizeListener) window.removeEventListener('resize', resizeListener);
		}
	});
</script>

<canvas bind:this={canvas} id="starfield"></canvas>
