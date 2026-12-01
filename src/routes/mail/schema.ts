import {superValidate} from "sveltekit-superforms";
import {z} from 'zod';
import {zod4} from "sveltekit-superforms/adapters";

export const schema = z.object({
    plz: z.string().regex(/^\d{5}$/, "Ungültige Postleitzahl"),
    radius: z.number().nonnegative().default(25),
    email: z.email(),
    local_event_newsletter: z.boolean().default(true),
    local_acitivity_newsletter: z.boolean().default(true),
    global_acitivity_newsletter: z.boolean().default(true)
}).refine((d) => d.local_event_newsletter || d.local_acitivity_newsletter || d.global_acitivity_newsletter, {
    message: 'Bitte wähle mindestens einen Newsletter aus.'
});
