# catalog

Product descriptions, variants, SKU metadata, media references, and base pricing.

Public entry point: `index.ts`. Other modules call explicitly exported service contracts; never import this module's model or repository. Keep HTTP concerns in routes/controllers, business rules in services, and MongoDB operations in repositories.
