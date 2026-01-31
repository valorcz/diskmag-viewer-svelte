<script>
    import '../app.css'; // Or wherever you saved style.css
    let { children } = $props();
</script>

<div id="vignette-overlay"></div>
{@render children()}