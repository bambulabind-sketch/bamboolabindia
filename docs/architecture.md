# Architecture and boundaries

Status: the homepage/navbar/slider and public MongoDB-backed storefront API are implemented. See homepage.md and the root README for active behavior and verification. Other modules remain intent-only placeholders; the sections below describe the broader target architecture.

## Deployment shape

Start with a modular monolith: one Next.js application, one Express API, one separately started worker, and MongoDB configured as a replica set. The API and worker share backend modules. This preserves transactions and simple deployment while making feature ownership clear. Do not split services until measured operational requirements justify the cost.

```text
Browser -> same public origin
           |-- pages/static assets -> Next.js frontend
           |-- /api/v1/* ----------> Express API
                                      |-- feature services -> repositories -> MongoDB
                                      |-- provider adapters -> payments/storage/email
                                      |-- transactionally persisted outbox
Worker -> leased outbox/jobs -> feature services / provider adapters
Next.js server components -> private Express origin, explicit session context
```

The deployment proxy must reserve /api/v1 for Express before routing page requests to Next.js. Development uses a Next.js rewrite configured during implementation. Browser services always use /api/v1; private network origins and secrets remain server-only.

## Frontend dependency flow

App Router routes/layouts -> feature public APIs -> feature components/hooks/services -> shared transport and UI. Features may use shared UI, utilities, and types. Shared code never imports features. Route files compose features and fetch server data; they do not own business rules.

Each feature has components, hooks, API functions, server loaders, schemas, and types. Do not add every layer to a tiny future feature if it has no corresponding responsibility. Browser services use lib/api/client.ts. Server loaders use lib/api/server.ts and a server-only guard. Client code must not import server loaders; index.ts should export only browser-safe symbols, with server loaders imported through their explicit server-only paths.

Server Components are the default. Add client boundaries only for interaction, hooks, and providers. Keep server credentials and database access out of the frontend. Use URL parameters for shareable filters and pagination, a remote-state cache for fetched client data if needed, and local state for temporary UI. Session context is display state, never an authorization authority.

Authenticated server data is per-request and uncached by default. Public catalog caching needs explicit revalidation/invalidation after admin mutations. Never share authenticated request caches between users.

## Backend dependency flow

Routes -> middleware/validation -> controllers -> services -> repositories -> models/MongoDB. Services invoke provider interfaces, other modules' public service contracts, and transaction/outbox helpers. Controllers map HTTP; repositories handle queries; models define persistence constraints. Shared utilities remain domain-neutral.

Modules do not import another module's models/repositories. Export deliberate use-case contracts through index.ts. The composition root wires dependencies and breaks cycles. Checkout is the cross-module coordinator; catalog, inventory, payments, and orders do not import checkout. Keep dependency direction explicit as modules evolve.

Services enforce ownership and permission checks even when invoked by workers or other modules. Keep route-level authorization as an early guard. No database document is returned directly as an API DTO.

## Data ownership

Users owns user records and addresses; auth owns sessions and verification/reset tokens. Catalog owns products/variants; categories owns taxonomy; inventory owns balances and reservations. Carts owns mutable cart state; checkout owns idempotency attempts. Orders owns purchase snapshots and transitions. Payments owns attempts, webhook receipts, and refunds. Other modules own their named collections.

Auth uses its specialized session and verification-token models plus the users module's public contracts. Checkout uses its idempotency model and other modules' public contracts. Neither coordinator needs an additional generic collection. Avoid duplicate collections or parallel sources of truth when implementing these placeholders.

MongoDB is the persistence technology; use Mongoose as the planned schema/ODM adapter, confined to models, repositories, connection, and transaction helpers. DTOs and business contracts must remain independent of ODM document types.

## Cross-cutting concerns

Configuration is loaded once and validated at startup. Request context precedes logging. Errors have stable public codes; logs carry request IDs and internal diagnostics. Logging adapters redact credentials, tokens, cookies, and sensitive personal/payment data. Use a durable job store/outbox for notifications and reconciliation; no promise of reliable delivery from an in-memory event bus.

No shared package is introduced initially. docs/api/openapi.yaml becomes the transport contract when endpoints are designed. Generate DTOs from the contract later if useful; never share Mongoose models with the browser.
