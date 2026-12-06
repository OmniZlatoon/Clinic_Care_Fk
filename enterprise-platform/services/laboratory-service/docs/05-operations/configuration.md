# Laboratory Service configuration

The service reads the variables below at startup. Keep local credentials in the
git-ignored `services/laboratory-service/.env`; the enterprise launcher can
instead provide the same settings through the `LABORATORY_`-prefixed keys in
`enterprise-platform/.env`.

| Variable | Required | Purpose |
|---|---:|---|
| `PORT` | No | HTTP port; defaults to `3004`. |
| `NODE_ENV` | No | Runtime mode; defaults to `development`. |
| `DATABASE_URL` | Yes | PostgreSQL connection URL. |
| `DB_SCHEMA` | No | Private PostgreSQL schema; defaults to `laboratory_svc`. |
| `RUN_MIGRATIONS` | No | Apply pending service migrations on startup; defaults to `true`. |
| `JWKS_URL` | Required outside tests | Identity Service JWKS endpoint for RS256 tokens. |
| `JWT_ISSUER` | No | Expected token issuer. |
| `JWT_SECRET` | Tests only | HS256 fallback for local tests; production requires `JWKS_URL`. |
| `INTERNAL_SERVICE_TOKEN` | No | Shared token for internal service endpoints; if set, must be at least 32 bytes. |
| `LAB_PHI_ENCRYPTION_KEY` | Yes | 32-byte key (hex or base64) used to encrypt PHI at rest. |
| `API_DOCS_ENABLED` | No | Enable Swagger docs; defaults on outside production. |
| `TRUST_PROXY` | No | Express proxy trust setting. |
| `LOG_LEVEL` | No | `debug`, `info`, `warn`, or `error`; defaults to `info`. |
| `IDENTITY_SVC_URL` | No | Identity Service URL for audit delivery. |
| `NOTIFICATION_SVC_URL` | No | Notification Service URL for outbox delivery. |
| `OUTBOX_DISPATCHER_ENABLED` | No | Enable the outbox dispatcher; defaults to `true`. |
| `OUTBOX_POLL_INTERVAL_MS` | No | Outbox polling interval; defaults to `1000`. |
| `OUTBOX_MAX_ATTEMPTS` | No | Outbox retry limit; defaults to `8`. |
| `CLINIC_NAME` | No | Clinic name used in generated output. |
| `CLINIC_ADDRESS` | No | Optional clinic address. |

## Database and startup

From `enterprise-platform`, start the service directly with:

```powershell
Set-Location services/laboratory-service
npm run dev
```

The `start`, `dev`, and `migrate` scripts load this directory's `.env` before
the application reads configuration. The all-services launcher also loads
service-local settings and maps root `LABORATORY_` variables onto them.

At startup, `RUN_MIGRATIONS=true` applies pending SQL files from `migrations/`
inside the configured private schema. To apply migrations explicitly, run
`npm run migrate` from the service directory. Use the intended local database;
do not point the migration command at production unless that deployment is
approved.

Check database connectivity and migration state at `http://localhost:3004/health/ready`.
The endpoint reports ready only when PostgreSQL is reachable and all service
migrations are applied. Liveness alone does not confirm database readiness.

The current connection pool sets PostgreSQL `search_path` to `DB_SCHEMA`, so
catalogue and laboratory-request CRUD queries run in the Laboratory schema,
not `public`.
