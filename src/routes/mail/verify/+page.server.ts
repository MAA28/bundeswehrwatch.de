import {redirect} from '@sveltejs/kit';
import {MAIL_FROM, RESEND_API_KEY} from '$app/env/private';
import {transporter} from "#lib/server/mail.ts";
import {hash, randomInt} from "node:crypto";
import {getDb} from "#lib/server/db.ts";
import {Renderer} from "@better-svelte-email/server";
import {Resend} from "resend";
import Verification from "#lib/emails/verification.svelte"
import layoutStyles from '#routes/layout.css?raw';

const { render } = new Renderer({ customCSS: layoutStyles });
const resend = new Resend(RESEND_API_KEY);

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

    const html = await render(Verification, { props: { verification_url } });
    await resend.emails.send({
        from: 'onboarding@bundeswehrwatch.de',
        to: email,
        subject: 'Verifiziere dich als Bundeswehrwatcher!',
        html
    });

    return {email};
};