# Enterprise Platform API Endpoint Inventory

This inventory captures every HTTP operation found in the service OpenAPI contracts on `secondary/test-branch`, the API Gateway OpenAPI document, and service-served Swagger-JSDoc fragments. Use it as the frontend integration map; request/response schemas, auth rules, role constraints, error codes, and examples remain defined in the linked Swagger sources.

## Scope and counts

- Source branch snapshot: `secondary/test-branch` at `74098e0d965a`.
- Canonical service contract operations: **135** across **9** services.
- API Gateway operations: **1**.
- Service-served Swagger-JSDoc fragments: **5** operations; all currently duplicate canonical operations.
- Total distinct service + gateway operations listed: **136**.
- Operations with a configured gateway proxy path: **97**. This describes route-prefix configuration, not live service readiness.
- Operations matched by the gateway unified-Swagger prefix filter when canonical contracts are used: **87**, including gateway health. Live service Swagger can currently expose fewer; see [Swagger and routing gaps](#swagger-and-routing-gaps).

The table lists every operation, including internal, health, readiness, and service-documentation routes. `Gateway proxy path` is `n/a` when no proxy prefix is configured. `Unified Swagger` reports whether the current `openapi.aggregator.js` prefix filter includes the operation when it reads the canonical file.

Use the API Gateway base URL (local default `http://127.0.0.1:8000`) for configured proxy paths. The frontend development proxy follows `GATEWAY_PORT` in `enterprise-platform/.env`; set `VITE_API_PROXY_TARGET` in `frontend/.env` only to override it. For direct-only paths, use the service base URL in that service OpenAPI `servers` list. Paths and verbs are not a substitute for each operation's full request and response contract.

## Endpoint inventory

### API Gateway

Source: [`gateway.openapi.json`](../enterprise-platform/gateway/api-gateway/src/config/gateway.openapi.json).

| Method | Contract path | Gateway proxy path | Unified Swagger | Operation ID | Summary |
|---|---|---|---|---|---|
| GET | `/health` | `/health` | Yes | `getGatewayHealth` | API Gateway liveness check |

### M2 Appointment & Queue

Source: [`openapi.yaml`](../enterprise-platform/services/appointment-service/openapi/openapi.yaml).

| Method | Contract path | Gateway proxy path | Unified Swagger | Operation ID | Summary |
|---|---|---|---|---|---|
| GET | `/appointments` | `/api/v1/appointments` | Yes | `listAppointments` | Calendar — appointments for a doctor or patient over a day or range |
| POST | `/appointments` | `/api/v1/appointments` | Yes | `bookAppointment` | Book an appointment |
| PUT | `/appointments/{id}/cancel` | `/api/v1/appointments/{id}/cancel` | Yes | `cancelAppointment` | Cancel an appointment [PROPOSED] |
| PUT | `/appointments/{id}/checkin` | `/api/v1/appointments/{id}/checkin` | Yes | `checkInAppointment` | Check a scheduled patient in and add them to the queue |
| GET | `/appointments/{id}/history` | `/api/v1/appointments/{id}/history` | Yes | `getAppointmentHistory` | Change history of one appointment [PROPOSED] |
| PUT | `/appointments/{id}/no-show` | `/api/v1/appointments/{id}/no-show` | Yes | `markNoShow` | Record that the patient did not come [PROPOSED] |
| PUT | `/appointments/{id}/reschedule` | `/api/v1/appointments/{id}/reschedule` | Yes | `rescheduleAppointment` | Move an appointment to another date/slot [PROPOSED] |
| GET | `/health` | n/a (no matching proxy prefix) | No - outside configured prefixes | `healthLegacy` | Readiness (legacy path) |
| GET | `/health/live` | n/a (no matching proxy prefix) | No - outside configured prefixes | `healthLive` | Liveness — the process is running |
| GET | `/health/ready` | n/a (no matching proxy prefix) | No - outside configured prefixes | `healthReady` | Readiness — database reachable and migrations applied |
| POST | `/internal/events` | n/a (no matching proxy prefix) | No - outside configured prefixes | `receiveEvent` | Receive an event from a sibling service (encounter.finalised) |
| POST | `/internal/events/encounter-finalised` | n/a (no matching proxy prefix) | No - outside configured prefixes | `receiveEncounterFinalised` | Receive encounter.finalised as a bare payload |
| GET | `/queue` | `/api/v1/queue` | Yes | `getQueue` | A doctor's live queue for a day |
| GET | `/queue/stream` | `/api/v1/queue/stream` | Yes | `streamQueue` | Live queue change notifications (Server-Sent Events) [PROPOSED] |
| POST | `/queue/walk-in` | `/api/v1/queue/walk-in` | Yes | `addWalkIn` | Add a walk-in patient to today's queue [PROPOSED] |
| PUT | `/queue/{queueEntryId}/call` | `/api/v1/queue/{queueEntryId}/call` | Yes | `callPatient` | Call the patient (call next) [PROPOSED] |
| PUT | `/queue/{queueEntryId}/cancel` | `/api/v1/queue/{queueEntryId}/cancel` | Yes | `cancelQueueEntry` | Remove a waiting patient from the queue [PROPOSED] |
| PUT | `/queue/{queueEntryId}/start` | `/api/v1/queue/{queueEntryId}/start` | Yes | `startConsultation` | Start the consultation of a called patient (two-step flow only) [PROPOSED] |
| GET | `/schedule-config` | `/api/v1/schedule-config` | Yes | `getScheduleConfig` | Read the clinic schedule [PROPOSED] |
| PUT | `/schedule-config` | `/api/v1/schedule-config` | Yes | `updateScheduleConfig` | Replace the clinic schedule [PROPOSED] |

### M1 Patient Management

Source: [`openapi.yaml`](../enterprise-platform/services/PatientService/openapi/openapi.yaml), [`PatientService.docs.yaml`](../enterprise-platform/services/PatientService/src/docs/PatientService.docs.yaml).

| Method | Contract path | Gateway proxy path | Unified Swagger | Operation ID | Summary |
|---|---|---|---|---|---|
| GET | `/api/v1/PatientServices` | `/api/v1/PatientServices` | Yes | `searchPatients` | Search for patients with filtering and pagination |
| POST | `/api/v1/PatientServices` | `/api/v1/PatientServices` | Yes | `createPatient` | Register a new patient |
| GET | `/api/v1/PatientServices/{patientId}` | `/api/v1/PatientServices/{patientId}` | Yes | `getPatient` | Retrieve patient details by ID |
| PATCH | `/api/v1/PatientServices/{patientId}` | `/api/v1/PatientServices/{patientId}` | Yes | `deactivatePatient` | Deactivate a patient record |
| PUT | `/api/v1/PatientServices/{patientId}` | `/api/v1/PatientServices/{patientId}` | Yes | `updatePatient` | Update patient details |
| GET | `/api/v1/PatientServices/{patientId}/barcode` | `/api/v1/PatientServices/{patientId}/barcode` | Yes | `getPatientBarcode` | Retrieve patient barcode data |
| GET | `/api/v1/PatientServices/{patientId}/history` | `/api/v1/PatientServices/{patientId}/history` | Yes | `getPatientHistory` | Get patient history |
| GET | `/api/v1/PatientServices/{patientId}/photo` | `/api/v1/PatientServices/{patientId}/photo` | Yes | `downloadPatientPhoto` | Download patient photo (JPEG) |
| PUT | `/api/v1/PatientServices/{patientId}/photo` | `/api/v1/PatientServices/{patientId}/photo` | Yes | `uploadPatientPhoto` | Upload patient photo (JPEG) |
| POST | `/patient-auth/login` | `/api/v1/patient-auth/login` | No - path normalization/prefix filter | `portalLogin` | Patient login |
| POST | `/patient-auth/logout` | `/api/v1/patient-auth/logout` | No - path normalization/prefix filter | `portalLogout` | Logout patient session |
| POST | `/patient-auth/otp/request` | `/api/v1/patient-auth/otp/request` | No - path normalization/prefix filter | `portalRequestOtp` | Request OTP for login or password reset |
| POST | `/patient-auth/otp/verify` | `/api/v1/patient-auth/otp/verify` | No - path normalization/prefix filter | `portalVerifyOtp` | Verify OTP |
| POST | `/patient-auth/password/reset` | `/api/v1/patient-auth/password/reset` | No - path normalization/prefix filter | `portalResetPassword` | Reset patient password |
| POST | `/patient-auth/refresh` | `/api/v1/patient-auth/refresh` | No - path normalization/prefix filter | `portalRefreshToken` | Refresh access token |
| POST | `/patient-auth/register` | `/api/v1/patient-auth/register` | No - path normalization/prefix filter | `portalRegisterPatient` | Register a patient via patient portal |
| GET | `/patient-portal/me` | `/api/v1/patient-portal/me` | No - path normalization/prefix filter | `getPatientMe` | Get current patient profile |
| PATCH | `/patient-portal/me` | `/api/v1/patient-portal/me` | No - path normalization/prefix filter | `updatePatientMe` | Update current patient profile |
| GET | `/patient-portal/me/photo` | `/api/v1/patient-portal/me/photo` | No - path normalization/prefix filter | `downloadPatientPortalPhoto` | Download patient portal photo |
| POST | `/patient-portal/me/photo` | `/api/v1/patient-portal/me/photo` | No - path normalization/prefix filter | `uploadPatientPortalPhoto` | Upload patient portal photo |

The staff API alias `/api/v1/PatientServices` is rewritten by the gateway to the PatientService runtime route `/api/v1/patients`. Patient portal routes are proxied without this rewrite.

### M4 Laboratory

Source: [`openapi.yaml`](../enterprise-platform/services/laboratory-service/openapi/openapi.yaml).

| Method | Contract path | Gateway proxy path | Unified Swagger | Operation ID | Summary |
|---|---|---|---|---|---|
| POST | `/api/v1/internal/events` | n/a (no matching proxy prefix) | No - outside configured prefixes | `receiveEvent` | Consume lab.request.created.v1 (service-to-service) |
| GET | `/api/v1/lab-requests` | `/api/v1/lab-requests` | Yes | `listLabRequests` | Lab worklist (INT-LAB-01) |
| GET | `/api/v1/lab-requests/{id}` | `/api/v1/lab-requests/{id}` | Yes | `getLabRequest` | One lab request |
| GET | `/api/v1/lab-requests/{id}/report` | `/api/v1/lab-requests/{id}/report` | Yes | `getLabReport` | Printable result report (FR-LAB-05) |
| PUT | `/api/v1/lab-requests/{id}/result` | `/api/v1/lab-requests/{id}/result` | Yes | `enterLabResult` | Enter or correct a result (INT-LAB-03) |
| PUT | `/api/v1/lab-requests/{id}/status` | `/api/v1/lab-requests/{id}/status` | Yes | `updateLabRequestStatus` | Specimen receipt, start processing, cancel (INT-LAB-02) |
| PUT | `/api/v1/lab-requests/{id}/validate` | `/api/v1/lab-requests/{id}/validate` | Yes | `validateLabResult` | Validate and release a result (INT-LAB-04) |
| GET | `/api/v1/test-catalogue` | `/api/v1/test-catalogue` | Yes | `listTests` | List catalogue entries |
| POST | `/api/v1/test-catalogue` | `/api/v1/test-catalogue` | Yes | `createTest` | Add a test |
| GET | `/api/v1/test-catalogue/{id}` | `/api/v1/test-catalogue/{id}` | Yes | `getTest` | Get one test (derived) |
| PUT | `/api/v1/test-catalogue/{id}` | `/api/v1/test-catalogue/{id}` | Yes | `updateTest` | Update a test |
| PUT | `/api/v1/test-catalogue/{id}/deactivate` | `/api/v1/test-catalogue/{id}/deactivate` | Yes | `deactivateTest` | Deactivate a test |
| GET | `/health` | n/a (no matching proxy prefix) | No - outside configured prefixes | `health` | Readiness (alias) |
| GET | `/health/live` | n/a (no matching proxy prefix) | No - outside configured prefixes | `healthLive` | Liveness — the process is running |
| GET | `/health/ready` | n/a (no matching proxy prefix) | No - outside configured prefixes | `healthReady` | Readiness — database reachable and migrations applied |

### M5 Pharmacy & Inventory

Source: [`openapi.yaml`](../enterprise-platform/services/pharmacy-service/openapi/openapi.yaml).

| Method | Contract path | Gateway proxy path | Unified Swagger | Operation ID | Summary |
|---|---|---|---|---|---|
| GET | `/api/v1/drugs` | `/api/v1/drugs` | Yes | `listDrugs` | List the formulary (derived) |
| POST | `/api/v1/drugs` | `/api/v1/drugs` | Yes | `createDrug` | Add a drug to the formulary |
| GET | `/api/v1/drugs/categories` | `/api/v1/drugs/categories` | Yes | `listDrugCategories` | Categories in use (derived, OD-PHA-005) |
| GET | `/api/v1/drugs/{id}` | `/api/v1/drugs/{id}` | Yes | `getDrug` | Get one drug (derived) |
| PATCH | `/api/v1/drugs/{id}` | `/api/v1/drugs/{id}` | Yes | `updateDrug` | Update a drug, its low-stock threshold, or deactivate / reactivate it |
| POST | `/api/v1/internal/events` | n/a (no matching proxy prefix) | No - outside configured prefixes | `receiveEvent` | Consume prescription.created.v1 (service-to-service) |
| GET | `/api/v1/inventory` | `/api/v1/inventory` | Yes | `listInventory` | Current stock per drug (INT-PHA-03) |
| POST | `/api/v1/inventory/adjust` | `/api/v1/inventory/adjust` | Yes | `adjustStock` | Record a correction or write-off (derived) |
| POST | `/api/v1/inventory/receive` | `/api/v1/inventory/receive` | Yes | `receiveStock` | Record a stock delivery |
| GET | `/api/v1/inventory/{drugId}/movements` | `/api/v1/inventory/{drugId}/movements` | Yes | `listStockMovements` | Stock history of one drug |
| GET | `/api/v1/prescriptions` | `/api/v1/prescriptions` | Yes | `listPrescriptions` | Prescription queue (INT-PHA-01) |
| GET | `/api/v1/prescriptions/{id}` | `/api/v1/prescriptions/{id}` | Yes | `getPrescription` | One prescription with its dispense history (derived) |
| POST | `/api/v1/prescriptions/{id}/cancel` | `/api/v1/prescriptions/{id}/cancel` | Yes | `cancelPrescription` | Cancel a pending prescription (derived, OD-PHA-004) |
| POST | `/api/v1/prescriptions/{id}/dispense` | `/api/v1/prescriptions/{id}/dispense` | Yes | `dispensePrescription` | Dispense a prescription (INT-PHA-02) |
| GET | `/health` | n/a (no matching proxy prefix) | No - outside configured prefixes | `health` | Readiness (alias) |
| GET | `/health/live` | n/a (no matching proxy prefix) | No - outside configured prefixes | `healthLive` | Liveness — the process is running |
| GET | `/health/ready` | n/a (no matching proxy prefix) | No - outside configured prefixes | `healthReady` | Readiness — database reachable and migrations applied |

### M6 Billing & Invoicing

Source: [`openapi.yaml`](../enterprise-platform/services/billing-service/openapi/openapi.yaml).

| Method | Contract path | Gateway proxy path | Unified Swagger | Operation ID | Summary |
|---|---|---|---|---|---|
| GET | `/api/v1/billing/invoices` | `/api/v1/billing/invoices` | Yes | `listBillingInvoices` | List invoices |
| GET | `/api/v1/billing/invoices/{id}` | `/api/v1/billing/invoices/{id}` | Yes | `getBillingInvoice` | Get an itemized invoice |
| POST | `/api/v1/billing/invoices/{id}/items` | `/api/v1/billing/invoices/{id}/items` | Yes | `appendManualInvoiceItem` | Append a tariff item to an unpaid invoice |
| POST | `/api/v1/billing/invoices/{id}/payments` | `/api/v1/billing/invoices/{id}/payments` | Yes | `recordInvoicePayment` | Record a cashier payment and issue a receipt |
| GET | `/api/v1/billing/tariffs` | `/api/v1/billing/tariffs` | Yes | `listBillingTariffs` | List active service tariffs |
| POST | `/api/v1/billing/tariffs` | `/api/v1/billing/tariffs` | Yes | `createBillingTariff` | Create a service tariff |
| PATCH | `/api/v1/billing/tariffs/{serviceCode}` | `/api/v1/billing/tariffs/{serviceCode}` | Yes | `updateBillingTariff` | Update or deactivate a service tariff |
| GET | `/docs` | n/a (no matching proxy prefix) | No - outside configured prefixes | `getBillingSwaggerUi` | Open Swagger UI |
| GET | `/docs/openapi.json` | n/a (no matching proxy prefix) | No - outside configured prefixes | `getBillingOpenApiDocument` | Retrieve the canonical OpenAPI document |
| GET | `/health/live` | n/a (no matching proxy prefix) | No - outside configured prefixes | `getBillingLiveness` | Check process liveness |
| GET | `/health/ready` | n/a (no matching proxy prefix) | No - outside configured prefixes | `getBillingReadiness` | Check service readiness |

### M7 Reporting & Analytics

Source: [`openapi.yaml`](../enterprise-platform/services/reporting-service/openapi/openapi.yaml).

| Method | Contract path | Gateway proxy path | Unified Swagger | Operation ID | Summary |
|---|---|---|---|---|---|
| GET | `/api/v1/reports/clinical/attendance` | `/api/v1/reports/clinical/attendance` | Yes | `getClinicalAttendance` | Aggregated completed encounter counts; new/returning patient distinction is unavailable. |
| GET | `/api/v1/reports/clinical/morbidity` | `/api/v1/reports/clinical/morbidity` | Yes | `getClinicalMorbidity` | Aggregated ICD-10 diagnosis counts without patient identifiers. Not an approved MINSANTE submission. |
| GET | `/api/v1/reports/dashboard` | `/api/v1/reports/dashboard` | Yes | `getRoleScopedDashboard` | Returns a role-scoped dashboard and 7 or 30 day trends. Active queue is unavailable. |
| POST | `/api/v1/reports/export` | `/api/v1/reports/export` | Yes | `exportReport` | Exports one bounded tabular report and writes a local immutable export-audit row. |
| GET | `/api/v1/reports/financial/revenue` | `/api/v1/reports/financial/revenue` | Yes | `getFinancialRevenue` | Admin-only payment collections by tender. Billed gross, discounts, receivables, and department attribution are unavailable. |
| GET | `/api/v1/reports/operations/lab-tat` | `/api/v1/reports/operations/lab-tat` | Yes | `getLaboratoryTat` | Test counts, abnormal counts, and mean/median specimen-to-validation minutes. |
| GET | `/api/v1/reports/operations/pharmacy` | `/api/v1/reports/operations/pharmacy` | Yes | `getPharmacyDispensing` | Top dispensed medication quantities. Current stock, value, low stock, and expiry are unavailable. |
| GET | `/api/v1/reports/operations/wait-times` | `/api/v1/reports/operations/wait-times` | Yes | `getQueueAndConsultationWaitTimes` | Daily wait-time mean/p90 and consultation-duration mean. Department breakdown is unavailable. |
| GET | `/health/live` | n/a (no matching proxy prefix) | No - outside configured prefixes | `getLiveness` | n/a |
| GET | `/health/ready` | n/a (no matching proxy prefix) | No - outside configured prefixes | `getReadiness` | n/a |

### M8 Notifications & Alerts

Source: [`openapi.yaml`](../enterprise-platform/services/notification-service/openapi/openapi.yaml), [`notification.docs.yaml`](../enterprise-platform/services/notification-service/src/docs/notification.docs.yaml).

| Method | Contract path | Gateway proxy path | Unified Swagger | Operation ID | Summary |
|---|---|---|---|---|---|
| GET | `/api/v1/notifications` | `/api/v1/notifications` | Yes | `listNotifications` | List queued and sent notifications with filtering and pagination |
| POST | `/api/v1/notifications` | `/api/v1/notifications` | Yes | `createNotification` | Queue a notification for asynchronous delivery |
| GET | `/api/v1/notifications/stats` | `/api/v1/notifications/stats` | Yes | `getNotificationStats` | Get notification delivery statistics |
| GET | `/api/v1/notifications/templates` | `/api/v1/notifications/templates` | Yes | `listTemplates` | List available notification templates |
| DELETE | `/api/v1/notifications/{notificationId}` | `/api/v1/notifications/{notificationId}` | Yes | `cancelNotification` | Cancel a queued notification (if not yet sent) |
| GET | `/api/v1/notifications/{notificationId}` | `/api/v1/notifications/{notificationId}` | Yes | `getNotification` | Get notification details by ID |
| POST | `/api/v1/notifications/{notificationId}/retry` | `/api/v1/notifications/{notificationId}/retry` | Yes | `retryNotification` | Manually retry a failed notification |
| GET | `/health` | n/a (no matching proxy prefix) | No - outside configured prefixes | `getNotificationHealth` | Notification service health check |
| GET | `/health/ready` | n/a (no matching proxy prefix) | No - outside configured prefixes | `getNotificationReadiness` | Notification service readiness check |

### M9 Identity, Access & Audit

Source: [`openapi.yaml`](../enterprise-platform/services/identity-service/openapi/openapi.yaml).

| Method | Contract path | Gateway proxy path | Unified Swagger | Operation ID | Summary |
|---|---|---|---|---|---|
| GET | `/api/v1/audit-logs` | `/api/v1/audit-logs` | Yes | `queryAuditLogs` | Search the audit log [PROPOSED path] |
| GET | `/api/v1/audit-logs/export` | `/api/v1/audit-logs/export` | Yes | `exportAuditLogs` | Export the audit log as CSV [PROPOSED path] |
| POST | `/api/v1/auth/change-password` | `/api/v1/auth/change-password` | Yes | `changePassword` | Change your own password [PROPOSED path] |
| GET | `/api/v1/auth/jwks` | `/api/v1/auth/jwks` | Yes | `getJwks` | Public keys for verifying access tokens |
| POST | `/api/v1/auth/login` | `/api/v1/auth/login` | Yes | `login` | Log in with username and password [PROPOSED path] |
| POST | `/api/v1/auth/logout` | `/api/v1/auth/logout` | Yes | `logout` | Log out (revoke a refresh token) [PROPOSED path] |
| POST | `/api/v1/auth/mfa/setup` | `/api/v1/auth/mfa/setup` | Yes | `setupMfa` | Set up an authenticator app (first Admin login with MFA) [PROPOSED path] |
| POST | `/api/v1/auth/mfa/verify` | `/api/v1/auth/mfa/verify` | Yes | `verifyMfa` | Finish an Admin login with the 6-digit code [PROPOSED path] |
| POST | `/api/v1/auth/refresh` | `/api/v1/auth/refresh` | Yes | `refreshSession` | Get a new access token with a refresh token [PROPOSED path] |
| POST | `/api/v1/internal/audit-logs` | n/a (no matching proxy prefix) | No - outside configured prefixes | `appendAuditEntry` | Append an audit entry from another service |
| POST | `/api/v1/internal/auth/validate` | n/a (no matching proxy prefix) | No - outside configured prefixes | `validateToken` | Check an access token and the user's current state |
| GET | `/api/v1/users` | `/api/v1/users` | Yes | `listUsers` | List users [PROPOSED path] |
| POST | `/api/v1/users` | `/api/v1/users` | Yes | `createUser` | Create a user [PROPOSED path] |
| GET | `/api/v1/users/{id}` | `/api/v1/users/{id}` | Yes | `getUser` | Get one user [PROPOSED path] |
| PUT | `/api/v1/users/{id}` | `/api/v1/users/{id}` | Yes | `updateUser` | Change role, name, email or active status [PROPOSED path] |
| POST | `/api/v1/users/{id}/reset-mfa` | `/api/v1/users/{id}/reset-mfa` | Yes | `resetUserMfa` | Clear a user's authenticator so they set it up again [PROPOSED path] |
| POST | `/api/v1/users/{id}/reset-password` | `/api/v1/users/{id}/reset-password` | Yes | `resetUserPassword` | Reset a user's password to a one-time temporary password [PROPOSED path] |
| POST | `/api/v1/users/{id}/unlock` | `/api/v1/users/{id}/unlock` | Yes | `unlockUser` | Unlock a locked account [PROPOSED path] |
| GET | `/health` | n/a (no matching proxy prefix) | No - outside configured prefixes | `health` | Readiness (path named in audit-and-observability.md) |
| GET | `/health/live` | n/a (no matching proxy prefix) | No - outside configured prefixes | `healthLive` | Liveness — the process is running |
| GET | `/health/ready` | n/a (no matching proxy prefix) | No - outside configured prefixes | `healthReady` | Readiness — database reachable and migrations applied |

#### Staff login

`POST /api/v1/auth/login` is implemented by Identity Service and routed through the API Gateway. It is a public endpoint; no bearer token is required. The request body is JSON with `username` and `password`. On success, the standard response envelope contains `data.accessToken`, `data.refreshToken`, `data.user`, and token metadata. If Admin MFA is enabled, login can instead return an MFA challenge; see the Identity OpenAPI contract for response schemas, errors, lockout behavior, and MFA details. The frontend sends this request to `/api/v1/auth/login`.

### ClinicCare Maternity Service

Source: [`openapi.yaml`](../enterprise-platform/services/maternity-service/docs/openapi/openapi.yaml).

| Method | Contract path | Gateway proxy path | Unified Swagger | Operation ID | Summary |
|---|---|---|---|---|---|
| GET | `/health/live` | n/a (no health proxy prefix) | No | `maternityLiveness` | Check process liveness |
| GET | `/health/ready` | n/a (no health proxy prefix) | No | `maternityReadiness` | Check database readiness |
| POST | `/maternity/labour-episodes` | `/api/v1/maternity/labour-episodes` | Yes | `openLabourEpisode` | Open a labour episode |
| POST | `/maternity/labour-episodes/{labourEpisodeId}/observations` | `/api/v1/maternity/labour-episodes/{labourEpisodeId}/observations` | Yes | `recordPartographObservation` | Record a timestamped partograph observation |
| GET | `/maternity/labour-episodes/{labourEpisodeId}/partograph/print` | `/api/v1/maternity/labour-episodes/{labourEpisodeId}/partograph/print` | Yes | `printPartograph` | Render a printable partograph from stored observations |
| GET | `/maternity/pregnancies` | `/api/v1/maternity/pregnancies` | Yes | `listPregnanciesByPatient` | List pregnancy episodes for a patient |
| POST | `/maternity/pregnancies` | `/api/v1/maternity/pregnancies` | Yes | `enrollPregnancy` | Enroll an existing patient in ANC |
| GET | `/maternity/pregnancies/{pregnancyId}` | `/api/v1/maternity/pregnancies/{pregnancyId}` | Yes | `getPregnancySummary` | Read pregnancy summary |
| POST | `/maternity/pregnancies/{pregnancyId}/delivery` | `/api/v1/maternity/pregnancies/{pregnancyId}/delivery` | Yes | `recordDeliveryOutcome` | Record a delivery outcome |
| POST | `/maternity/pregnancies/{pregnancyId}/schedule/recalculate` | `/api/v1/maternity/pregnancies/{pregnancyId}/schedule/recalculate` | Yes | `recalculateAncSchedule` | Calculate a schedule using a configured protocol version |
| GET | `/maternity/pregnancies/{pregnancyId}/visits` | `/api/v1/maternity/pregnancies/{pregnancyId}/visits` | Yes | `listAncVisits` | Read chronological ANC history |
| POST | `/maternity/pregnancies/{pregnancyId}/visits` | `/api/v1/maternity/pregnancies/{pregnancyId}/visits` | Yes | `recordAncVisit` | Record an ANC visit |

## Swagger and routing gaps

1. **Notification Service live Swagger is incomplete.** The canonical [`openapi.yaml`](../enterprise-platform/services/notification-service/openapi/openapi.yaml) declares 9 operations. The live `/docs/openapi.json` is generated from [`notification.docs.yaml`](../enterprise-platform/services/notification-service/src/docs/notification.docs.yaml) and contains only 3; 5 gateway-routed notification operations in the canonical contract are therefore absent when the gateway fetches the live spec. The gateway falls back to the canonical contract only when the service spec cannot be fetched.
2. **PatientService live Swagger is incomplete and its unified-Swagger path normalization is inconsistent.** The canonical [`openapi.yaml`](../enterprise-platform/services/PatientService/openapi/openapi.yaml) declares 20 operations, while [`PatientService.docs.yaml`](../enterprise-platform/services/PatientService/src/docs/PatientService.docs.yaml) declares only 2. The gateway proxies are configured for `/api/v1/patient-auth` and `/api/v1/patient-portal`, but the canonical paths omit `/api/v1` and the registry sets `swaggerServerUrl` to `/`. As a result, those 11 operations do not pass the unified Swagger aggregator route-prefix filter even though matching proxy prefixes are configured.
3. **Maternity Service gateway routing is registered.** Its staff API routes are available under `/api/v1/maternity`; the health probes remain direct-service only.
4. **Do not assume `/docs/all.json` is exhaustive at runtime.** The API Gateway prefers a running service's `/docs/openapi.json`, so the incomplete Notification and PatientService Swagger-JSDoc fragments can hide canonical operations. This inventory takes the union of canonical contracts and served Swagger fragments to avoid omitting declared endpoints.

This is an inventory only; it does not change gateway routing or claim every service is deployed, reachable, or production-ready. Follow the service OpenAPI operation for authentication, permissions, payloads, response envelopes, and error handling.
