import {superValidate} from 'sveltekit-superforms';
import {zod4} from 'sveltekit-superforms/adapters';
import {fail, redirect} from '@sveltejs/kit';
import {schema} from './schema.ts';


export const load = async () => {
    const form = await superValidate(zod4(schema));
    return {form};
};

export const actions = {
    default: async ({request, cookies}) => {
        const form = await superValidate(request, zod4(schema));

        if (!form.valid) {
            return fail(400, {form});
        }
        const { email, plz, radius, local_acitivity_newsletter, global_acitivity_newsletter } = form.data;

        // 1. store the pending subscription in your DB (unverified) and send the mail
        // await db.collection('subscribers').updateOne(
        //     { email },
        //     { $set: { plz, radius, local_acitivity_newsletter, global_acitivity_newsletter, verified: false } },
        //     { upsert: true }
        // );

        // 2. remember the email for the next page
        cookies.set('pending_email', email, {
            path: '/',
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            maxAge: 60 * 15
        });

        redirect(303, '/mail/verify');
    }
};
