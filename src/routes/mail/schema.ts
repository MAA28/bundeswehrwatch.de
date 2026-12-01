import {superValidate} from "sveltekit-superforms";
import {z} from 'zod';
import {zod4} from "sveltekit-superforms/adapters";

export const schema = z.object({
    plz: z.string().regex(/^\d{5}$/, "Ungültige Postleitzahl"),
    radius: z.number().nonnegative().default(25),
    email: z.email(),
    local_event_newsletter: z.boolean().default(true),
    local_activity_newsletter: z.boolean().default(true),
    global_activity_newsletter: z.boolean().default(true),
    consent: z.boolean().refine((v) => v === true, { message: 'Um die Newsletter zu abonnieren, muss den AGBs zu gestimmt werden.' })
}).refine((d) => d.local_event_newsletter || d.local_activity_newsletter || d.global_activity_newsletter, {
    message: 'Bitte wähle mindestens einen Newsletter aus.'
});
