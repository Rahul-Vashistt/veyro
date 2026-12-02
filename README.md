# Veyro

Veyro is a full-stack personal finance tracker. It lets you record income and expenses, set category budgets, and understand spending through charts, with a light and dark interface that works on desktop and mobile.

## Demo

- Live app: [Veyro](https://veyro-gules.vercel.app/)

## Features

- Dashboard with balance, monthly income and expenses, savings rate and a spending overview chart
- Transactions with search, category, date and type filters, sorting, pagination and bulk delete
- Budgets per category with progress and alerts
- Analytics with income versus expenses, spending by category and income sources
- Settings for profile, theme, currency and data export
- Light and dark themes, responsive layout, mobile navigation

## Authentication and security

- Short-lived access token (15 minutes) and rotating refresh token (7 days), both in httpOnly cookies
- Refresh tokens are stored hashed, rotated on every use, and a replayed token revokes its whole session family
- Silent refresh on the client, so users are not signed out while the refresh token is valid
- Email verification and password reset through Resend
- bcrypt password hashing, server-side validation, request size limits, helmet, rate limiting, restricted CORS

## Tech stack

Client: React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Zustand, Recharts

Server: Node.js, Express, TypeScript, MongoDB with Mongoose, Resend

## Project structure

```
client/     React single page app
server/     Express API
docs/       Architecture notes
render.yaml Render blueprint for the API
```

## Getting started

Requirements: Node.js 20.11 or newer and a MongoDB instance (local or Atlas).

```
git clone <your-repo-url>
cd veyro
```

API:

```
cd server
cp .env.example .env
npm install
npm run dev
```

Client:

```
cd client
cp .env.example .env
npm install
npm run dev
```

The client runs on http://localhost:5173 and the API on http://localhost:5000.

## Environment variables

Server (`server/.env`):

| Variable | Description |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `FRONTEND_URL` | Allowed origin, comma separated for several |
| `JWT_SECRET` | Secret for access tokens, at least 32 characters in production |
| `ACCESS_TOKEN_TTL_MINUTES` | Access token lifetime, default 15 |
| `REFRESH_TOKEN_TTL_DAYS` | Refresh token lifetime, default 7 |
| `COOKIE_SAME_SITE` | `lax` (default), `strict` or `none` |
| `COOKIE_DOMAIN` | Optional cookie domain |
| `RESEND_API_KEY` | Resend API key. If empty, emails are printed to the server log |
| `EMAIL_FROM` | Sender address. Use a verified domain in production |

Client (`client/.env`):

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | API base URL, for example `http://localhost:5000/api` or `/api` in production |

## Scripts

Server: `npm run dev`, `npm run build`, `npm start`, `npm run typecheck`

Client: `npm run dev`, `npm run build`, `npm run lint`, `npm run preview`

## API overview

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/sign-up` | Create account and send verification email |
| POST | `/api/auth/sign-in` | Issue access and refresh cookies |
| POST | `/api/auth/refresh` | Rotate refresh token and issue a new access token |
| POST | `/api/auth/sign-out` | Revoke refresh token and clear cookies |
| POST | `/api/auth/verify-email` | Confirm email with a token |
| POST | `/api/auth/resend-verification` | Send a new verification email |
| POST | `/api/auth/forgot-password` | Send a reset link |
| POST | `/api/auth/reset-password` | Set a new password and revoke all sessions |
| GET | `/api/health` | Health check |

Transactions, budgets and user routes live under `/api/transactions`, `/api/budgets` and `/api/user` and require authentication.

## Deployment

The recommended setup is the API on Render and the client on Vercel.

1. Create the API from `render.yaml`. Set `MONGO_URI`, `FRONTEND_URL`, `RESEND_API_KEY` and `EMAIL_FROM`.
2. Replace `YOUR-API-HOST` in `client/vercel.json` with your API host.
3. Deploy `client` to Vercel with `VITE_API_URL` set to `/api`.

Vercel proxies `/api` to the API, so cookies stay first party and work in browsers that block third party cookies. See `docs/ARCHITECTURE.md` for the reasoning.

## Architecture

Design decisions and trade-offs are documented in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).