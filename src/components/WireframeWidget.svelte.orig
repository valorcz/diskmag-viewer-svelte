<script>
    // No JS logic needed, pure CSS animation
</script>

<div class="scene">
    <div class="cube">
        <div class="face front"></div>
        <div class="face back"></div>
        <div class="face right"></div>
        <div class="face left"></div>
        <div class="face top"></div>
        <div class="face bottom"></div>
    </div>
</div>

<style>
    .scene {
        width: 80px;
        height: 80px;
        perspective: 400px;
        margin-right: 2rem;
        /* Center in the flex layout if needed */
        flex-shrink: 0;
    }

    .cube {
        width: 100%;
        height: 100%;
        position: relative;
        transform-style: preserve-3d;
        animation: rotate 10s infinite linear;
    }

    .face {
        position: absolute;
        width: 100%;
        height: 100%;
        border: 2px solid var(--accent); /* Uses your theme color */
        background: rgba(0, 0, 0, 0.1);
        opacity: 0.8;
    }

    /* Transform faces into a cube */
    .front  { transform: rotateY(  0deg) translateZ(40px); }
    .back   { transform: rotateY(180deg) translateZ(40px); }
    .right  { transform: rotateY( 90deg) translateZ(40px); }
    .left   { transform: rotateY(-90deg) translateZ(40px); }
    .top    { transform: rotateX( 90deg) translateZ(40px); }
    .bottom { transform: rotateX(-90deg) translateZ(40px); }

    @keyframes rotate {
        0% { transform: rotateX(0deg) rotateY(0deg); }
        100% { transform: rotateX(360deg) rotateY(360deg); }
    }
</style>