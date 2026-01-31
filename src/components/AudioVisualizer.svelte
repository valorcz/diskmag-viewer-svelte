<script lang="ts">
    import { onMount, onDestroy } from 'svelte';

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
            // 1. Create Audio Context (Cross-browser)
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            audioCtx = new AudioContext();

            // 2. Create Analyser
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 64; // Low number for chunky, retro bars
            
            // 3. Connect: Source -> Analyser -> Speakers
            source = audioCtx.createMediaElementSource(audio);
            source.connect(analyser);
            analyser.connect(audioCtx.destination);
            
            isConnected = true;
            draw();
        } catch (e) {
            console.warn("Visualizer init failed (likely CORS or already connected):", e);
        }
    }

function draw() {
        if (!canvas || !analyser) return;
        frameId = requestAnimationFrame(draw);

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(dataArray);

        // Handle Resize
        if (canvas.width !== canvas.offsetWidth) {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        }

        ctx = canvas.getContext('2d')!;
        const w = canvas.width;
        const h = canvas.height;

        ctx.clearRect(0, 0, w, h);

        // --- NEW RENDERING LOGIC ---
        const totalBars = 32; // Limit bars for a chunky, retro look
        const barWidth = (w / totalBars);
        const gap = 2; // Horizontal gap between columns
        
        // LED Segment settings
        const segHeight = 3; 
        const segGap = 2;

        const style = getComputedStyle(canvas);
        const baseColor = style.getPropertyValue('--accent').trim() || '#ff6600';

        // We skip data points to fit the lower resolution (step)
        const step = Math.floor(bufferLength / totalBars);

        for (let i = 0; i < totalBars; i++) {
            // Get average volume for this chunk
            const value = dataArray[i * step];
            
            // Calculate how high the bar is (0.0 to 1.0)
            const percent = value / 255;
            
            // Calculate how many "LEDs" to light up
            const maxLeds = Math.floor(h / (segHeight + segGap));
            const activeLeds = Math.floor(maxLeds * percent);

            const x = i * barWidth;

            for (let j = 0; j < activeLeds; j++) {
                const y = h - (j * (segHeight + segGap)) - segHeight;
                
                // Opacity fade: Lower LEDs are dimmer, top ones are bright
                // OR uniform: ctx.fillStyle = baseColor;
                ctx.fillStyle = baseColor; 
                
                // Draw the segment
                ctx.fillRect(x + gap/2, y, barWidth - gap, segHeight);
            }
        }
    }

    // Initialize when audio element becomes available
    $effect(() => {
        if (audio && !isConnected) {
            // Browsers require user interaction to start AudioContext.
            // We hook into the play event or just try immediately if already playing.
            if (!audio.paused) init();
            else audio.addEventListener('play', init, { once: true });
        }
    });

    onDestroy(() => {
        cancelAnimationFrame(frameId);
        // Do not close AudioContext immediately as it might cut sound if navigating quickly, 
        // but strictly we should clean up. For a SPA, keeping one global context is often better,
        // but here we just detach.
        if (isConnected) {
           // We can't easily "disconnect" the source from the audio element without stopping playback,
           // so we rely on the page destruction to gc the node.
        }
    });
</script>

<canvas bind:this={canvas} class="visualizer-canvas"></canvas>

<style>
    .visualizer-canvas {
        width: 100%;
        height: 100%;
        display: block;
        opacity: 0.8; /* Subtle blend */
    }
</style>
