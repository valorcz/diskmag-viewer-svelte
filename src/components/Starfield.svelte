<script lang="ts">
    import { onMount } from 'svelte';
    let canvas: HTMLCanvasElement;
    
    // Minimal Particle System
    onMount(() => {
        const ctx = canvas.getContext('2d')!;
        let w = canvas.width = window.innerWidth;
        let h = canvas.height = window.innerHeight;
        
        const stars = Array(150).fill(0).map(() => ({
            x: Math.random() * w, y: Math.random() * h,
            s: Math.random() * 20, a: Math.random()
        }));

        const loop = () => {
            ctx.clearRect(0,0,w,h);
            stars.forEach(st => {
                ctx.fillStyle = `rgba(255,255,255,${st.a})`;
                ctx.fillRect(st.x, st.y, st.s, st.s);
                st.y = (st.y + st.s * 0.2) % h;
            });
            requestAnimationFrame(loop);
        };
        loop();
    });
</script>

<canvas bind:this={canvas} id="starfield"></canvas>
