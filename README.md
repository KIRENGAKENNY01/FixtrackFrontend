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
| `API_PROXY_TARGET` | Server-side destination for the Next rewrite. Defaults to the FixTrack Render API in production and `http://localhost:3000` in development. |

The frontend sends API calls to `/fixtrack-api/*`; Next.js rewrites them to `API_PROXY_TARGET`. This prefix avoids Vercel's reserved `/api/auth/*` deployment-protection routes. Keep API traffic same-origin so session cookies remain first-party.

## Authentication and CSRF

The API issues short-lived access and rotating refresh tokens as `HttpOnly`, `SameSite=Lax` cookies. JavaScript cannot read or persist these tokens. The frontend uses `credentials: include`; it does not use browser localStorage for session/authentication. The API validates request origins through NestJS CSRF protection, and its CORS allowlist is configured from `FRONTEND_URL` plus explicitly trusted origins.

Requester registration is completed only after entering the six-digit code sent to the registered email. Codes expire after ten minutes, allow at most five guesses, and can be resent after the one-minute cooldown. Configure Resend on the backend before enabling public registration.

Users can request a password reset from the sign-in page. Reset links are emailed to the account address, expire after 30 minutes, and work once. The backend needs `RESEND_API_KEY`, a verified `MAIL_FROM`, and the exact frontend origin in `FRONTEND_URL` to build the link. The password reset token table is created by the Prisma migration; deploy backend migrations before using the flow.

## Production deployment

1. Deploy `Backend` to Render and apply its Prisma migrations. Configure its production database, JWT secrets, `RESEND_API_KEY`, `MAIL_FROM`, `FRONTEND_URL`, and `NODE_ENV=production` environment variables.
2. Deploy this `Frontend` directory to Vercel.
3. Set `API_PROXY_TARGET` in Vercel to the HTTPS origin of the Render API (for example, `https://fixtrack-backend-cqq4.onrender.com`). The browser prefix is fixed at `/fixtrack-api`.
4. Set the exact Vercel origin in the API's `FRONTEND_URL` (for example `https://fixtrack.vercel.app`). Add any preview origin that needs API access to `CSRF_TRUSTED_ORIGINS` explicitly.
5. Redeploy both services after changing environment variables. Confirm registration email delivery, login, a protected page, and logout in the deployed browser.

Do not expose database URLs, Resend API keys, or JWT secrets as public frontend variables.

## Build

```bash
npm run build
```

The UI is under `app/`, shared components under `components/`, and typed API clients under `lib/api/`.
