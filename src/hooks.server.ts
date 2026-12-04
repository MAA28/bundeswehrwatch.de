import {type Handle, sequence} from '@sveltejs/kit/hooks';
import {AUTH_USER, AUTH_PASSWORD, API_KEY, CRON_SECRET} from "$app/env/private";
import {timingSafeEqual} from 'node:crypto';

function safeEqual(a: string, b: string) {
    const ba = Buffer.from(a), bb = Buffer.from(b);
    return ba.length === bb.length && timingSafeEqual(ba, bb);
}


export const apiAuthHandle: Handle = async ({event, resolve}) => {
    return resolve(event);
    if (event.url.pathname.startsWith('/api/')) {
        const auth = event.request.headers.get('authorization') ?? '';
        const valid = (API_KEY && safeEqual(auth, `Bearer ${API_KEY}`)) || (CRON_SECRET && safeEqual(auth, `Bearer ${CRON_SECRET}`));

        if (!valid) return new Response('Unauthorized', {status: 401});
    }
    return resolve(event);
};

export const developmentAuthHandle: Handle = async ({event, resolve}) => {
    if (!event.url.pathname.startsWith('/api/')) {
        console.log("[ DEV AUTH HANDLE ]")
        const auth = event.request.headers.get('authorization');
        const expected = 'Basic ' + btoa(`${AUTH_USER}:${AUTH_PASSWORD}`);

        if (auth !== expected) {
            return new Response('Authentication required', {
                status: 401,
                headers: {'WWW-Authenticate': 'Basic realm="Geschützt"'}
            });
        }
    } else {
        console.log("[ SKIPPED DEV AUTH HANDLE ]")
    }

    return resolve(event);
};

export const handle = sequence(developmentAuthHandle, apiAuthHandle);