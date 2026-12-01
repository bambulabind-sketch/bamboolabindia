# API conventions

Base path: /api/v1. Concrete endpoints are intentionally deferred; docs/api/openapi.yaml currently has no operations.

Success responses use { data, meta? }, with meta carrying requestId and pagination when applicable. Errors use { error: { code, message, details? }, meta: { requestId } }. Details are safe field-validation information, never database errors or stack traces. A 204 response has no body. Normalize unexpected errors to a safe INTERNAL_ERROR and log internal diagnostics with the same requestId.

Use meaningful HTTP status codes: 201 for creation, 400 for malformed input, 401 for no valid session, 403 for denied access, 404 for missing/owner-scoped resources, 409 for conflicts, 422 for semantic validation if adopted consistently, and 429 for limits. Choose whether to conceal sensitive resource existence and apply the policy consistently.

Use explicit request/response DTOs and server validation. Enforce bounded pagination, sort/filter allowlists, stable ordering, and currency/time conventions. Do not expose ODM documents directly.

Checkout/payment mutations accept a documented idempotency key, persist its request fingerprint and result, and define conflict/in-progress/expiry behavior. Retries must not duplicate stock reservations, orders, charges, or refunds. Provider webhook retries use unique provider/event IDs independently of browser keys.

Document cookie/session bootstrap, CSRF acquisition, role permissions, ownership, validation errors, pagination, idempotency, and webhook behavior in OpenAPI before endpoint implementation. The frontend may later generate transport DTOs from this contract.
