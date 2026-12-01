import { redirect } from '@sveltejs/kit';
import {MAIL_FROM} from '$app/env/private';
import {transporter} from "#lib/server/mail.ts";
import {hash, randomInt} from "node:crypto";

export const load = async ({ cookies }) => {
    const email = cookies.get('pending_email');

    if (!email) {
        redirect(303, '/');
    }

    const verification_code = hash("sha1", email) + randomInt(10000, 99999).toString();
    console.log(`Verification code: ${verification_code}`);
    // TODO: Put the code in the db

    await transporter.sendMail({
        from: MAIL_FROM,
        to: email,
        subject: "Verifiziere dich als Bundeswehrwatcher!",
        html: `<h2>Verifiziere dich als Bundeswehrwatcher!</h2>
        <a href="bundeswehrwatch.de/mail/verify/${verification_code}">Link</a>`,
        headers: {
        }
    });
    return { email };
};