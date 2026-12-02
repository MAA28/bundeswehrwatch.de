import type {PageServerLoad} from './$types';
import {error} from "@sveltejs/kit";
import {getDb} from "#lib/server/db.ts";
import {EMAIL_VERIFICATION_LIFETIME} from "$app/env/private";

export const load: PageServerLoad = async ({params},) => {
    const verification_code = params.code;

    const db = await getDb();

    const doc = await db.collection('verification codes').findOne(
        {
            verification_code,
            $expr: {
                $gte: [
                    '$time',
                    {
                        $dateSubtract: {
                            startDate: '$$NOW',
                            unit: 'minute',
                            amount: Number(EMAIL_VERIFICATION_LIFETIME)
                        }
                    }
                ]
            }
        },
        { projection: { _id: 0, email: 1 } }
    );

    const email = doc?.email;

    if (!email) {
        console.error('Could not find email');
        error(400, 'Invalid or expired code' );
    }

    await db.collection('subscribers').updateOne(
        { email },
        { $set: { verified: true } }
    );

    console.log(`Verified email: ${email}`);

    return {};
};