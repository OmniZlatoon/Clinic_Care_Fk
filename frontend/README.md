# ClinicCare Frontend

The Vite/React entry point preserves the existing ClinicCare interface and styling. The app uses the enterprise-platform API for supported workflows and retains explicit local fallback data only where the backend route or operation is unavailable.

## Run locally

1. Start the enterprise-platform services and API gateway. The frontend expects the gateway at `http://localhost:8000` by default.
2. From this directory, install dependencies and start Vite:

   ```powershell
   npm ci
   Copy-Item .env.example .env.local
   npm run dev
   ```

3. Open the local URL printed by Vite. The development server proxies `/api` requests to `VITE_API_PROXY_TARGET`; configure that value in `.env.local` if the gateway uses another address. `VITE_API_BASE_URL` defaults to `/api/v1`.

Authentication is handled by the Identity Service. The development-only bootstrap credential helper reads the enterprise-platform environment file locally; it is not available in production and does not embed credentials in the frontend bundle. Do not commit credentials or put them in `VITE_*` variables.

## Integration coverage and limitations

| Area | Current behavior |
| --- | --- |
| Identity and staff sign-in | Live sign-in, MFA/password flows, user administration, audit history, and service-generated audit CSV where the corresponding endpoint is available. |
| Appointments and queue | Live appointment listing and supported booking/check-in/cancel/reschedule/no-show and queue actions. Requests use backend UUIDs and service validation. |
| Laboratory | Live catalogue and request reads, supported result/status/validation actions, and catalogue administration. Creating a lab request remains a backend event workflow. |
| Pharmacy | Live formulary, stock, prescription and dispense reads plus supported stock, formulary, dispense, and cancellation actions. Prescription creation is an internal event workflow; the public prescription item contract does not include prescribed quantity, so dispensing is blocked when the service cannot provide a requested quantity. |
| Billing | Live invoice/tariff reads, supported payment, tariff update, invoice-item, and service-generated receipt/report actions. Invoice creation is event-driven and tariff creation is not exposed as a public operation. |
| Reporting | Live reports and server-generated exports for supported report types. `district-preview` remains illustrative fallback data. |
| Notifications | Live list and queue/create operations. Delivery is asynchronous and depends on configured providers; the frontend warns not to include PHI in messages. |
| Patients | Fallback data only. The gateway route and Patient Service runtime route do not currently align, so patient records and CRUD are not claimed as live. |
| Clinical/EMR, Maternity, and Sync | Local demonstration workflows; usable gateway APIs are not currently exposed for these modules. |

Unavailable or unsupported operations remain non-live; the frontend does not substitute a successful local write for a failed API mutation. API errors are surfaced in the interface. A successful response from Vite alone does not verify backend connectivity: the gateway and relevant services must be running and correctly configured.

See [API_ENDPOINTS.md](./API_ENDPOINTS.md) for the Swagger/OpenAPI operation inventory and gateway-path notes. That inventory describes documented contracts, not guaranteed runtime availability.

## Project layout

- `src/App.jsx` initializes the app lifecycle and API client.
- `src/views/ClinicCareView.jsx` mounts the interface in React.
- `src/cliniccare.css` contains the existing ClinicCare styles.
- `src/core/api/clinicCareApi.js` handles authenticated API requests and responses.
- `public/legacy/clinic-care-model.js` holds roles, navigation, and explicitly retained fallback state.
- `public/legacy/clinic-care-controllers.js` handles UI actions and service mutations.
- `public/legacy/clinic-care-views.js` contains the existing screen and modal templates.
- `public/legacy/clinic-care-app.js` loads service-backed data and connects rendering to React.

## Validate

```powershell
npm run lint
npm test -- --run
npm run build
```
