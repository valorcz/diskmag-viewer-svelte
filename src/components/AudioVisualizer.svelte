<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { appState } from '$lib/physics.svelte';

	// Receive the audio element from the parent
	let { audio }: { audio?: HTMLAudioElement } = $props();

	let canvas: HTMLCanvasElement;
	let ctx: CanvasRenderingContext2D | null = null;
	let audioCtx: AudioContext | null = null;
	let analyser: AnalyserNode | null = null;
	let source: MediaElementAudioSourceNode | null = null;
	let dataArray: Uint8Array<ArrayBuffer> | null = null;
	let frameId: number | null = null;
	let isConnected = false;
	let resizeObserver: ResizeObserver | null = null;
	let width = 0;
	let height = 0;

	function updateSize() {
		if (!canvas) return;
		const rect = canvas.getBoundingClientRect();
		width = Math.round(rect.width);
		height = Math.round(rect.height);
		if (canvas.width !== width || canvas.height !== height) {
			canvas.width = width;
			canvas.height = height;
		}
	}

	function init() {
		if (!audio || isConnected) return;

		try {
			const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
			audioCtx = new AudioContextClass();

			analyser = audioCtx.createAnalyser();
			analyser.fftSize = 1024; // Smooth line, lightweight buffer
			dataArray = new Uint8Array(analyser.frequencyBinCount);

			source = audioCtx.createMediaElementSource(audio);
			source.connect(analyser);
			analyser.connect(audioCtx.destination);

			isConnected = true;
			if (audioCtx.state === 'suspended') {
				audioCtx.resume().catch(() => {});
			}
			draw();
		} catch (e) {
			console.warn('Visualizer init failed:', e);
		}
	}

	function draw() {
		if (!canvas || !analyser || !dataArray) return;
		frameId = requestAnimationFrame(draw);

		analyser.getByteTimeDomainData(dataArray);

		if (!ctx) ctx = canvas.getContext('2d');
		if (!ctx || width === 0 || height === 0) return;

		ctx.clearRect(0, 0, width, height);
		ctx.lineWidth = 2;
		ctx.strokeStyle = appState.config.accentColor || '#38bdf8';

		ctx.beginPath();
		const bufferLength = dataArray.length;
		const sliceWidth = width / bufferLength;
		let x = 0;

		for (let i = 0; i < bufferLength; i++) {
			const v = dataArray[i] / 128.0;
			const y = v * (height / 2);

			if (i === 0) {
				ctx.moveTo(x, y);
			} else {
				ctx.lineTo(x, y);
			}

			x += sliceWidth;
		}

		ctx.lineTo(width, height / 2);
		ctx.stroke();
	}

	onMount(() => {
		updateSize();
		resizeObserver = new ResizeObserver(() => updateSize());
		resizeObserver.observe(canvas);
	});

	$effect(() => {
		if (audio && !isConnected) {
			if (!audio.paused) init();
			else
				audio.addEventListener(
					'play',
					() => {
						if (audioCtx?.state === 'suspended') audioCtx.resume();
						init();
					},
					{ once: true }
				);
		}
	});

	onDestroy(() => {
		if (typeof window !== 'undefined' && frameId) cancelAnimationFrame(frameId);
		resizeObserver?.disconnect();
		if (audioCtx && audioCtx.state !== 'closed') {
			audioCtx.close().catch(() => {});
		}
	});
</script>

<canvas bind:this={canvas} class="visualizer-canvas"></canvas>

<style>
	.visualizer-canvas {
		width: 100%;
		height: 100%;
		display: block;
		opacity: 0.8;
	}
</style>
