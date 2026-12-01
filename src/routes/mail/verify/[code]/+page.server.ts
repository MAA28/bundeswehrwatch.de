import type {PageServerLoad} from './$types';
import {error, redirect} from "@sveltejs/kit";

export const load: PageServerLoad = async ({params}, ) => {
    const verification_code = params.code;

    // TODO: db look up

    if (true) {
        error(400, 'Invalid verification attempt.');
    }

    return {};
};