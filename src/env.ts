import { defineEnvVars } from '@sveltejs/kit/env';

const required = (name: string) => (value: string | undefined) => {
    if (!value) throw new Error(`${name} must be set`);
    return value;
};

export const variables = defineEnvVars({
    AUTH_USER: {
        public: false,
        schema: required("AUTH_USER"),
    },
    AUTH_PASSWORD:{
        public: false,
        schema: required("AUTH_PASSWORD"),
    },
    MONGODB_USER: {
        public: false,
        schema: required("MONGODB_USER"),
    },
    MONGODB_PASSWORD: {
        public: false,
        schema: required("MONGODB_PASSWORD"),
    },
    MONGODB_DB: {
        public: false,
        schema: required("MONGODB_DB"),
    },
    MAIL_FROM: {
        public: false,
        schema: required("MAIL_FROM"),
    },
    SMTP_USER: {
        public: false,
        schema: required("SMTP_USER"),
    },
    SMTP_PASSWORD: {
        public: false,
        schema: required("SMTP_PASSWORD"),
    },
    SMTP_PORT: {
        public: false,
        schema: required("SMTP_PORT"),
    },
    SMTP_HOST: {
        public: false,
        schema: required("SMTP_HOST"),
    },
    EMAIL_VERIFICATION_LIFETIME: {
        public: false,
        schema: required("EMAIL_VERIFICATION_LIFETIME"),
    },
    API_KEY: {
        public: false,
        schema: required("API_KEY"),
    },
    CRON_SECRET: {
        public: false,
        schema: required("CRON_SECRET"),
    },
    RESEND_API_KEY: {
        public: false,
        schema: required("RESEND_API_KEY"),
    },
});