import { superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { z } from 'zod';
import { message } from 'sveltekit-superforms';
import { fail } from '@sveltejs/kit';


const schema = z.object({
    plz: z.string().regex(/^\d{5}$/, "Ungültige Postleitzahl"),
    radius: z.number().nonnegative(),
    email: z.email(),
    local_acitivity_newsletter: z.boolean(),
    global_acitivity_newsletter: z.boolean()
});

export const load = async () => {
  const form = await superValidate(zod4(schema));

  return { form };
};

export const actions = {
    default: async ({ request }) => {
        const form = await superValidate(request, zod4(schema));
        console.log(form);

        if (!form.valid) {
            // Return { form } and things will just work.
            return fail(400, { form });
        }

        
        // Return the form with a status message
        return message(form, 'Form posted successfully!');
    }
};
