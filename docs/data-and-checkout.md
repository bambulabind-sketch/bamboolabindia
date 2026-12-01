# MongoDB and checkout consistency

## Persistence rules

Use schema validation and reviewed indexes in addition to request validation. Initial index candidates: normalized unique user email; unique product slug and SKU; unique category slug; unique inventory variant/location; session/token hash uniqueness plus expiry TTL; customer-owned cart lookup; unique scoped checkout idempotency key; unique provider event ID; unique provider payment/refund reference; and worker lease/next-attempt indexes.

Some indexes are partial or compound depending on lifecycle and tenancy choices; finalize them against real query patterns before implementation. Do not make optional provider IDs globally unique without a partial index. Cap page sizes, whitelist sort keys, use deterministic ordering, and avoid unbounded arrays/documents. Store unbounded order history, audit entries, sessions, and reviews in separate collections.

Money uses integer minor units with explicit currency and rounding rules. Orders preserve immutable line prices, discounts, taxes, shipping, product descriptors, addresses, and currency snapshots. Never reconstruct historical order totals from mutable catalog records. Define stock, promotion usage, and refund invariants before implementing schema methods.

Transactions require a MongoDB replica set, including development and integration testing. Keep transaction scopes short and pass the same database session to all participating repositories. Do not call external APIs inside a transaction. Handle retryable transaction errors without duplicating side effects.

## Checkout sequence to implement

1. Validate the authenticated or guest checkout context, cart lines, address, shipping, and an idempotency key. Bind the key to a stable actor scope and request fingerprint; reject reuse with different input.
2. Recompute prices/discounts/tax/shipping server-side. In a short transaction, atomically reserve sufficient stock and limited promotion usage, persist pending order snapshots, record the checkout attempt, and append required outbox events.
3. Create a provider payment attempt outside the transaction using a stable provider idempotency key linked to the persisted order. Persist the reference and expose only safe client data.
4. Handle failures after each step with explicit attempt states, safe retries, reservation expiry/compensation, and reconciliation. A lost response cannot create a second order/payment when retried.
5. Confirm payment through signature-verified, durably deduplicated provider events and/or reconciliation. Apply allowed payment/order transitions atomically. Handle duplicate and out-of-order events, late payment after reservation expiry, and provider success after a request timeout.
6. Queue confirmation/fulfillment through the transactionally persisted outbox. Delivery is at least once; notification and fulfillment consumers deduplicate.
7. Refunds and cancellations use explicit state transitions, provider idempotency, auditable permissions, and inventory/promotion compensation rules. Never infer a refund from a browser return page.

TTL deletion alone does not release reservations or execute business workflows. Expiry workers perform conditional, idempotent transitions and update stock. Read paths check expiry explicitly. Test concurrent buyers competing for the last item and worker crashes between provider success and local persistence.
