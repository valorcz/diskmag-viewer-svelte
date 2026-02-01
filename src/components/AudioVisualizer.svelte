<script lang="ts">
    import { onDestroy } from 'svelte';

    // Receive the audio element from the parent
    let { audio } = $props();

    let canvas: HTMLCanvasElement;
    let ctx: CanvasRenderingContext2D | null;
    let audioCtx: AudioContext;
    let analyser: AnalyserNode;
    let source: MediaElementAudioSourceNode;
    let frameId: number;
    let isConnected = false;

    function init() {
        if (!audio || isConnected) return;

        try {
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            audioCtx = new AudioContext();

            analyser = audioCtx.createAnalyser();
            // FFT Size determines the resolution. 
            // 2048 is standard for a smooth line (oscilloscope style)
            analyser.fftSize = 2048; 
            
            source = audioCtx.createMediaElementSource(audio);
            source.connect(analyser);
            analyser.connect(audioCtx.destination);
            
            isConnected = true;
            draw();
        } catch (e) {
            console.warn("Visualizer init failed:", e);
        }
    }

    function draw() {
        if (!canvas || !analyser) return;
        frameId = requestAnimationFrame(draw);

        // 1. Setup Data Array
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        
        // IMPORTANT: For a line graph (waveform), use 'getByteTimeDomainData'
        // 'getByteFrequencyData' is for bar charts (spectrum)
        analyser.getByteTimeDomainData(dataArray); 

        // 2. Resize Canvas if needed
        if (canvas.width !== canvas.offsetWidth) {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        }

        ctx = canvas.getContext('2d')!;
        const w = canvas.width;
        const h = canvas.height;

        // 3. Clear & Style
        ctx.clearRect(0, 0, w, h);
        ctx.lineWidth = 2;
        
        // Get theme color
        const style = getComputedStyle(canvas);
        ctx.strokeStyle = style.getPropertyValue('--accent').trim() || '#ff6600';
        
        ctx.beginPath();

        // 4. Draw the Wave
        const sliceWidth = w * 1.0 / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
            const v = dataArray[i] / 128.0; // 128 is the "zero" line in TimeDomain
            const y = v * (h / 2); // Center it vertically

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }

            x += sliceWidth;
        }

        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();
    }

    $effect(() => {
        if (audio && !isConnected) {
            if (!audio.paused) init();
            else audio.addEventListener('play', init, { once: true });
        }
    });

    onDestroy(() => {
        if (typeof window !== 'undefined' && frameId) cancelAnimationFrame(frameId);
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