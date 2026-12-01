import nodemailer from 'nodemailer';
import {SMTP_USER, SMTP_PORT, SMTP_PASSWORD, SMTP_HOST, MAIL_FROM} from '$app/env/private';

export const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT ?? 587),
    secure: Number(SMTP_PORT) === 465,
    auth: {user: SMTP_USER, pass: SMTP_PASSWORD}
});

export function sendMail(opts: {
    to: string;
    subject: string;
    html: string;
    text?: string;
    headers?: Record<string, string>;
}) {
    return transporter.sendMail({from: MAIL_FROM, ...opts});
}