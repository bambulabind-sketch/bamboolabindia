# Implementation sequence

The initial scaffold has advanced to a running homepage. The navbar, hero slider, public Express/MongoDB content endpoint, runtime setup, and targeted component/API tests are implemented. See homepage.md for verified behavior and remaining visual checks. The broader commerce implementation sequence below remains a roadmap.

1. Select compatible, supported versions of Node.js, Next.js, React, Express, TypeScript, Mongoose, a validation library, a structured logger, security middleware, password hashing, and testing tools. Install workspace dependencies and commit a single root lockfile. Pin the package manager and exact runtime policy at that point. The >=22 engine is an initial lower bound, not a tested runtime matrix.
2. Implement env validation, MongoDB lifecycle/transactions, logger, error types/response envelopes, app/server composition, health endpoints, and graceful shutdown. Add migrations/index handling as an explicit deploy step.
3. Specify the initial API operations in OpenAPI. Implement users/auth, password hashing, persistent sessions, CSRF, permissions, ownership, and request validation. Verify cookie behavior through the real proxy topology.
4. Implement catalog/categories/inventory and a small accessible storefront. Add shared UI primitives only as their use cases appear.
5. Implement carts, pricing/promotion/shipping contracts, checkout idempotency, stock reservations, and pending orders.
6. Select payment/email/storage providers. Implement adapters, raw-body signed webhooks, deduplication, refunds, outbox delivery, reconciliation, and compensation paths. Keep test providers fake or sandboxed.
7. Implement account/admin workflows, uploads, reviews, notifications, and audit records. Add permission-aware UI while preserving API-side enforcement.
8. Add targeted unit, integration, contract, and browser tests. Include authorization failures, concurrent last-item checkout, stale/duplicate events, worker retries, and cross-user cache isolation.
9. Add lint/type/build/test scripts and CI only once they execute real checks. Configure the deployment proxy, secrets, database backups, monitoring, staged migrations, and rollback procedures. Exercise restore and deployment smoke checks before production.

## Adding a feature

State the feature's data ownership and public service contract first. Add a backend module following the existing layers, mount its versioned router, and document DTOs/permissions in OpenAPI. Add indexes through a reviewed migration. Add frontend feature components, transport functions, server loaders, schemas, and thin routes. Reuse shared primitives and avoid cross-module database imports. Add behavior tests proportional to its business/security risk.

## Scope decisions intentionally left open

Payment gateway, email/object storage vendors, tax jurisdiction/provider, search engine, shipping carriers, deployment platform, tenancy, and internationalization requirements have not been supplied. Keep these behind explicit contracts; do not treat a placeholder adapter as a selected or working integration. Redis or a dedicated queue may be introduced when measured rate-limit/queue throughput requires it; MongoDB is the initial durable session/job/outbox store.
