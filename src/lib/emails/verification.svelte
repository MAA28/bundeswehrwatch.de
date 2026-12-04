<script>
    import {
        Html,
        Head,
        Body,
        Preview,
        Container,
        Section,
        Text,
        Button,
        Row
    } from '@better-svelte-email/components';
    import Impressum from '#lib/components/impressum.svelte';

    let {verification_url = '/mail/verify/test'} = $props();
</script>
<Html>
<Head/>
<Body class="bg-bg">
<Preview preview="Verifiziere dich als Bundeswehrwatcher!"/>
<Container class="mx-auto p-2">
    <Section class="text-center">
        <Text class="text-text-heading text-2xl font-extrabold text-center">
            Verifiziere dich als
            <span class="text-3xl font-light italic">Bundeswehrwatcher!</span>
        </Text>
        <div class="text-center mt-2">
            <Button href={verification_url} class="bg-accent p-3 shadow-2xl">
                <span class="text-cream-200 font-extrabold underline">
                    Hier klicken um dich zu verifizieren
                </span>
            </Button>
        </div>
    </Section>
</Container>
<Section class="mt-10">
    <Impressum />
</Section>
</Body>
</Html>