# inventory

Available/reserved stock, atomic reservations, release, and auditable adjustments.

Public entry point: `index.ts`. Other modules call explicitly exported service contracts; never import this module's model or repository. Keep HTTP concerns in routes/controllers, business rules in services, and MongoDB operations in repositories.
