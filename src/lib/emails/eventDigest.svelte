<script lang="ts">
    import {
        Html,
        Head,
        Body,
        Preview,
        Container,
        Section,
        Row,
        Column,
        Text,
        Button,
        Link
    } from '@better-svelte-email/components';
    import type {BundeswehrEvent} from '#lib/events/bundeswehrEvent.js';
    import {eventColors} from '#lib/events/eventColors.js';

    type DigestEvent = { event: BundeswehrEvent; distance: number };


    let {
        events = [
            {
                event: {
                    'Art der Veranstaltung': 'Truppenbesuche von Schulen',
                    'Besuchter Truppenteil': 'Beispielkaserne Fritzlar',
                    'Name der Schule': 'Beispiel-Realschule',
                    'Klassenstufe(n)': '9',
                    'Bundesland': 'Hessen',
                    'Zeitraum von': '2027-01-15',
                    'Zeitraum bis': '2027-01-15',
                    'PLZ': '45678',
                    'lat': 51.13,
                    'lng': 9.28,
                    'Quelle': 'Beispielquelle'
                }, distance: 8
            },
            {
                event: {
                    'Art der Veranstaltung': 'Messeausstellungen',
                    'Ort': 'Beispielhausen',
                    'Anlass': 'Ausbildungsmesse',
                    'Infomobil': 'Ja',
                    'Infotruck': 'Ja',
                    'Bundesland': 'Hessen',
                    'Zeitraum von': '2027-01-09',
                    'Zeitraum bis': '2027-01-10',
                    'PLZ': '34567',
                    'lat': 51.3,
                    'lng': 9.5,
                    'Quelle': 'Beispielquelle'
                }, distance: 14.3
            }
        ],
        plz = '37073',
        radius = 25,
        sent_date = '04.12.2026',
        settings_url = 'https://example.com/einstellungen',
        unsubscribe_url = 'https://example.com/abmelden',
    }: {
        events: DigestEvent[];
        plz: string;
        radius: number;
        sent_date: string;
        settings_url: string;
        unsubscribe_url: string;
    } = $props();

    const count = $derived(events.length);
    const label = $derived(count === 1 ? 'Bundeswehrveranstaltung' : 'Bundeswehrveranstaltungen');

    // Safe field access: not every event type has every field
    function get(e: BundeswehrEvent, key: string): string {
        const value = (e as unknown as Record<string, unknown>)[key];
        return typeof value === 'string' ? value.trim() : '';
    }

    // "Ja"/"Nein"-style fields: shown only if filled and not "nein"
    function isYes(value: string): boolean {
        return value !== '' && value.toLowerCase() !== 'nein';
    }

    function formatDate(value: string): string {
        const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
        return iso ? `${iso[3]}.${iso[2]}.${iso[1]}` : value;
    }

    function dateRange(e: BundeswehrEvent): string {
        const from = formatDate(get(e, 'Zeitraum von'));
        const to = formatDate(get(e, 'Zeitraum bis'));
        return to && to !== from ? `${from} – ${to}` : from;
    }

    function location(e: BundeswehrEvent): string {
        const ort = get(e, 'Ort');
        const plz = get(e, 'PLZ');
        const land = get(e, 'Bundesland');
        const place = [ort, plz ? `(${plz})` : ''].filter(Boolean).join(' ');
        return [place, land].filter(Boolean).join(', ');
    }

    // Headline of the card, depending on the event type
    function title(e: BundeswehrEvent): string {
        switch (e['Art der Veranstaltung']) {
            case 'Karriereberatungen':
                return get(e, 'Name der Schule/Hochschule');
            case 'Vorträge in Jobcentern oder Berufsinformationszentren':
                return get(e, 'Jobcenter') || get(e, 'BIZ');
            case 'Veranstaltungen von Vereinen':
                return get(e, 'Name des Vereins bzw. der Veranstaltung');
            case 'Gelöbnisse, Zapfenstreiche oder andere Militärrituale':
                return get(e, 'Art der Zeremonie') || get(e, 'Anlass');
            case 'POL&IS':
                return get(e, 'Schule bzw. Liegenschaft, in der die Simulation durchgeführt wird');
            case 'Seminare mit Jugendoffizieren':
                return get(e, 'Art des Seminars');
            case 'Truppenbesuche von Schulen':
                return get(e, 'Name der Schule');
            default:
                return get(e, 'Anlass');
        }
    }

    // Optional extra line(s) under the date/location
    function details(e: BundeswehrEvent): string[] {
        const lines: (string | false)[] = [];
        switch (e['Art der Veranstaltung']) {
            case 'Karriereberatungen':
                lines.push(
                    get(e, 'Schultyp'),
                    get(e, 'Klassenstufe(n)') && `Klassenstufe(n): ${get(e, 'Klassenstufe(n)')}`,
                    get(e, 'Maßnahme im Unterricht') && 'Maßnahme im Unterricht',
                    isYes(get(e, 'Infomobil')) && 'Mit Infomobil',
                    isYes(get(e, 'Infotruck')) && 'Mit Infotruck'
                );
                break;
            case 'Messeausstellungen':
            case 'Sportveranstaltungen':
                lines.push(
                    isYes(get(e, 'Infomobil')) && 'Mit Infomobil',
                    isYes(get(e, 'Infotruck')) && 'Mit Infotruck'
                );
                break;
            case 'Auftritte von Musikkorps':
            case 'Öffentlichkeitsarbeit':
                lines.push(
                    get(e, 'Art der Maßnahme'),
                    get(e, 'Örtlichkeit') && `Örtlichkeit: ${get(e, 'Örtlichkeit')}`
                );
                break;
            case 'Gelöbnisse, Zapfenstreiche oder andere Militärrituale':
                lines.push(
                    get(e, 'Örtlichkeit der Zeremonie') &&
                    `Örtlichkeit: ${get(e, 'Örtlichkeit der Zeremonie')}`,
                    get(e, 'Teilnehmende Einheiten/Dienststellen')
                );
                break;
            case 'Seminare mit Jugendoffizieren':
                lines.push(
                    get(e, 'Name der Schule'),
                    get(e, 'Klassenstufe(n)') && `Klassenstufe(n): ${get(e, 'Klassenstufe(n)')}`
                );
                break;
            case 'Truppenbesuche von Schulen':
                lines.push(
                    get(e, 'Besuchter Truppenteil') && `Besucht: ${get(e, 'Besuchter Truppenteil')}`,
                    get(e, 'Klassenstufe(n)') && `Klassenstufe(n): ${get(e, 'Klassenstufe(n)')}`
                );
                break;
            case 'Veranstaltungen von Vereinen':
                lines.push(get(e, 'Sonstige Hinweise (z.B. Kooperation oder Veranstaltung)'));
                break;
            case 'KarriereTreffs':
            case 'POL&IS':
            case 'Vorträge in Jobcentern oder Berufsinformationszentren':
                break;
        }
        return lines.filter((l): l is string => Boolean(l));
    }
</script>

<Html lang="de">
<Head>
    <meta name="color-scheme" content="light only"/>
    <meta name="supported-color-schemes" content="light only"/>
</Head>
<Body class="m-0 bg-[#EDE5D6] p-0 font-sans">
<Preview preview="{count} {label} in deinem Umkreis von {radius} km um {plz}."/>

<Container class="mx-auto w-full max-w-[600px] px-3 py-6">

    <!-- Header -->
    <Section class="px-6 pb-4">
        <Row>
            <Column>
                <Text class="m-0 text-[22px] font-bold text-[#DB4A2B]">Bundeswehrwatch</Text>
            </Column>
            <Column class="text-right">
                <Text class="m-0 text-xs text-[#6B5E54]">{sent_date}</Text>
            </Column>
        </Row>
    </Section>

    <!-- Intro -->
    <Section class="px-6 pb-5">
        <Text class="m-0 mb-2 text-2xl font-bold leading-[30px] text-[#DB4A2B]">
            Das passiert in deiner Nähe
        </Text>
        <Text class="m-0 text-[15px] leading-[22px] text-[#B83A20]">
            In den nächsten Wochen gibt es <strong>{count} {label}</strong>
            im Umkreis von <strong>{radius}&nbsp;km</strong> um die PLZ <strong>{plz}</strong>.
        </Text>
    </Section>

    <!-- Events -->
    {#each events as {event, distance}}
        {@const type = event['Art der Veranstaltung']}
        {@const quelle = get(event, 'Quelle')}
        <Section class="px-6 pb-3">
            <Row class="rounded-md bg-[#F4EEE3]">
                <!-- Farbstreifen = Farbe der Veranstaltungsart -->
                <Column
                        style="width:4px;background-color:{eventColors[type]};font-size:0;line-height:0;border-radius:6px 0 0 6px;">
                    &nbsp;
                </Column>
                <Column class="px-4 py-3.5">
                    <Row>
                        <Column>
                            <Text class="m-0 text-[13px] font-bold text-[#B83A20]">{type}</Text>
                        </Column>
                        <Column class="whitespace-nowrap pl-2 text-right align-top">
                            <Text class="m-0 text-xs text-[#6B5E54]">{Math.round(distance)}&nbsp;km</Text>
                        </Column>
                    </Row>
                    <Text class="m-0 mb-0.5 mt-2 text-base font-bold leading-[22px] text-[#DB4A2B]">
                        {title(event)}
                    </Text>
                    <Text class="m-0 text-[13px] leading-5 text-[#B83A20]">
                        {dateRange(event)} &middot; {location(event)}
                    </Text>
                    {#each details(event) as line}
                        <Text class="m-0 text-[13px] leading-5 text-[#6B5E54]">{line}</Text>
                    {/each}
                    {#if quelle}
                        <Text class="m-0 mt-1.5 text-[11px] leading-4 text-[#6B5E54]">
                            Quelle: {quelle}
                        </Text>
                    {/if}
                </Column>
            </Row>
        </Section>
    {/each}

    <!-- Button -->
    <Section class="px-6 pb-7 pt-2 text-center">
        <Button
                href="https://bundeswehrwatch.de"
                class="rounded-md bg-[#B83A20] px-6 py-3 text-[15px] font-bold text-[#FAF7F1] no-underline">
            Alle Veranstaltungen auf der Karte
        </Button>
    </Section>

    <!-- Footer -->
    <Section class="border-t border-solid border-[#D9CFBC] px-6 pt-4">
        <Text class="m-0 mb-2 text-xs leading-[18px] text-[#6B5E54]">
            Du erhältst diese E-Mail, weil du dich für Hinweise zu Bundeswehrveranstaltungen
            in deiner Region angemeldet hast.
        </Text>
        <Text class="m-0 text-xs leading-[18px] text-[#6B5E54]">
            <Link href={settings_url} class="text-[#B83A20] underline">Einstellungen ändern</Link>
            &nbsp;&middot;&nbsp;
            <Link href={unsubscribe_url} class="text-[#B83A20] underline">Abmelden</Link>
            &nbsp;&middot;&nbsp;
            <Link href="https://bundeswehrwatch.de/impressum" class="text-[#B83A20] underline">Impressum</Link>
        </Text>
    </Section>

</Container>
</Body>
</Html>