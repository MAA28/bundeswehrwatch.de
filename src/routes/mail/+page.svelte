<script lang="ts">
    import {superForm} from 'sveltekit-superforms';
    import {schema} from './schema.ts';
    import {zod4Client} from "sveltekit-superforms/adapters";

    let {data} = $props();

    const {form, errors, enhance, submitting} = superForm(data.form, {
        validators: zod4Client(schema)
    });

    const field = 'bg-surface-raised shadow p-2 text-sm w-full';
    const label = 'flex flex-col gap-1 text-xs font-semibold';
    const check = 'flex items-start gap-2 text-xs cursor-pointer';
    const errorText = 'text-xs text-red-600';
</script>

<div class="flex flex-col gap-3">
    <h2 class="text-lg font-semibold text-text-heading">
        Werde über alle Bundeswehrveranstaltungen in deiner Region informiert!
    </h2>

    <form method="POST" class="grid gap-4 rounded bg-surface p-3 shadow md:grid-cols-2" use:enhance>
        <label class="{label} md:col-span-2">
            Email
            <input
                    class={field}
                    type="email"
                    name="email"
                    autocomplete="email"
                    bind:value={$form.email}
                    aria-invalid={$errors.email ? 'true' : undefined}
            />
            {#if $errors.email}<span class={errorText}>{$errors.email}</span>{/if}
        </label>

        <label class={label}>
            Postleitzahl
            <input
                    class={field}
                    type="text"
                    name="plz"
                    inputmode="numeric"
                    maxlength="5"
                    autocomplete="postal-code"
                    placeholder="z. B. 37073"
                    bind:value={$form.plz}
                    aria-invalid={$errors.plz ? 'true' : undefined}
            />
            {#if $errors.plz}<span class={errorText}>{$errors.plz}</span>{/if}
        </label>

        <label class={label}>
            Radius
            <input
                    class={field}
                    type="number"
                    name="radius"
                    min="0"
                    placeholder="km"
                    bind:value={$form.radius}
                    aria-invalid={$errors.radius ? 'true' : undefined}
            />
            {#if $errors.radius}<span class={errorText}>{$errors.radius}</span>{/if}
        </label>

        <fieldset class="flex min-w-0 flex-col gap-2 md:col-span-2">
            <legend class="mb-1 text-xs font-semibold">Newsletter</legend>

            <label class={check}>
                <input
                        type="checkbox"
                        name="local_acitivity_newsletter"
                        class="mt-0.5 size-4 shrink-0 accent-brand-600"
                        bind:checked={$form.local_event_newsletter}
                />
                <span>Werde über Bundeswehrveranstaltungen, die deine Region betreffen informiert.</span>
            </label>

            <label class={check}>
                <input
                        type="checkbox"
                        name="local_acitivity_newsletter"
                        class="mt-0.5 size-4 shrink-0 accent-brand-600"
                        bind:checked={$form.local_activity_newsletter}
                />
                <span>Werde über lokale Aktivitäten der Friedensbewegung in deiner Region informiert.</span>
            </label>

            <label class={check}>
                <input
                        type="checkbox"
                        name="global_acitivity_newsletter"
                        class="mt-0.5 size-4 shrink-0 accent-brand-600"
                        bind:checked={$form.global_activity_newsletter}
                />
                <span>Werde über überregionale Aktivitäten der Friedensbewegung informiert.</span>
            </label>

            {#if $errors._errors}
                <span class={errorText}>{$errors._errors}</span>
            {/if}
        </fieldset>
        <fieldset class="flex min-w-0 flex-col gap-2 md:col-span-2">
            <legend class="mb-1 text-xs font-semibold">Datenschutz</legend>
            <label class={check}>
                <input type="checkbox" name="consent" class="mt-0.5 size-4 shrink-0 accent-brand-600" bind:checked={$form.consent} />
                <span>Ich erkläre mich mit den <a href="/mail/terms-and-conditions" class="underline text-accent hover:text-accent-hover">AGBs</a> einverstanden.</span>

            </label>

            {#if $errors.consent}<span class={errorText}>{$errors.consent}</span>{/if}
        </fieldset>

        <div class="md:col-span-2">
            <button
                    class="cursor-pointer w-full rounded-full bg-brand-700 px-3 py-2 text-sm font-semibold text-on-accent shadow transition-colors hover:bg-brand-800 disabled:opacity-60"
                    disabled={$submitting}
            >
                Kostenfrei abonnieren!
            </button>
        </div>
    </form>
</div>
