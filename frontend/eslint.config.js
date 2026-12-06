import { readFileSync } from 'node:fs';
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

const clinicCareLegacyBindings = [
  'I18N', 't', 'formatXAF', 'formatDateCM', 'escapeHtml', 'calcAge', 'generateUUID',
  'currentStaffName', 'currentStaffInitials', 'loadClinicCareData', 'loadPatientRecordDetails',
  'loadMaternityPatient', 'upsertPatientRecord', 'resourceItems',
  'searchPatientRecords',
  'ROLES', 'NAV_META', 'ICD10_CATALOGUE', 'state',
  'showToast', 'recordAudit', 'enqueueOfflineOp', 'toggleOfflineMode', 'triggerSyncNow',
  'navigate', 'closeOverlay', 'openOverlay', 'handlePatientRegistrationSubmit',
  'openDuplicateModal', 'confirmDuplicateOverride', 'openPatientEditModal', 'updatePatientDetails',
  'openPatientDeactivationModal', 'deactivatePatient', 'openQrCardModal', 'advanceQueueStatus',
  'openWalkInModal', 'submitWalkInQueue', 'getActiveEncounter', 'updateEncounterField',
  'updateVitalField', 'addIcd10Diagnosis', 'removeIcd10Diagnosis', 'openPrescriptionDrawer',
  'submitNewPrescription', 'openLabOrderDrawer', 'submitNewLabOrder', 'finalizeEncounter',
  'unlockEncounterAdmin', 'progressLabRequest', 'openLabResultModal', 'submitLabResults',
  'updateDispenseQty', 'dispensePrescription', 'openReceiveStockDrawer', 'submitReceiveStock',
  'openStockAdjustmentModal', 'submitStockAdjustment', 'openDrugModal', 'saveDrug',
  'cancelPrescription', 'openCancelPrescriptionModal', 'getInvoiceTotals', 'processBillingPayment',
  'openReceiptModal', 'openTariffModal', 'saveTariff',
  'addTariffLineToInvoice', 'submitAncVisit', 'submitAncEnrollment', 'openIdentityUserModal',
  'saveIdentityUser', 'openUnlockUserModal', 'unlockUserAccount', 'resetIdentityPassword',
  'resetIdentityMfa',   'exportIdentityAuditCsv', 'resolveSyncConflict', 'submitNewAppointment',
  'submitStaffLogin', 'submitMfaVerification', 'submitPasswordChange', 'useDemoAdminCredentials',
  'cancelPendingSignIn', 'signOut', 'currentStaffName', 'currentStaffInitials',
  'openNotificationComposeModal', 'submitNotification',
  'queueAppointmentEmailEvent', 'checkInAppointment', 'openCancelAppointmentModal',
  'cancelAppointment', 'openRescheduleModal', 'rescheduleAppointment', 'searchAppointmentsByPatient',
  'markAppointmentNoShow', 'cancelQueueEntry', 'loadInventoryMovements', 'openTestCatalogueModal',
  'saveTestCatalogue', 'deactivateTestCatalogue', 'reportsVisibleToRole', 'getReportRows',
  'loadSelectedReport', 'exportReport', 'performApiMutation', 'renderLoginScreen', 'renderMfaScreen', 'renderPasswordChangeScreen',
  'renderTopAppBar', 'renderOfflineBanner',
  'renderSidebar', 'openNotificationDrawer', 'n_click', 'renderPatientContextHeader',
  'renderDashboardView', 'renderPatientsView', 'renderPatientRegistrationForm',
  'renderPatientProfile360', 'renderQueueView', 'renderAppointmentsView', 'renderConsultationView',
  'renderLaboratoryView', 'renderPharmacyView', 'renderBillingView', 'renderMaternityView',
  'renderReportsView', 'renderAdminView', 'renderSyncCenterView', 'renderMainContent', 'render',
  'initializeClinicCare', 'disposeClinicCare',
];
const clinicCareLegacyFiles = [
  'public/legacy/clinic-care-model.js',
  'public/legacy/clinic-care-controllers.js',
  'public/legacy/clinic-care-views.js',
  'public/legacy/clinic-care-app.js',
];
// The split classic scripts share bindings, including names used by inline view handlers.
const clinicCareLegacyConfigs = clinicCareLegacyFiles.map((file) => {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8');
  const declaredBindings = [...source.matchAll(/^(?:function|async function|const|let|class)\s+([A-Za-z_$][\w$]*)/gm)]
    .map((match) => match[1]);
  const externalBindings = clinicCareLegacyBindings.filter((name) => !declaredBindings.includes(name));
  const exportedPattern = `^(?:${declaredBindings.join('|')})$`;

  return {
    files: [file],
    languageOptions: {
      sourceType: 'script',
      globals: {
        ...globals.browser,
        ...Object.fromEntries(externalBindings.map((name) => [name, 'readonly'])),
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: exportedPattern }],
    },
  };
});

export default [
  { ignores: ['dist'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
  ...clinicCareLegacyConfigs,
];
