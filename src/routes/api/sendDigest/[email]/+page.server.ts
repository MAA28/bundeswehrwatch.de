import type { PageServerLoad } from './$types';
import { RESEND_API_KEY } from '$app/env/private';
import { getDb } from '#lib/server/db.ts';
import { Renderer } from '@better-svelte-email/server';
import { Resend } from 'resend';
import Digest from '#lib/emails/digest.svelte';
import layoutStyles from '#routes/layout.css?raw';

const { render } = new Renderer({ customCSS: layoutStyles });
const resend = new Resend(RESEND_API_KEY);

const distanceKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const rad = (deg: number) => (deg * Math.PI) / 180;
    const a =
        Math.sin(rad(lat2 - lat1) / 2) ** 2 +
        Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.sqrt(a));
};

export const load: PageServerLoad = async ({ params, url }) => {
    const email = decodeURIComponent(params.email);
    const db = await getDb();

    /* pull user data from db */
    const user = await db.collection('subscribers').findOne({ email });
    if (!user) {
        console.error('No user found.');
        return { email, sent: false, reason: 'unknown_user' };
    }

    /* based on that pull the event data */
    const now = new Date();
    const candidates = await db
        .collection('events')
        .find({
            $expr: {
                $gte: [
                    {
                        $dateFromString: {
                            dateString: "$Zeitraum bis",
                            format: "%d.%m.%Y",
                            timezone: "Europe/Berlin",
                            onError: null,
                            onNull: null,
                        },
                    },
                    now, // a JS Date object
                ],
            },
        })
        .sort({ "Zeitraum von": 1 })
        .toArray();

    const events = candidates.map(
        (e) => {
            let distance = distanceKm(user.lat, user.lng, e.lat, e.lng);
            return {
                distance,
                event: e
            }
        }
    ).filter((e) => e.distance <= user.radius);

    if (events.length === 0) {
        console.warn('No events found.');
        return { email, sent: false, reason: 'no_events' };
    }

    const db_url = `${url.origin}/db?region=plz&plz=${user.plz}&radius=${user.radius}&from=${now.toISOString().slice(0, 10)}`

    /* email sending logic */
    const html = await render(Digest, {
        props: {
            events: events, // ObjectId is not serializable for props
            plz: user.plz.toString(),
            radius: Number(user.radius),
            sent_date: new Date().toDateString(),
            events_url: `${url.origin}/events`,
            db_url: db_url
        }
    });

    const { error } = await resend.emails.send({
        from: 'newsletter@bundeswehrwatch.de',
        to: email,
        subject: `${events.length} Bundeswehr-Veranstaltungen in deiner Nähe`,
        html
    });

    if (error) {
        console.error(`Could not send digest to ${email}:`, error);
        return { email, sent: false, reason: 'send_failed' };
    }
    console.log("Email sent:", email);

    return { email, sent: true, count: events.length };
}
    ;
