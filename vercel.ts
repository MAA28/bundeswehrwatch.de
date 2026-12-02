import {deploymentEnv, routes, type VercelConfig} from '@vercel/config/v1';

export const config: VercelConfig = {
    framework: "sveltekit",
    "rewrites": [
        {
            "source": "/((?!api/).*)",
            "has": [{ "type": "host", "value": "api.bundeswehrwatch.de" }],
            "destination": "/api/$1"
        }
    ],
    headers: [
        routes.cacheControl('/static/(.*)', {
            public: true,
            maxAge: '1 week',
            immutable: true,
        }),
    ],
    crons: [{path: '/api/cleanup', schedule: '0 0 * * *'}]
}