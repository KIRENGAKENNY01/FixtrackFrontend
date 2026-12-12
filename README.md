# FixTrack frontend

The FixTrack portal is a Next.js application for requesters, technicians, facility managers, and administrators. It uses the NestJS API in `../Backend` for authentication, maintenance requests, work orders, analytics, notifications, and user management.

## Requirements

- Node.js 20 or newer
- The FixTrack API running locally, or a deployed API URL

## Local development

From this directory:

```bash
npm install
npm run dev
```

Open `http://localhost:3001` (or the URL printed by Next.js). The default API proxy target is `http://localhost:3000`, matching the backend's default port. Start the API separately from `../Backend` with `npm run start:dev`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `API_PROXY_TARGET` | Server-side destination for the Next rewrite, such as `https://fixtrack-api.onrender.com`. |
| `NEXT_PUBLIC_API_BASE_URL` | Browser API prefix. Keep this as `/api` so browser traffic remains same-origin and cookies stay first-party. |

The frontend sends API calls to `/api/*`; Next.js rewrites them to `API_PROXY_TARGET`. Do not point the browser directly at a separate Render origin when using cookie sessions.

## Authentication and CSRF

The API issues short-lived access and rotating refresh tokens as `HttpOnly`, `SameSite=Lax` cookies. JavaScript cannot read or persist these tokens. The frontend uses `credentials: include`; it does not use browser localStorage for session/authentication. The API validates request origins through NestJS CSRF protection, and its CORS allowlist is configured from `FRONTEND_URL` plus explicitly trusted origins.

Requester registration is completed only after entering the six-digit code sent to the registered email. Codes expire after ten minutes, allow at most five guesses, and can be resent after the one-minute cooldown. Configure SMTP on the backend before enabling public registration.

## Production deployment

1. Deploy `Backend` to Render and apply its Prisma migrations. Configure its production database, JWT secrets, SMTP, `FRONTEND_URL`, and `NODE_ENV=production` environment variables.
2. Deploy this `Frontend` directory to Vercel.
3. Set `API_PROXY_TARGET` in Vercel to the HTTPS origin of the Render API. Set `NEXT_PUBLIC_API_BASE_URL=/api` (or leave it unset, since `/api` is the default).
4. Set the exact Vercel origin in the API's `FRONTEND_URL` (for example `https://fixtrack.vercel.app`). Add any preview origin that needs API access to `CSRF_TRUSTED_ORIGINS` explicitly.
5. Redeploy both services after changing environment variables. Confirm registration email delivery, login, a protected page, and logout in the deployed browser.

Do not expose database URLs, SMTP credentials, or JWT secrets as public frontend variables.

## Build

```bash
npm run build
```

The UI is under `app/`, shared components under `components/`, and typed API clients under `lib/api/`.
