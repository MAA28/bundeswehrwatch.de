<script lang="ts">
    import './layout.css';
    import Logo from "#lib/assets/Logo.png"
    import Banner from "#lib/assets/Banner.png"
    import type {LayoutProps} from './$types';
    import Navbar from "#lib/components/navbar.svelte";
    import {onMount} from "svelte";
    import {inject} from "@vercel/analytics";
    import {dev} from "$app/env";
    import {page} from "$app/state";


    let origin = page.url.origin;
    let {children, data}: LayoutProps = $props();

    onMount(() => {
            inject({mode: dev ? 'development' : 'production'});
        }
    );
</script>

<svelte:head>
    <!-- Primary Meta Tags -->
    <title>bundeswehrwatch.de |  🪖🔎</title>
    <meta name="title" content="bundeswehrwatch.de |  🪖🔎"/>
    <meta name="description"
          content="Heute hat die Bundeswehr {data.eventCount} Veranstaltungen! Lies mehr darüber auf bundeswehrwatch.de"/>
    <link rel="canonical" href="https://bundeswehrwatch.de/"/>

    <!-- Favicon -->
    <link rel="icon" href="{origin}{Logo}"/>
    <link rel="apple-touch-icon" href="{origin}{Logo}"/>

    <!-- Open Graph / Facebook / LinkedIn -->
    <meta property="og:type" content="website"/>
    <meta property="og:url" content="https://bundeswehrwatch.de/"/>
    <meta property="og:title" content="bundeswehrwatch.de |  🪖🔎"/>
    <meta property="og:description"
          content="Heute hat die Bundeswehr {data.eventCount} Veranstaltungen! Lies mehr darüber auf bundeswehrwatch.de"/>
    <meta property="og:image" content="{origin}{Banner}"/>
    <meta property="og:image:width" content="1200"/>
    <meta property="og:image:height" content="630"/>
    <meta property="og:site_name" content="Bundeswehrwatch"/>

    <!-- X (Twitter) -->
    <meta name="twitter:card" content="summary_large_image"/>
    <meta name="twitter:url" content="https://bundeswehrwatch.de/"/>
    <meta name="twitter:title" content="bundeswehrwatch.de |  🪖🔎"/>
    <meta name="twitter:description"
          content="Heute hat die Bundeswehr {data.eventCount} Veranstaltungen! Lies mehr darüber auf bundeswehrwatch.de"/>
    <meta name="twitter:image" content="{origin}{Banner}"/>
</svelte:head>

<div class="min-h-[100vh] flex flex-col">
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

    <main class="bg-bg m-3 gap-2 flex flex-col flex-1 text-text">
        {@render children()}
    </main>

    <footer class="bg-accent text-surface p-3">
        <h3 class="text-2xl font-black italic mb-3">Impressum</h3>
        <div class="grid grid-cols-2">
            <div>
                <p>Malte Arved Aschenbach</p>
                <p>Hagenweg 41</p>
                <p>37081 Göttingen</p>
            </div>
            <div>
                <p>Kontaktiere uns unter</p>
                <p><a href="mailto:info@bundeswehrwatch.de" c>info@bundeswehrwatch.de</a></p>
                <p><a href="/datenschutz">Datenschutzhinweise</a></p>
            </div>
        </div>
    </footer>
</div>
