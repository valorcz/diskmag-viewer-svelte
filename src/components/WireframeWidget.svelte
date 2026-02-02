<script>
    import { onMount } from 'svelte';

    // Configuration
    const count = 40; // Number of dots
    const size = 40;  // Radius of the sphere in pixels

    // The Golden Angle (approx 2.399 radians)
    // This is the magic number that creates the spiral packing
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    let dots = [];

    // Generate coordinates on mount (or run right away)
    // We calculate this once; CSS handles the animation.
    for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2; // y goes from 1 to -1
        const radius = Math.sqrt(1 - y * y); // Radius at y
        
        const theta = goldenAngle * i; // Golden angle increment

        const x = Math.cos(theta) * radius;
        const z = Math.sin(theta) * radius;

        // Create spiral color patterns using HSL
        // i * 5 ensures the color shifts gradually along the spiral
        const color = `hsl(${i * 5}, 100%, 60%)`;

        dots.push({
            x: x * size,
            y: y * size,
            z: z * size,
            color
        });
    }
</script>

<div class="scene">
    <div class="sphere">
        {#each dots as dot}
            <div 
                class="dot"
                style="
                    transform: translate3d({dot.x}px, {dot.y}px, {dot.z}px);
                    background-color: {dot.color};
                "
            ></div>
        {/each}
    </div>
</div>

<style>
    .scene {
        width: 80px;
        height: 80px;
        perspective: 800px; /* Determines how "3D" it looks */
        display: flex;
        align-items: center;
        justify-content: center;
/*        background: #111; */
/*        overflow: hidden; */
    }

    .sphere {
        position: relative;
        width: 0;
        height: 0;
        transform-style: preserve-3d;
        animation: spin 15s linear infinite;
    }

    .dot {
        position: absolute;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        /* Center the dot on its coordinate */
        top: -3px;
        left: -3px;
        /* Make the dots glow */
        box-shadow: 0 0 4px currentColor;
        /* Optional: Backface visibility makes dots behind the sphere disappear, 
           giving a solid look. Remove this line for a "transparent" wireframe look. */
        backface-visibility: hidden; 
    }

    @keyframes spin {
        0% { transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg); }
        100% { transform: rotateX(360deg) rotateY(360deg) rotateZ(180deg); }
    }
</style>
