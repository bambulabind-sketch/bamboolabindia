# Complete project file inventory

Current source/configuration/assets only. Local environment files, installed dependencies, generated output, cache, and local database data are excluded. The homepage is implemented; most other commerce modules remain intent-only placeholders.

| File | Purpose |
| --- | --- |
| `.editorconfig` | Shared editor formatting. |
| `.gitattributes` | Consistent line endings and binary asset handling. |
| `.gitignore` | Protect local secrets and exclude generated output and local data. |
| `.prettierignore` | Formatting exclusions. |
| `README.md` | Current project status, local setup, active features, commands, and verification limits. |
| `backend/.env.example` | Backend environment template; secrets remain server-side and must be validated at startup. |
| `backend/.env.test.example` | Isolated backend test configuration template; external providers must be replaced with fakes. |
| `backend/eslint.config.mjs` | Backend lint rules and import boundaries. |
| `backend/package.json` | Express/Mongoose API dependencies and scripts. |
| `backend/scripts/README.md` | Future explicit CLI entry points for migrations, development seeds, and maintenance. Require environment validation, dry-run where appropriate, and a deliberate production target. |
| `backend/scripts/homepage-content.ts` | Initial content using supplied banner assets and official destinations. |
| `backend/scripts/seed-homepage.ts` | Explicit idempotent homepage content seed, preserving existing edits. |
| `backend/src/app.ts` | Express composition root: request context, security, routes, not-found, and final error middleware; do not listen here. |
| `backend/src/config/auth.ts` | Session lifetime, cookie, password, token, and permission policies. |
| `backend/src/config/cors.ts` | Explicit allowed origins; credentials cannot use wildcard origins. |
| `backend/src/config/database.ts` | MongoDB connection options and safe transaction defaults. |
| `backend/src/config/env.ts` | Validate and freeze environment configuration; fail startup on missing secrets or invalid values. |
| `backend/src/config/logger.ts` | Structured log level and redaction configuration. |
| `backend/src/config/storage.ts` | Private object storage configuration and upload limits. |
| `backend/src/database/connection.ts` | Connect, monitor, and close MongoDB connections. |
| `backend/src/database/indexes/README.md` | Reviewed unique, compound, partial, and TTL index plans. Provision indexes through controlled migrations, not automatic production startup. |
| `backend/src/database/migrations/README.md` | Versioned forward migrations, migration ledger, rollout/rollback plans, and index changes. Never run production migrations automatically on every API startup. |
| `backend/src/database/seeds/README.md` | Explicit development/test-only seed scripts using synthetic data. No default production administrator or static password. |
| `backend/src/database/transaction.ts` | Transaction/session helper for multi-document invariants; requires a replica set. |
| `backend/src/events/event-dispatcher.ts` | Route persisted events to registered handlers; no in-memory-only delivery guarantees. |
| `backend/src/events/event-types.ts` | Versioned domain event names and payload contracts. |
| `backend/src/events/outbox.model.ts` | Durable outbox persistence schema with lease, attempts, next-attempt, and delivery state. |
| `backend/src/events/outbox.repository.ts` | Persist events in the business transaction; atomically lease events to workers. |
| `backend/src/health/health.controller.ts` | Report process liveness and required dependency readiness without exposing configuration. |
| `backend/src/health/health.routes.ts` | Minimal liveness and readiness endpoints. |
| `backend/src/infrastructure/email/email.client.ts` | Email provider adapter with timeouts and bounded retries. |
| `backend/src/infrastructure/email/templates/order-confirmation.ts` | Order confirmation template using persisted order snapshots. |
| `backend/src/infrastructure/email/templates/reset-password.ts` | Password reset template with bounded, single-use token lifetime. |
| `backend/src/infrastructure/email/templates/verify-email.ts` | Email verification template; do not log raw tokens. |
| `backend/src/infrastructure/jobs/job-store.ts` | Durable job claim, lease, retry, and completion persistence; MongoDB initially. |
| `backend/src/infrastructure/logger/logger.ts` | Structured logger adapter; output machine-readable logs to stdout. |
| `backend/src/infrastructure/payments/payment.gateway.ts` | Provider-neutral payment/refund contract. |
| `backend/src/infrastructure/payments/provider.adapter.ts` | Chosen provider SDK adapter; configure sandbox/live environments explicitly. |
| `backend/src/infrastructure/storage/storage.client.ts` | Object storage adapter and short-lived signed URLs. |
| `backend/src/jobs/cleanup-sessions.job.ts` | Session lifecycle maintenance; expiry must be checked on reads even with TTL indexes. |
| `backend/src/jobs/expire-reservations.job.ts` | Release expired stock reservations through inventory services. |
| `backend/src/jobs/outbox-dispatch.job.ts` | Claim durable outbox events and deliver with at-least-once semantics; handlers must deduplicate. |
| `backend/src/jobs/reconcile-payments.job.ts` | Reconcile stalled payment attempts against provider truth. |
| `backend/src/middleware/authenticate.middleware.ts` | Resolve and verify opaque session cookies and attach a minimal authenticated principal. |
| `backend/src/middleware/authorize.middleware.ts` | Require explicit permissions; resource ownership remains checked in the service. |
| `backend/src/middleware/cors.middleware.ts` | Apply the validated CORS allowlist. |
| `backend/src/middleware/csrf.middleware.ts` | Validate anti-CSRF token and Origin for unsafe cookie-authenticated requests. |
| `backend/src/middleware/error.middleware.ts` | Final error mapping, safe response envelope, and internal structured logging. |
| `backend/src/middleware/idempotency.middleware.ts` | Parse and validate idempotency keys; delegate atomic persistence/replay to checkout/payment services. |
| `backend/src/middleware/not-found.middleware.ts` | Convert unknown API paths into a consistent not-found error. |
| `backend/src/middleware/rate-limit.middleware.ts` | Rate limits by route/account/IP with a shared production store; never process-local limits across replicas. |
| `backend/src/middleware/request-context.middleware.ts` | Attach or generate a validated request identifier and per-request context. |
| `backend/src/middleware/request-logger.middleware.ts` | Structured completion logs with timings, request IDs, and sensitive-field redaction. |
| `backend/src/middleware/security.middleware.ts` | Security headers, body size limits, content type restrictions, and safe proxy configuration. |
| `backend/src/middleware/validate.middleware.ts` | Validate params, query, and body; strip or reject unrecognized fields. |
| `backend/src/modules/audit/README.md` | Append-only records for privileged account, inventory, order, and refund changes. |
| `backend/src/modules/audit/audit.controller.ts` | audit: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/audit/audit.model.ts` | audit: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/audit/audit.repository.ts` | audit: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/audit/audit.routes.ts` | audit: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/audit/audit.service.ts` | audit: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/audit/audit.types.ts` | audit: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/audit/audit.validation.ts` | audit: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/audit/index.ts` | audit public module facade. |
| `backend/src/modules/auth/README.md` | Registration, login/logout, email verification, password recovery, opaque sessions, and session revocation. |
| `backend/src/modules/auth/auth.controller.ts` | auth: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/auth/auth.repository.ts` | auth: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/auth/auth.routes.ts` | auth: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/auth/auth.service.ts` | auth: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/auth/auth.types.ts` | auth: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/auth/auth.validation.ts` | auth: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/auth/index.ts` | auth public module facade. |
| `backend/src/modules/auth/password.service.ts` | Password hashing/verification with calibrated memory-hard parameters; never log passwords. |
| `backend/src/modules/auth/permissions.ts` | Central permission definitions and explicit role-to-permission grants. |
| `backend/src/modules/auth/session.model.ts` | Persistent opaque sessions; store only a token hash, user reference, expiry, and revocation metadata. |
| `backend/src/modules/auth/session.repository.ts` | Atomic session lookup, rotation, and revocation operations. |
| `backend/src/modules/auth/verification-token.model.ts` | Hashed single-use verification/reset tokens with purpose, expiry, and consumption state. |
| `backend/src/modules/auth/verification-token.repository.ts` | Atomically consume valid one-time tokens and enforce expiry independently of TTL cleanup. |
| `backend/src/modules/carts/README.md` | Guest/customer carts, cart merging, line items, and server-computed cart quotes. |
| `backend/src/modules/carts/carts.controller.ts` | carts: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/carts/carts.model.ts` | carts: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/carts/carts.repository.ts` | carts: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/carts/carts.routes.ts` | carts: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/carts/carts.service.ts` | carts: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/carts/carts.types.ts` | carts: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/carts/carts.validation.ts` | carts: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/carts/index.ts` | carts public module facade. |
| `backend/src/modules/catalog/README.md` | Product descriptions, variants, SKU metadata, media references, and base pricing. |
| `backend/src/modules/catalog/catalog.controller.ts` | catalog: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/catalog/catalog.model.ts` | catalog: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/catalog/catalog.repository.ts` | catalog: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/catalog/catalog.routes.ts` | catalog: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/catalog/catalog.service.ts` | catalog: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/catalog/catalog.types.ts` | catalog: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/catalog/catalog.validation.ts` | catalog: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/catalog/index.ts` | catalog public module facade. |
| `backend/src/modules/categories/README.md` | Product taxonomy, hierarchy, and navigation metadata. |
| `backend/src/modules/categories/categories.controller.ts` | categories: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/categories/categories.model.ts` | categories: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/categories/categories.repository.ts` | categories: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/categories/categories.routes.ts` | categories: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/categories/categories.service.ts` | categories: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/categories/categories.types.ts` | categories: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/categories/categories.validation.ts` | categories: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/categories/index.ts` | categories public module facade. |
| `backend/src/modules/checkout/README.md` | Idempotent checkout orchestration, price verification, stock reservation, and order/payment initiation. |
| `backend/src/modules/checkout/checkout.controller.ts` | checkout: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/checkout/checkout.repository.ts` | checkout: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/checkout/checkout.routes.ts` | checkout: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/checkout/checkout.service.ts` | checkout: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/checkout/checkout.types.ts` | checkout: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/checkout/checkout.validation.ts` | checkout: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/checkout/idempotency.model.ts` | Unique scoped idempotency key, request fingerprint, in-progress lease, and persisted replay result. |
| `backend/src/modules/checkout/index.ts` | checkout public module facade. |
| `backend/src/modules/inventory/README.md` | Available/reserved stock, atomic reservations, release, and auditable adjustments. |
| `backend/src/modules/inventory/index.ts` | inventory public module facade. |
| `backend/src/modules/inventory/inventory.controller.ts` | inventory: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/inventory/inventory.model.ts` | inventory: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/inventory/inventory.repository.ts` | inventory: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/inventory/inventory.routes.ts` | inventory: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/inventory/inventory.service.ts` | inventory: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/inventory/inventory.types.ts` | inventory: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/inventory/inventory.validation.ts` | inventory: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/inventory/reservation.model.ts` | Stock reservation lines, expiry, order association, and transition state. |
| `backend/src/modules/notifications/README.md` | Durable notification intent, delivery state, retry policy, and user preferences. |
| `backend/src/modules/notifications/index.ts` | notifications public module facade. |
| `backend/src/modules/notifications/notification.handler.ts` | Idempotent consumer of order/account events; invoke email adapter via the notification service. |
| `backend/src/modules/notifications/notifications.controller.ts` | notifications: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/notifications/notifications.model.ts` | notifications: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/notifications/notifications.repository.ts` | notifications: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/notifications/notifications.routes.ts` | notifications: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/notifications/notifications.service.ts` | notifications: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/notifications/notifications.types.ts` | notifications: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/notifications/notifications.validation.ts` | notifications: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/orders/README.md` | Immutable purchased-item/address/price snapshots, order transitions, cancellation, and fulfillment. |
| `backend/src/modules/orders/index.ts` | orders public module facade. |
| `backend/src/modules/orders/order-state.ts` | Explicit allowed order state transitions and preconditions. |
| `backend/src/modules/orders/orders.controller.ts` | orders: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/orders/orders.model.ts` | orders: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/orders/orders.repository.ts` | orders: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/orders/orders.routes.ts` | orders: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/orders/orders.service.ts` | orders: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/orders/orders.types.ts` | orders: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/orders/orders.validation.ts` | orders: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/payments/README.md` | Payment attempts, signed webhook ingestion, deduplication, reconciliation, and refund state. |
| `backend/src/modules/payments/index.ts` | payments public module facade. |
| `backend/src/modules/payments/payment-state.ts` | Explicit payment and refund transitions; tolerate duplicate/out-of-order provider events. |
| `backend/src/modules/payments/payment-webhook.controller.ts` | Verify provider signatures over the original raw request body before dispatching verified events. |
| `backend/src/modules/payments/payment-webhook.routes.ts` | Dedicated webhook routing mounted with raw body handling before ordinary JSON parsing. |
| `backend/src/modules/payments/payments.controller.ts` | payments: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/payments/payments.model.ts` | payments: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/payments/payments.repository.ts` | payments: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/payments/payments.routes.ts` | payments: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/payments/payments.service.ts` | payments: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/payments/payments.types.ts` | payments: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/payments/payments.validation.ts` | payments: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/payments/refund.model.ts` | Refund attempts, provider IDs, idempotency keys, amounts, and final outcomes. |
| `backend/src/modules/payments/webhook-event.model.ts` | Unique provider/event ID records and processing state for retry-safe webhook ingestion. |
| `backend/src/modules/promotions/README.md` | Discount eligibility, validity windows, usage limits, and atomic redemption accounting. |
| `backend/src/modules/promotions/index.ts` | promotions public module facade. |
| `backend/src/modules/promotions/promotions.controller.ts` | promotions: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/promotions/promotions.model.ts` | promotions: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/promotions/promotions.repository.ts` | promotions: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/promotions/promotions.routes.ts` | promotions: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/promotions/promotions.service.ts` | promotions: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/promotions/promotions.types.ts` | promotions: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/promotions/promotions.validation.ts` | promotions: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/reviews/README.md` | Verified-purchase review eligibility, ratings, and moderation. |
| `backend/src/modules/reviews/index.ts` | reviews public module facade. |
| `backend/src/modules/reviews/reviews.controller.ts` | reviews: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/reviews/reviews.model.ts` | reviews: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/reviews/reviews.repository.ts` | reviews: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/reviews/reviews.routes.ts` | reviews: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/reviews/reviews.service.ts` | reviews: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/reviews/reviews.types.ts` | reviews: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/reviews/reviews.validation.ts` | reviews: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/shipping/README.md` | Shipping quotes, supported destinations, shipment creation, and tracking status. |
| `backend/src/modules/shipping/index.ts` | shipping public module facade. |
| `backend/src/modules/shipping/shipping.controller.ts` | shipping: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/shipping/shipping.model.ts` | shipping: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/shipping/shipping.repository.ts` | shipping: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/shipping/shipping.routes.ts` | shipping: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/shipping/shipping.service.ts` | shipping: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/shipping/shipping.types.ts` | shipping: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/shipping/shipping.validation.ts` | shipping: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/storefront/storefront.controller.ts` | Public homepage content storefront.controller.ts boundary; see docs/homepage.md. |
| `backend/src/modules/storefront/storefront.model.ts` | Public homepage content storefront.model.ts boundary; see docs/homepage.md. |
| `backend/src/modules/storefront/storefront.repository.ts` | Public homepage content storefront.repository.ts boundary; see docs/homepage.md. |
| `backend/src/modules/storefront/storefront.routes.ts` | Public homepage content storefront.routes.ts boundary; see docs/homepage.md. |
| `backend/src/modules/storefront/storefront.service.ts` | Public homepage content storefront.service.ts boundary; see docs/homepage.md. |
| `backend/src/modules/storefront/storefront.types.ts` | Public homepage content storefront.types.ts boundary; see docs/homepage.md. |
| `backend/src/modules/storefront/storefront.validation.ts` | Public homepage content storefront.validation.ts boundary; see docs/homepage.md. |
| `backend/src/modules/uploads/README.md` | Upload authorization, file metadata, type/size restrictions, and storage lifecycle. |
| `backend/src/modules/uploads/index.ts` | uploads public module facade. |
| `backend/src/modules/uploads/uploads.controller.ts` | uploads: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/uploads/uploads.model.ts` | uploads: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/uploads/uploads.repository.ts` | uploads: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/uploads/uploads.routes.ts` | uploads: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/uploads/uploads.service.ts` | uploads: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/uploads/uploads.types.ts` | uploads: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/uploads/uploads.validation.ts` | uploads: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/users/README.md` | User identity, password hashes, profile, saved addresses, account status, and role assignments. |
| `backend/src/modules/users/index.ts` | users public module facade. |
| `backend/src/modules/users/users.controller.ts` | users: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/users/users.model.ts` | users: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/users/users.repository.ts` | users: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/users/users.routes.ts` | users: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/users/users.service.ts` | users: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/users/users.types.ts` | users: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/users/users.validation.ts` | users: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/modules/wishlists/README.md` | Customer-owned saved product collections. |
| `backend/src/modules/wishlists/index.ts` | wishlists public module facade. |
| `backend/src/modules/wishlists/wishlists.controller.ts` | wishlists: Translate validated HTTP input and service results; no business rules or direct database access. |
| `backend/src/modules/wishlists/wishlists.model.ts` | wishlists: MongoDB schema, indexes, and persistence constraints; no HTTP or external provider calls. |
| `backend/src/modules/wishlists/wishlists.repository.ts` | wishlists: Persistence queries and atomic updates, scoped to this module's data; accept transaction sessions. |
| `backend/src/modules/wishlists/wishlists.routes.ts` | wishlists: HTTP route declarations and middleware order; delegate handlers to the controller. |
| `backend/src/modules/wishlists/wishlists.service.ts` | wishlists: Business use cases, authorization/ownership invariants, and transaction orchestration. |
| `backend/src/modules/wishlists/wishlists.types.ts` | wishlists: Module domain types, input DTOs, result DTOs, and internal contracts. |
| `backend/src/modules/wishlists/wishlists.validation.ts` | wishlists: Server-side schemas for request params, queries, and body; reject unsafe/unrecognized operators. |
| `backend/src/routes/index.ts` | Mount versioned /api/v1 feature routers and operational endpoints. |
| `backend/src/server.ts` | Process entry point: load validated configuration, connect dependencies, listen, and handle graceful shutdown. |
| `backend/src/shared/errors/app-error.ts` | Typed operational error with stable code, safe message, HTTP status, and optional field details. |
| `backend/src/shared/errors/error-codes.ts` | Stable public API error codes; no internal stack traces. |
| `backend/src/shared/http/api-response.ts` | Success/error response envelope and requestId metadata helpers. |
| `backend/src/shared/http/pagination.ts` | Bounded pagination parsing and stable page/cursor metadata. |
| `backend/src/shared/types/auth.ts` | Authenticated principal and permission types; excludes session secrets. |
| `backend/src/shared/types/express.d.ts` | Express request context and authenticated-principal declaration merging. |
| `backend/src/shared/utils/crypto.ts` | Cryptographically secure opaque tokens and one-way token hashing. |
| `backend/src/shared/utils/date.ts` | UTC timestamps and time calculations. |
| `backend/src/shared/utils/money.ts` | Integer minor-unit money handling, currency validation, and defined rounding policy. |
| `backend/src/shared/utils/redact.ts` | Redact passwords, cookies, tokens, payment secrets, and personal data before logging. |
| `backend/src/worker.ts` | Separate worker process entry point for durable outbox delivery and scheduled maintenance. |
| `backend/tests/contract/README.md` | Validate implemented endpoints and response DTOs against docs/api/openapi.yaml once the API contract is authored. |
| `backend/tests/e2e/README.md` | Cross-module API journeys with fake provider adapters: account creation through paid order, fulfillment, cancellation, refund, and rejected unauthorized actions. |
| `backend/tests/fixtures/products.ts` | Synthetic products, variants, prices, and stock. |
| `backend/tests/fixtures/users.ts` | Synthetic users with explicit roles and ownership relationships. |
| `backend/tests/helpers/test-app.ts` | Construct app with test dependencies without binding a public listener. |
| `backend/tests/helpers/test-database.ts` | Disposable replica-set database setup, isolation, and teardown with a production-target guard. |
| `backend/tests/integration/README.md` | API plus MongoDB replica-set tests: session/CSRF, RBAC, ownership, unique constraints, concurrent stock reservations, checkout idempotency, webhook raw-body verification/deduplication, refunds, outbox retries, and error envelopes. |
| `backend/tests/integration/homepage.test.ts` | Real MongoDB/API integration tests with isolated process-scoped database cleanup. |
| `backend/tests/unit/README.md` | Business invariants: money rounding, state transitions, ownership, promotion eligibility, and stock math. Prefer observable behavior over implementation mirrors. |
| `backend/tsconfig.json` | Backend ESM compilation boundary; tests get runner-specific configuration later. |
| `docs/api-conventions.md` | API versioning, DTOs, success/error envelopes, status codes, pagination, and idempotency. |
| `docs/api/openapi.yaml` | OpenAPI contract for the implemented public homepage endpoint. |
| `docs/architecture.md` | System topology, layer responsibilities, dependency direction, and data ownership. |
| `docs/data-and-checkout.md` | Data ownership, indexes, transactions, idempotency, stock reservations, payments, and reliable jobs. |
| `docs/file-inventory.md` | Complete annotated inventory of every scaffold file. |
| `docs/folder-guide.md` | Explanation of each important folder, module file convention, and naming policy. |
| `docs/homepage.md` | Implemented homepage behavior, data flow, tests, and outstanding browser visual verification. |
| `docs/implementation-plan.md` | Implementation order, dependency-selection policy, feature expansion, and unresolved product/provider decisions. |
| `docs/project-tree.txt` | Complete generated folder and file tree. |
| `docs/security.md` | Authentication/session strategy, RBAC and ownership, CSRF, validation, secrets, and security requirements. |
| `frontend/.env.example` | Frontend environment template with a clear public/private boundary. |
| `frontend/AGENTS.md` | AGENTS.md configuration, component, or supporting source; see docs/homepage.md. |
| `frontend/eslint.config.mjs` | Frontend lint rules and import boundaries. |
| `frontend/next-env.d.ts` | Framework-generated Next.js type references. |
| `frontend/next.config.ts` | Same-origin Express proxy, isolated development build output, and image quality policy. |
| `frontend/package.json` | Next.js/React application dependencies and scripts. |
| `frontend/public/icons/README.md` | Public icon assets. Introduce an icon library or SVG policy during UI implementation. |
| `frontend/public/images/banner-below/Filament-pc.jpg` | Filament-pc.jpg configuration, component, or supporting source; see docs/homepage.md. |
| `frontend/public/images/banner-below/MS-PC.jpg` | MS-PC.jpg configuration, component, or supporting source; see docs/homepage.md. |
| `frontend/public/images/banner-below/MW_PC-EN-139c8d33e2ed.jpg` | MW_PC-EN-139c8d33e2ed.jpg configuration, component, or supporting source; see docs/homepage.md. |
| `frontend/public/images/banner-below/quick-link-1920-en_u34dio4f2z.jpg` | quick-link-1920-en_u34dio4f2z.jpg configuration, component, or supporting source; see docs/homepage.md. |
| `frontend/public/images/banner-image/R1-mo.jpg` | User-supplied original hero image; reused without modification. |
| `frontend/public/images/banner-image/a1mini-mo.jpeg` | User-supplied original hero image; reused without modification. |
| `frontend/public/images/banner-image/home-banner-mo-en_vzcivrqf37.jpg` | User-supplied original hero image; reused without modification. |
| `frontend/public/images/banner-image/home-banner-mo-en_yhy2ljgwc3.jpg` | User-supplied original hero image; reused without modification. |
| `frontend/public/images/wcwd/wcwd1.jpg` | wcwd1.jpg configuration, component, or supporting source; see docs/homepage.md. |
| `frontend/public/images/wcwd/wcwd2.jpg` | wcwd2.jpg configuration, component, or supporting source; see docs/homepage.md. |
| `frontend/public/images/wcwd/wcwd3.jpg` | wcwd3.jpg configuration, component, or supporting source; see docs/homepage.md. |
| `frontend/public/images/wcwd/wcwd5.jpg` | wcwd5.jpg configuration, component, or supporting source; see docs/homepage.md. |
| `frontend/src/app/(account)/account/addresses/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(account)/account/layout.tsx` | Authenticated customer layout with server-side session lookup. |
| `frontend/src/app/(account)/account/orders/[orderId]/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(account)/account/orders/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(account)/account/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(account)/account/profile/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(account)/account/wishlist/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(admin)/admin/categories/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(admin)/admin/customers/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(admin)/admin/inventory/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(admin)/admin/layout.tsx` | Admin layout; session/permission checks improve UX, while the API enforces access. |
| `frontend/src/app/(admin)/admin/orders/[orderId]/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(admin)/admin/orders/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(admin)/admin/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(admin)/admin/products/[productId]/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(admin)/admin/products/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(admin)/admin/promotions/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(auth)/forgot-password/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(auth)/layout.tsx` | Authentication page layout. |
| `frontend/src/app/(auth)/login/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(auth)/register/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(auth)/reset-password/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(auth)/verify-email/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(storefront)/cart/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(storefront)/categories/[slug]/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(storefront)/checkout/layout.tsx` | Focused checkout layout. |
| `frontend/src/app/(storefront)/checkout/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(storefront)/checkout/return/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(storefront)/layout.tsx` | Live navigation and help composition around storefront routes. |
| `frontend/src/app/(storefront)/page.tsx` | Server-rendered homepage consuming live homepage content. |
| `frontend/src/app/(storefront)/products/[slug]/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(storefront)/products/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/(storefront)/search/page.tsx` | Reserved future feature route; returns a real 404 until implemented. |
| `frontend/src/app/error.tsx` | Client error boundary with safe retry UX. |
| `frontend/src/app/global-error.tsx` | Last-resort root-layout error boundary. |
| `frontend/src/app/layout.tsx` | Root document, global CSS, metadata defaults, and application providers. |
| `frontend/src/app/loading.tsx` | Root streaming loading UI. |
| `frontend/src/app/not-found.tsx` | Unknown resource/page UI. |
| `frontend/src/app/robots.ts` | Robots metadata; decide crawling rules during implementation. |
| `frontend/src/app/sitemap.ts` | Public product/category sitemap metadata. |
| `frontend/src/components/feedback/empty-state.tsx` | Reusable empty state. |
| `frontend/src/components/feedback/error-state.tsx` | Reusable recoverable error state. |
| `frontend/src/components/feedback/unavailable-page.tsx` | unavailable-page.tsx configuration, component, or supporting source; see docs/homepage.md. |
| `frontend/src/components/forms/form-error.tsx` | Consistent form error display. |
| `frontend/src/components/forms/form-field.tsx` | Accessible label, control, hint, and error composition. |
| `frontend/src/components/layout/admin-sidebar.tsx` | Administration navigation. |
| `frontend/src/components/layout/brand-logo.tsx` | brand-logo.tsx configuration, component, or supporting source; see docs/homepage.md. |
| `frontend/src/components/layout/site-footer.tsx` | Storefront footer. |
| `frontend/src/components/layout/site-header.tsx` | Interactive desktop/mobile navigation and keyboard/focus behavior. |
| `frontend/src/components/ui/button.tsx` | Accessible shared button primitive. |
| `frontend/src/components/ui/dialog.tsx` | Accessible dialog primitive. |
| `frontend/src/components/ui/icon.tsx` | icon.tsx configuration, component, or supporting source; see docs/homepage.md. |
| `frontend/src/components/ui/input.tsx` | Accessible form input primitive. |
| `frontend/src/components/ui/pagination.tsx` | Reusable pagination control. |
| `frontend/src/components/ui/skeleton.tsx` | Reusable loading skeleton. |
| `frontend/src/config/navigation.ts` | Storefront, account, and admin navigation definitions. |
| `frontend/src/config/site.ts` | Public site metadata and navigation defaults. |
| `frontend/src/contexts/session-context.tsx` | Minimal client session view for display; never stores credentials or authorizes actions. |
| `frontend/src/features/account/components/account-view.tsx` | Profile preferences and saved address forms. |
| `frontend/src/features/account/hooks/use-account.ts` | account client interactions and remote-state hooks. |
| `frontend/src/features/account/index.ts` | account public frontend exports. |
| `frontend/src/features/account/schemas/account.schema.ts` | account form/input schemas for user feedback. |
| `frontend/src/features/account/services/account.api.ts` | account API endpoint functions. |
| `frontend/src/features/account/services/account.server.ts` | account server-side data loaders. |
| `frontend/src/features/account/types/account.types.ts` | account view models and transport DTOs. |
| `frontend/src/features/admin/components/admin-view.tsx` | Admin navigation, dashboard, and feature composition. |
| `frontend/src/features/admin/hooks/use-admin.ts` | admin client interactions and remote-state hooks. |
| `frontend/src/features/admin/index.ts` | admin public frontend exports. |
| `frontend/src/features/admin/schemas/admin.schema.ts` | admin form/input schemas for user feedback. |
| `frontend/src/features/admin/services/admin.api.ts` | admin API endpoint functions. |
| `frontend/src/features/admin/services/admin.server.ts` | admin server-side data loaders. |
| `frontend/src/features/admin/types/admin.types.ts` | admin view models and transport DTOs. |
| `frontend/src/features/auth/components/auth-view.tsx` | Authentication forms, session actions, verification, and password recovery. |
| `frontend/src/features/auth/hooks/use-auth.ts` | auth client interactions and remote-state hooks. |
| `frontend/src/features/auth/index.ts` | auth public frontend exports. |
| `frontend/src/features/auth/schemas/auth.schema.ts` | auth form/input schemas for user feedback. |
| `frontend/src/features/auth/services/auth.api.ts` | auth API endpoint functions. |
| `frontend/src/features/auth/services/auth.server.ts` | auth server-side data loaders. |
| `frontend/src/features/auth/types/auth.types.ts` | auth view models and transport DTOs. |
| `frontend/src/features/cart/components/cart-view.tsx` | Cart lines, quantity updates, guest cart handling, and totals display. |
| `frontend/src/features/cart/hooks/use-cart.ts` | cart client interactions and remote-state hooks. |
| `frontend/src/features/cart/index.ts` | cart public frontend exports. |
| `frontend/src/features/cart/schemas/cart.schema.ts` | cart form/input schemas for user feedback. |
| `frontend/src/features/cart/services/cart.api.ts` | cart API endpoint functions. |
| `frontend/src/features/cart/services/cart.server.ts` | cart server-side data loaders. |
| `frontend/src/features/cart/types/cart.types.ts` | cart view models and transport DTOs. |
| `frontend/src/features/catalog/components/catalog-view.tsx` | Product/category browsing, filtering, search, and product details. |
| `frontend/src/features/catalog/hooks/use-catalog.ts` | catalog client interactions and remote-state hooks. |
| `frontend/src/features/catalog/index.ts` | catalog public frontend exports. |
| `frontend/src/features/catalog/schemas/catalog.schema.ts` | catalog form/input schemas for user feedback. |
| `frontend/src/features/catalog/services/catalog.api.ts` | catalog API endpoint functions. |
| `frontend/src/features/catalog/services/catalog.server.ts` | catalog server-side data loaders. |
| `frontend/src/features/catalog/types/catalog.types.ts` | catalog view models and transport DTOs. |
| `frontend/src/features/checkout/components/checkout-view.tsx` | Checkout orchestration UI, address selection, shipping selection, and submission. |
| `frontend/src/features/checkout/hooks/use-checkout.ts` | checkout client interactions and remote-state hooks. |
| `frontend/src/features/checkout/index.ts` | checkout public frontend exports. |
| `frontend/src/features/checkout/schemas/checkout.schema.ts` | checkout form/input schemas for user feedback. |
| `frontend/src/features/checkout/services/checkout.api.ts` | checkout API endpoint functions. |
| `frontend/src/features/checkout/services/checkout.server.ts` | checkout server-side data loaders. |
| `frontend/src/features/checkout/types/checkout.types.ts` | checkout view models and transport DTOs. |
| `frontend/src/features/homepage/components/hero-slider.tsx` | Homepage feature hero-slider.tsx boundary; see docs/homepage.md. |
| `frontend/src/features/homepage/components/support-widget.tsx` | Homepage feature support-widget.tsx boundary; see docs/homepage.md. |
| `frontend/src/features/homepage/hooks/use-hero-slider.ts` | Homepage feature use-hero-slider.ts boundary; see docs/homepage.md. |
| `frontend/src/features/homepage/services/homepage.server.ts` | Homepage feature homepage.server.ts boundary; see docs/homepage.md. |
| `frontend/src/features/homepage/types/homepage.types.ts` | Homepage feature homepage.types.ts boundary; see docs/homepage.md. |
| `frontend/src/features/inventory/components/inventory-view.tsx` | Admin stock tables and adjustment forms. |
| `frontend/src/features/inventory/hooks/use-inventory.ts` | inventory client interactions and remote-state hooks. |
| `frontend/src/features/inventory/index.ts` | inventory public frontend exports. |
| `frontend/src/features/inventory/schemas/inventory.schema.ts` | inventory form/input schemas for user feedback. |
| `frontend/src/features/inventory/services/inventory.api.ts` | inventory API endpoint functions. |
| `frontend/src/features/inventory/services/inventory.server.ts` | inventory server-side data loaders. |
| `frontend/src/features/inventory/types/inventory.types.ts` | inventory view models and transport DTOs. |
| `frontend/src/features/orders/components/orders-view.tsx` | Order history, detail, status, and cancellation UI. |
| `frontend/src/features/orders/hooks/use-orders.ts` | orders client interactions and remote-state hooks. |
| `frontend/src/features/orders/index.ts` | orders public frontend exports. |
| `frontend/src/features/orders/schemas/orders.schema.ts` | orders form/input schemas for user feedback. |
| `frontend/src/features/orders/services/orders.api.ts` | orders API endpoint functions. |
| `frontend/src/features/orders/services/orders.server.ts` | orders server-side data loaders. |
| `frontend/src/features/orders/types/orders.types.ts` | orders view models and transport DTOs. |
| `frontend/src/features/payments/components/payments-view.tsx` | Provider UI integration and payment status display; no secret keys. |
| `frontend/src/features/payments/hooks/use-payments.ts` | payments client interactions and remote-state hooks. |
| `frontend/src/features/payments/index.ts` | payments public frontend exports. |
| `frontend/src/features/payments/schemas/payments.schema.ts` | payments form/input schemas for user feedback. |
| `frontend/src/features/payments/services/payments.api.ts` | payments API endpoint functions. |
| `frontend/src/features/payments/services/payments.server.ts` | payments server-side data loaders. |
| `frontend/src/features/payments/types/payments.types.ts` | payments view models and transport DTOs. |
| `frontend/src/features/promotions/components/promotions-view.tsx` | Promotion entry and discount display. |
| `frontend/src/features/promotions/hooks/use-promotions.ts` | promotions client interactions and remote-state hooks. |
| `frontend/src/features/promotions/index.ts` | promotions public frontend exports. |
| `frontend/src/features/promotions/schemas/promotions.schema.ts` | promotions form/input schemas for user feedback. |
| `frontend/src/features/promotions/services/promotions.api.ts` | promotions API endpoint functions. |
| `frontend/src/features/promotions/services/promotions.server.ts` | promotions server-side data loaders. |
| `frontend/src/features/promotions/types/promotions.types.ts` | promotions view models and transport DTOs. |
| `frontend/src/features/reviews/components/reviews-view.tsx` | Product rating and moderation-aware review UI. |
| `frontend/src/features/reviews/hooks/use-reviews.ts` | reviews client interactions and remote-state hooks. |
| `frontend/src/features/reviews/index.ts` | reviews public frontend exports. |
| `frontend/src/features/reviews/schemas/reviews.schema.ts` | reviews form/input schemas for user feedback. |
| `frontend/src/features/reviews/services/reviews.api.ts` | reviews API endpoint functions. |
| `frontend/src/features/reviews/services/reviews.server.ts` | reviews server-side data loaders. |
| `frontend/src/features/reviews/types/reviews.types.ts` | reviews view models and transport DTOs. |
| `frontend/src/features/shipping/components/shipping-view.tsx` | Shipping method and tracking presentation. |
| `frontend/src/features/shipping/hooks/use-shipping.ts` | shipping client interactions and remote-state hooks. |
| `frontend/src/features/shipping/index.ts` | shipping public frontend exports. |
| `frontend/src/features/shipping/schemas/shipping.schema.ts` | shipping form/input schemas for user feedback. |
| `frontend/src/features/shipping/services/shipping.api.ts` | shipping API endpoint functions. |
| `frontend/src/features/shipping/services/shipping.server.ts` | shipping server-side data loaders. |
| `frontend/src/features/shipping/types/shipping.types.ts` | shipping view models and transport DTOs. |
| `frontend/src/features/wishlist/components/wishlist-view.tsx` | Saved product actions and lists. |
| `frontend/src/features/wishlist/hooks/use-wishlist.ts` | wishlist client interactions and remote-state hooks. |
| `frontend/src/features/wishlist/index.ts` | wishlist public frontend exports. |
| `frontend/src/features/wishlist/schemas/wishlist.schema.ts` | wishlist form/input schemas for user feedback. |
| `frontend/src/features/wishlist/services/wishlist.api.ts` | wishlist API endpoint functions. |
| `frontend/src/features/wishlist/services/wishlist.server.ts` | wishlist server-side data loaders. |
| `frontend/src/features/wishlist/types/wishlist.types.ts` | wishlist view models and transport DTOs. |
| `frontend/src/hooks/use-debounce.ts` | Reusable browser debounce hook. |
| `frontend/src/hooks/use-media-query.ts` | Reusable responsive browser hook. |
| `frontend/src/lib/api/client.ts` | Browser transport using relative /api/v1, credentials, CSRF, and normalized errors. |
| `frontend/src/lib/api/endpoints.ts` | Central API version prefix and endpoint builders. |
| `frontend/src/lib/api/errors.ts` | Map API error codes and field errors into typed frontend errors. |
| `frontend/src/lib/api/server.ts` | Server-only API transport with explicit session forwarding and no shared authenticated cache. |
| `frontend/src/lib/auth/permissions.ts` | UI permission helpers for hiding unavailable actions. |
| `frontend/src/lib/auth/session.server.ts` | Server-only session lookup and safe redirects; Express remains the authority. |
| `frontend/src/lib/env/client.ts` | Allowlisted public frontend environment values. |
| `frontend/src/lib/env/server.ts` | Server-only environment validation; guard with the server-only package when implemented. |
| `frontend/src/lib/utils/cn.ts` | CSS class composition utility. |
| `frontend/src/lib/utils/currency.ts` | Currency formatting only; totals are computed on the backend. |
| `frontend/src/lib/utils/date.ts` | Locale-aware date formatting. |
| `frontend/src/providers/app-providers.tsx` | Client provider composition; keep the client boundary as small as possible. |
| `frontend/src/providers/query-provider.tsx` | Remote-state cache provider, if selected; scope SSR caches per request. |
| `frontend/src/styles/globals.css` | Reference-led layout, responsive navigation, hero crop/controls, and motion/accessibility styles. |
| `frontend/src/styles/tokens.css` | Shared design tokens. |
| `frontend/src/types/api.ts` | Frontend response envelope, pagination, and API error DTOs. |
| `frontend/src/types/common.ts` | Small, framework-independent shared UI types. |
| `frontend/tests/components/README.md` | Accessible component behavior and interaction tests. |
| `frontend/tests/components/homepage.test.tsx` | Navbar, slider, help, motion, swipe, keyboard, and focus behavior tests. |
| `frontend/tests/e2e/README.md` | Browser journeys: registration/login, cart, checkout, order ownership, and admin denial. Use a disposable API/database and payment sandbox. |
| `frontend/tests/fixtures/README.md` | Synthetic frontend test fixtures. Do not copy production customer data. |
| `frontend/tests/setup.ts` | Virtual-DOM matchMedia support, DOM cleanup, and test assertions. |
| `frontend/tests/unit/README.md` | Unit tests for pure formatting, mapping, and other meaningful UI logic. |
| `frontend/tsconfig.json` | TypeScript settings for Next.js and the frontend-only @ alias. |
| `infrastructure/README.md` | Deployment topology, shared state, secrets, observability, backup, and operational readiness. |
| `package-lock.json` | Reproducible dependency lockfile for both npm workspaces. |
| `package.json` | Workspace metadata, pinned tooling, and development/build/test commands. |
| `prettier.config.mjs` | Shared formatting policy; install the formatter during implementation. |
| `scripts/start-local-mongo.mjs` | Workspace-local MongoDB launch helper bound to loopback port 27018. |
| `tsconfig.base.json` | Shared strict TypeScript defaults. |
| `vitest.config.mts` | Virtual-DOM component test configuration and frontend import alias. |
