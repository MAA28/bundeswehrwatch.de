<script lang="ts">
    import './layout.css';
    import Logo from "#lib/assets/Logo.png"
    import Banner from "#lib/assets/Banner.png"
    import type {LayoutProps} from './$types';
    import Impressum from "#lib/components/impressum.svelte";
    import Header from "#lib/components/header.svelte";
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
    <Header/>

    <main class="bg-bg m-3 gap-2 flex flex-col flex-1 text-text">
        {@render children()}
    </main>

    <Impressum/>
</div>
