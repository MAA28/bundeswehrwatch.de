import type { Handle } from '@sveltejs/kit/hooks';
import { AUTH_USER, AUTH_PASSWORD } from "$app/env/private";


export const handle: Handle = async ({ event, resolve }) => {
    console.log("[ AUTH HANDLE ]")
    const auth = event.request.headers.get('authorization');
    const expected = 'Basic ' + btoa(`${AUTH_USER}:${AUTH_PASSWORD}`);

    if (auth !== expected) {
        return new Response('Authentication required', {
            status: 401,
            headers: { 'WWW-Authenticate': 'Basic realm="Geschützt"' }
        });
    }

    return resolve(event);
};