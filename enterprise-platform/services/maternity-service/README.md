# Maternity Service

Staff-only service for pregnancy/ANC records, schedule intents, labour observations, delivery outcomes, audit references, and versioned reporting events. It owns no patient master data and has no patient-plane routes.

## Local development

Requires Node.js 18+, PostgreSQL 16, and the workspace dependencies. Copy `.env.example` to `.env` and use a local database. Staff access tokens are validated against Identity Service's JWKS endpoint.

```sh
npm install
npm run migrate
npm test
npm run dev
```

The service listens on port `8008`. Liveness is `/health/live`; readiness is `/health/ready`. API documentation is available at `/docs` and `/docs/openapi.json` when enabled. The service must be routed only through the Staff API Gateway.

## Configuration

Set `DATABASE_URL` to the Maternity database connection string and configure `IDENTITY_JWKS_URL`, `IDENTITY_JWT_ISSUER`, and `STAFF_JWT_AUDIENCE` to validate Identity-issued staff tokens. Production requires `PATIENT_SERVICE_URL` and `EVENT_BUS_URL`. The database connection is pinned to the `maternity_db` schema.

Clinical fields and operational integrations are deliberately gated where their standards remain unresolved. Configure approved schedule protocols with `ANC_PROTOCOLS_JSON`; there is no built-in ANC schedule. Partograph and delivery writes default to disabled until approved configuration is supplied.

## Requirement traceability

Implementation files, tests, and OpenAPI operations reference `CMP-MAT-01..15` and the source `FR-ANC-*` / `FR-MAT-*` identifiers. The full decision register is in [OPEN_DECISIONS.md](./OPEN_DECISIONS.md). Do not use this service for automatic billing, patient demographic storage, offline capture, or patient-facing routes.
