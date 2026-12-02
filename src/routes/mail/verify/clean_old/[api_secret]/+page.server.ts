import type {PageServerLoad} from './$types';
import {API_SECRET, EMAIL_VERIFICATION_LIFETIME} from "$app/env/private";
import {error, redirect} from "@sveltejs/kit";
import {getDb} from "#lib/server/db.ts";

export const load: PageServerLoad = async ({params}) => {
    if (params.api_secret != API_SECRET) {
        error(400, 'Invalid api secret');
    }

    const db = await getDb();

    const cutoff = new Date(Date.now() - Number(EMAIL_VERIFICATION_LIFETIME) * 60 * 1000);

    const expired = await db.collection("verification codes")
        .find({ time: { $lt: cutoff } })
        .toArray();

    const emails: string[] = expired.map(doc => doc.email);

    const subscriber_docs = await db.collection("subscribers")
        .find({ email: { $in: emails }, verified: false })
        .toArray();

    if (subscriber_docs.length > 0) {
        const subResult = await db.collection("subscribers").deleteMany({
            _id: { $in: subscriber_docs.map(doc => doc._id) }
        });
        console.log(`Deleted ${subResult.deletedCount} subscribers`);
    }

    if (expired.length > 0) {
        const codeResult = await db.collection("verification codes").deleteMany({
            _id: { $in: expired.map(doc => doc._id) }
        });
        console.log(`Deleted ${codeResult.deletedCount} verification codes`);
    }

    redirect(303, '/');
};