import { defineEnvVars } from '@sveltejs/kit/env';

const required = (name: string) => (value: string | undefined) => {
    if (!value) throw new Error(`${name} must be set`);
    return value;
};

export const variables = defineEnvVars({
    AUTH_USER: {
        description: "Authentication for developer",
        public: false,
        schema: required("AUTH_USER"),
    },
    AUTH_PASSWORD:{
        description: "Authentication for developer",
        public: false,
        schema: required("AUTH_PASSWORD"),
    },
    MONGODB_URI: {
        description: "URI to a mongodb",
        public: false,
        schema: required("MONGODB_URI"),
    },
});