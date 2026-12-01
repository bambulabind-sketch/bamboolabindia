# Deployment and operations boundary

Provision separate deployable Next.js, Express API, and worker processes plus a MongoDB replica set and private object storage. Route public /api/v1 traffic to Express and page requests to Next.js under the same HTTPS origin. The private API origin must be reachable by the Next.js server.

Future deployment manifests must include least-privilege secrets, explicit proxy trust, readiness/liveness checks, resource limits, shutdown drain periods, and a controlled migration stage. Keep API and worker replicas stateless; use shared durable sessions, distributed rate limits, and leased jobs. Do not rely on local uploads or per-process caches for correctness.

Before production, define backup/restore and retention, alerts for payment reconciliation/outbox failures, request tracing, audit retention, rollback, and disaster recovery. Monitor latency/error rates, database pool/transaction failures, stock reservation expiry, webhook lag, payment mismatches, and job retries.

No Dockerfiles, cloud credentials, CI jobs, or deployment resources are provided yet: deployment packaging belongs after dependencies, commands, and health checks exist.
