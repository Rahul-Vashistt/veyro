# Architecture

## Overview

A React single page app talks to an Express API over JSON. The API stores data in MongoDB through Mongoose. Authentication is cookie based, and email is sent through Resend.

```
Browser (React) --/api--> Express API --> MongoDB
                              |
                              +--> Resend
```

## Authentication

### Two tokens

- Access token: a signed JWT that lives 15 minutes. It carries only the user id.
- Refresh token: a random opaque string that lives 7 days. It is not a JWT.

A short access token limits the damage of a leak. The refresh token lets the session continue without asking for a password.

### Why refresh tokens are opaque and stored

An opaque token can be revoked, which a stateless JWT cannot. Only a SHA-256 hash is stored, so a database leak does not expose usable tokens. Documents expire automatically through a TTL index.

### Rotation and reuse detection

Every refresh invalidates the presented token and issues a new one in the same family. If a token that was already used shows up again, someone likely copied it, so the whole family is revoked and the user must sign in again. The claim step is an atomic update so two simultaneous refreshes cannot both succeed.

### Cookies

Both tokens are httpOnly, so scripts cannot read them. The refresh cookie is scoped to `/api/auth` so it is only sent to auth routes. `Secure` is on in production. `SameSite` is configurable and defaults to `lax`.

### Client refresh flow

An Axios interceptor catches a 401, calls the refresh endpoint once (concurrent failures share one request), and retries the original request. If refresh fails, local state is cleared and the user returns to sign in.

### Password handling

Passwords are hashed with bcrypt and excluded from queries by default. Sign-in performs a hash comparison even for unknown emails to keep timing similar. Password reset revokes every session.

### Email tokens

Verification and reset tokens are random, stored as hashes, single use and expire (24 hours and 1 hour). Forgot password always returns the same response, so it does not reveal which emails are registered. Email failures are logged and do not break sign-up.

## Same site deployment through a proxy

Hosting the client and API on different domains makes cookies third party, which several browsers block. The Vercel config proxies `/api` to the API, so the browser only talks to one origin. This keeps `SameSite=Lax`, avoids browser-facing cross-origin requests for the production API path, and reduces exposure to cross-site cookie attacks. Origin validation should still be retained as an additional security measure. If you cannot proxy, set `COOKIE_SAME_SITE=none` and list the client origin in `FRONTEND_URL`.

## Validation and errors

Input is validated in one module before it reaches services, and every field is type checked. This closes the operator injection hole where an object could be sent as an email. Errors flow through a single middleware that maps known cases (invalid JSON, oversized body, Mongoose validation, duplicate keys) to clear 4xx responses and hides internals on 500s.

## Security middleware

helmet for headers, rate limiting with a stricter limit on auth and email routes, a 100 KB body limit, and an origin allow list for CORS. The proxy is trusted in production so rate limits use real client IPs.

## Data model

- User: name, email, password hash, verification state, hashed email and reset tokens
- Transaction: amount, type, category, payment method, description, date, owner. Indexed by owner and date
- Budget: category limit per owner
- RefreshToken: hashed token, family id, expiry, revocation time

## Client structure

Code is organised by feature (`features/auth`, `features/transactions`, `features/dashboard`) with shared components, services and hooks. Server state uses TanStack Query. Auth state is a small Zustand store. Theme is a context that follows the system preference until the user chooses.

## Theming

Colors are CSS variables (`ink`, `paper`) that flip between themes, and `color-scheme` is set so native controls such as dropdowns and date pickers match. Components use these tokens rather than hard coded white or black, which avoids contrast bugs where text and background resolve to the same color.

## Trade-offs

- Soft email verification: users can sign in before verifying. This keeps onboarding smooth, and verification can be enforced per feature later.
- No access token blacklist: a stolen access token works until it expires (15 minutes). Revoking the refresh family stops it from being renewed.
- Transactions are returned as one list and filtered on the client. This is simple and fast for personal data volumes. Server side pagination is the next step if volumes grow.
- No automated tests yet. Adding API integration tests for the auth flow is the most valuable next addition.
