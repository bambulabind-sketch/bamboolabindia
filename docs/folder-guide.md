# Folder and file guide

Read architecture.md for dependency rules and file-inventory.md for every created file.

| Path | Purpose |
| --- | --- |
| frontend/src/app | Next.js App Router route entries, layouts, loading/error boundaries, and metadata. |
| frontend/src/app/(storefront) | Public shopping pages; route groups do not add URL segments. |
| frontend/src/app/(auth) | Login, registration, password recovery, and email verification. |
| frontend/src/app/(account)/account | Customer account URLs with authenticated layout. |
| frontend/src/app/(admin)/admin | Admin URLs and permission-aware layout. |
| frontend/src/features | Domain UI, hooks, API functions, server loaders, form schemas, and DTOs grouped by feature. |
| frontend/src/components | Shared accessible primitives, forms, layouts, and feedback components. |
| frontend/src/hooks | Domain-independent reusable client hooks. |
| frontend/src/contexts | Cross-tree UI context; minimal session display state. |
| frontend/src/providers | Root client provider composition and remote-state provider boundary. |
| frontend/src/lib/api | Browser/server transport split, endpoint builders, and error normalization. |
| frontend/src/lib/auth | Server session lookup and UI permission helpers. |
| frontend/src/lib/env | Explicit server-only and public environment boundaries. |
| frontend/src/lib/utils | Pure cross-feature formatting and class-name helpers. |
| frontend/src/config | Public metadata and navigation definitions. |
| frontend/src/styles | Global styles and design tokens. |
| frontend/src/types | Shared transport and UI types; no database types. |
| frontend/public | Public static images and icons only. |
| frontend/tests | Unit, component, and browser journey test locations. |
| backend/src/modules | Feature modules, each with an explicit public facade. |
| backend/src/config | Validated database, auth, CORS, logging, storage, and environment policy. |
| backend/src/database | Connection lifecycle, transaction helper, migrations, seed, and index policy. |
| backend/src/middleware | Request context, authentication, authorization, CSRF, validation, limits, and errors. |
| backend/src/shared | Small domain-neutral errors, HTTP envelopes, types, and utilities. |
| backend/src/infrastructure | Replaceable logging, email, payment, storage, and durable-job adapters. |
| backend/src/events | Persisted outbox, event contracts, and dispatch. |
| backend/src/jobs | Retryable outbox dispatch, session cleanup, stock expiry, and payment reconciliation. |
| backend/src/health | Liveness/readiness routing and handlers. |
| backend/src/routes/index.ts | Central versioned router composition. |
| backend/src/app.ts | Express application factory/composition without a listening socket. |
| backend/src/server.ts | API process startup and graceful shutdown. |
| backend/src/worker.ts | Independent worker startup and graceful shutdown. |
| backend/tests | Unit, integration, contract, and cross-module journey tests. |
| backend/scripts | Explicit migration, seed, and maintenance entry points to add later. |
| docs | Architecture, security, API contract, data design, and implementation guidance. |
| infrastructure | Deployment topology and operational requirements. |

## Standard backend module files

| File | Responsibility |
| --- | --- |
| index.ts | Approved module public surface; no raw database exports. |
| name.routes.ts | URL, HTTP method, validation, authentication, and permission composition. |
| name.controller.ts | HTTP adaptation and response handling. |
| name.service.ts | Use cases, permissions/ownership, transactions, and business invariants. |
| name.repository.ts | Module-owned MongoDB queries and atomic persistence. |
| name.model.ts | Schema, persistence constraints, and index declarations. |
| name.validation.ts | Boundary request schemas and field allowlists. |
| name.types.ts | Framework-independent domain and use-case contracts. |
| README.md | Domain scope and ownership. |

Specialized model files cover sessions, tokens, reservations, idempotency, webhooks, refunds, and the outbox. Remove an unused generic model file during implementation instead of inventing a collection just to fill a template.

## Naming and ownership

Use kebab-case file names, PascalCase React component/type names, camelCase functions/variables, and UPPER_SNAKE_CASE immutable environment/constants. Next.js reserved filenames retain framework conventions. Backend role suffixes communicate the layer, for example orders.service.ts.

Tests will use *.test.ts or *.test.tsx; browser journeys use *.spec.ts. Keep meaningful tests near their feature when useful; the top-level test folders own broader test scope. Backend NodeNext imports use explicit .js specifiers for emitted files.

Each workspace owns its dependencies and environment. The root owns formatting, strict TypeScript defaults, documentation, and the eventual single workspace lockfile. Do not add a dependency solely to fill a placeholder.
