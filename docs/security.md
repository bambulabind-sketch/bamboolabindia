# Authentication, authorization, and security design

These are implementation requirements, not active protections in this scaffold.

## Authentication

Use opaque, cryptographically random session tokens delivered through HttpOnly cookies. Store only a one-way token hash and session metadata in MongoDB. Never put session tokens, refresh credentials, or sensitive identity data in browser localStorage. Rotate sessions on login/privilege changes; revoke on logout, password reset, and account disablement.

Set Secure in production, HttpOnly, SameSite=Lax, Path=/, and no broad Domain. Use a __Host- cookie name in production where HTTPS and Path=/ requirements are satisfied. Check expiry/revocation during each authenticated lookup; MongoDB TTL deletion is asynchronous. Set TTL retention deliberately, enforce absolute lifetime, and make sliding renewal explicit if adopted.

Local HTTP development requires an explicit non-production secure-cookie override or local HTTPS. Startup validation must reject SESSION_COOKIE_SECURE=false in production. The supplied secure=true template is intentionally conservative.

Hash passwords with a maintained Argon2id implementation and calibrated memory/time/parallelism limits. Store no reversible password values. Reset/verification tokens are random, purpose-scoped, stored hashed, short-lived, and consumed atomically once. Account recovery responses must avoid user enumeration. Do not permit users to self-assign roles.

## Authorization

Central permissions map deliberate grants to customer, support, catalog-manager, and administrator roles during implementation. Deny by default. Route middleware requires authentication/permissions; services enforce resource ownership and privileged transitions. A customer's order lookup must scope by both order ID and authenticated owner. Use controlled role assignment and audit privileged changes.

Next.js layout/session checks protect navigation UX. Express is the final authority on every private operation, including uploads and refunds. Never accept a browser-provided user ID, role, total, or payment-success flag as authoritative.

## Request boundaries

The browser uses the same origin for UI and API. Validate anti-CSRF tokens and Origin on unsafe cookie-authenticated requests; SameSite and CORS alone do not replace CSRF defenses. Establish the token through an authenticated/session bootstrap endpoint during API design. Server-to-server requests need an explicit trusted context and equivalent CSRF strategy; do not simply exempt requests carrying a spoofable header.

Parse payment webhook bodies as raw bytes on dedicated routes before generic JSON parsing. Verify signatures and timestamp tolerance using provider guidance. Exempt only verified provider webhooks from session/CSRF requirements. Deduplicate events durably.

Validate all request body/query/params with allowlists and bounded sizes. Never pass raw query objects into MongoDB filters; reject operator injection and unsafe sort/select fields. Apply security headers, HTTPS at ingress, exact CORS origins, correct trust-proxy hops, and shared rate limits for horizontally scaled deployments. Untrusted forwarded headers must not bypass rate limiting.

## Data, secrets, and external systems

Use least-privilege database/provider credentials and a managed secret store. Never commit actual .env files or put secrets in NEXT_PUBLIC variables. Redact secrets and personal data from logs/errors. Serialize safe DTOs; exclude password hashes and token/session internals. Restrict database network access, encrypt transport/backups, and plan retention/deletion.

Use provider-hosted/tokenized payment collection. Do not store raw card details. Uploaded files require explicit type/size checks, signature inspection, private storage, safe randomized names, and malware scanning where the accepted file types require it. Public read access is deliberate; private objects use short-lived signed access.

In production, validate strong secrets, HTTPS origins, database credentials, provider configuration, cookie policy, and proxy settings at startup. Keep dependency versions locked after selection, review updates, and scan dependencies in CI. No security control in this document is implemented yet.
