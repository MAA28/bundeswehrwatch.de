import {superValidate} from 'sveltekit-superforms';
import {zod4} from 'sveltekit-superforms/adapters';
import {fail, redirect} from '@sveltejs/kit';
import {schema} from './schema.ts';
import {getDb} from "#lib/server/db.ts";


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

        const { email, plz, radius, local_event_newsletter, local_activity_newsletter, global_activity_newsletter } = form.data;

        console.debug(`Adding unverified email: ${email}`);

        const db = await getDb();

        await db.collection('subscribers').updateOne(
            { email },
            { $set: { plz, radius, local_event_newsletter, local_activity_newsletter, global_activity_newsletter,   verified: false } },
            { upsert: true }
        );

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
