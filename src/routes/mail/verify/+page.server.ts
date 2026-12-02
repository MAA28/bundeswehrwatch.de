import {redirect} from '@sveltejs/kit';
import {MAIL_FROM} from '$app/env/private';
import {transporter} from "#lib/server/mail.ts";
import {hash, randomInt} from "node:crypto";
import {getDb} from "#lib/server/db.ts";

export const load = async ({cookies, url}) => {
    const email = cookies.get('pending_email');

    if (!email) {
        console.error('Could not find email');
        redirect(303, '/');
    }

    const verification_code = hash("sha1", email) + randomInt(10000, 99999).toString();
    const verification_url = `${url.origin}/mail/verify/${verification_code}`
    console.log(`Generated verification_url for email (${email}): ${verification_url}`);

    const db = await getDb();

    db.collection('verification codes').insertOne({email, verification_code, time: new Date()});

    await transporter.sendMail({
        from: MAIL_FROM,
        to: email,
        subject: "Verifiziere dich als Bundeswehrwatcher!",
        html: `<h2>Verifiziere dich als Bundeswehrwatcher!</h2>
        <a href="${verification_url}">Link</a>`,
        headers: {}
    });
    return {email};
};