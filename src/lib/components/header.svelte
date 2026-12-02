<script lang="ts">
    import Navbar from "#lib/components/navbar.svelte";
</script>

<header class="p-3 bg-bg flex flex-col items-center">
    <h1 class="font-sans italic p-3 text-text-heading font-extrabold relative">
        <span class="sm:text-2xl left-7 relative">Wo wirbt</span><br>
        <span class="sm:text-5xl">die Bundeswehr</span><br>
        <span class="sm:text-3xl left-10 relative">heute voraussichtlich?</span>
    </h1>
    <p class="text-xs text-text-muted flex gap-1 items-center not-sm:flex-col">
        <a href="https://bundeswehrwatch.de" class="font-sans font-extrabold hover:text-text">bundeswehrwatch.de</a>
        <span class="italic"> sponsered by </span>
        <a href="https://www.schulstreikgegenwehrpflicht.de" class="font-sans font-extrabold hover:text-text">SCHULSTREIK GEGEN
            WEHRPFLICHT</a>
    </p>
    <Navbar/>
</header>
