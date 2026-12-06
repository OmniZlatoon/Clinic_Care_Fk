// 1. LOCALIZATION DICTIONARY (EN / FR) & CAMEROONIAN FORMATTERS (SRS-LOC-01..03)
// ============================================================================
const I18N = {
  en: {
    facilityName: 'Santé Plus Polyclinic · Bamenda',
    searchPlaceholder: 'Search Clinic ID (CC-2026-...), Name, or Phone (6XXXXXXXX)...',
    online: 'SYNCED · LAN ONLINE',
    offline: 'OFFLINE MODE · LOCAL DB',
    syncing: 'SYNCING OUTBOX...',
    conflictPending: 'CONFLICT PENDING',
    offlineBannerText: 'LAN/Power interruption detected. Offline-capable workflows active (provisional IDs assigned).',
    syncNow: 'Sync Now',
    walkInBtn: '+ Walk-In',
    signOut: 'Sign Out',
    roleSwitcher: 'Active Role',
    // Navigation items
    nav_dashboard: 'Operational Dashboard',
    nav_queue: 'Live Outpatient Queue',
    nav_appointments: 'Appointments & Schedule',
    nav_patients: 'Patient Registry',
    nav_consultation: 'Active Consultation (EMR)',
    nav_laboratory: 'Laboratory Worklist',
    nav_pharmacy: 'Pharmacy & Inventory',
    nav_billing: 'Cashier & Billing Desk',
    nav_maternity: 'Maternity & ANC Clinic',
    nav_reports: 'Reports & District Export',
    nav_admin: 'Staff, RBAC & Audit Log',
    nav_sync: 'Offline Sync & Conflicts',
    // Common actions
    save: 'Save Record',
    cancel: 'Cancel',
    finalizeLock: 'Finalize & Lock Encounter',
    validateRelease: 'Validate & Release to Doctor',
    dispense: 'Confirm & Dispense',
    collectPayment: 'Collect Payment',
    registerPatient: 'Register New Patient',
    callNext: 'Call Next Patient',
    startConsult: 'Start Consultation',
    exportCsv: 'Export CSV',
    exportPdf: 'Export PDF',
  },
  fr: {
    facilityName: 'Polyclinique Santé Plus · Bamenda',
    searchPlaceholder: 'Rechercher ID Clinique (CC-2026-...), Nom ou Tél (6XXXXXXXX)...',
    online: 'SYNCHRONISÉ · RÉSEAU LOCAL',
    offline: 'MODE HORS-LIGNE · BD LOCALE',
    syncing: 'SYNCHRONISATION...',
    conflictPending: 'CONFLIT À RÉSOUDRE',
    offlineBannerText: 'Coupure réseau/électricité détectée. Saisie hors-ligne active (ID provisoires attribués).',
    syncNow: 'Synchroniser',
    walkInBtn: '+ Sans RDV',
    signOut: 'Déconnexion',
    roleSwitcher: 'Rôle Actif',
    // Navigation items
    nav_dashboard: 'Tableau de Bord',
    nav_queue: 'File d’Attente en Direct',
    nav_appointments: 'Rendez-vous & Planning',
    nav_patients: 'Registre des Patients',
    nav_consultation: 'Consultation Active (DME)',
    nav_laboratory: 'Laboratoire & Analyses',
    nav_pharmacy: 'Pharmacie & Stock Unitaire',
    nav_billing: 'Caisse & Facturation',
    nav_maternity: 'Maternité & CPN (ANC)',
    nav_reports: 'Rapports & District Santé',
    nav_admin: 'Personnel, RBAC & Audit',
    nav_sync: 'Sync Hors-Ligne & Conflits',
    // Common actions
    save: 'Enregistrer',
    cancel: 'Annuler',
    finalizeLock: 'Finaliser & Verrouiller',
    validateRelease: 'Valider & Transmettre',
    dispense: 'Confirmer la Dispensation',
    collectPayment: 'Encaisser le Paiement',
    registerPatient: 'Nouveau Patient',
    callNext: 'Appeler le Suivant',
    startConsult: 'Démarrer Consultation',
    exportCsv: 'Exporter CSV',
    exportPdf: 'Exporter PDF',
  }
};

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
}

// Format integer XAF with thousands separator per SRS-INT-08 / SRS-LOC-03
function formatXAF(amount) {
  const num = Math.round(Number(amount) || 0);
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' XAF';
}

// Format ISO date to DD/MM/YYYY per SRS-INT-09 / SRS-LOC-02
function formatDateCM(isoDate) {
  if (!isoDate) return '—';
  const parts = isoDate.split('T')[0].split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function calcAge(dob) {
  if (!dob) return '—';
  const birth = new Date(dob);
  const now = new Date('2026-12-04');
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function currentStaffName() {
  return state.user?.fullName || state.user?.username || 'ClinicCare staff';
}

function currentStaffInitials() {
  return currentStaffName().split(/\s+/).filter(Boolean).slice(0, 2)
    .map(part => part.charAt(0).toUpperCase()).join('');
}

// ============================================================================
// 2. RBAC ROLE DEFINITIONS & NAVIGATION MATRIX (SRS §3.2 & FE-FRS §3.3)
// ============================================================================
const ROLES = {
  DOCTOR: {
    id: 'DOCTOR',
    label: 'Doctor',
    nav: ['dashboard', 'queue', 'consultation', 'patients', 'laboratory', 'maternity', 'reports', 'sync'],
    defaultView: 'consultation'
  },
  NURSE: {
    id: 'NURSE',
    label: 'Nurse',
    nav: ['dashboard', 'patients', 'queue', 'appointments', 'maternity', 'sync'],
    defaultView: 'patients'
  },
  LABORATORY: {
    id: 'LABORATORY',
    label: 'Laboratory',
    nav: ['laboratory', 'patients', 'reports', 'sync'],
    defaultView: 'laboratory'
  },
  PHARMACY: {
    id: 'PHARMACY',
    label: 'Pharmacy',
    nav: ['pharmacy', 'patients', 'reports', 'sync'],
    defaultView: 'pharmacy'
  },
  CASHIER: {
    id: 'CASHIER',
    label: 'Cashier',
    nav: ['billing', 'patients', 'appointments', 'reports'],
    defaultView: 'billing'
  },
  ADMIN: {
    id: 'ADMIN',
    label: 'Admin',
    nav: ['dashboard', 'admin', 'patients', 'appointments', 'laboratory', 'pharmacy', 'billing', 'maternity', 'reports', 'sync'],
    defaultView: 'dashboard'
  }
};

const NAV_META = {
  dashboard: { icon: 'dashboard', labelKey: 'nav_dashboard', service: 'M8 Reporting' },
  queue: { icon: 'groups', labelKey: 'nav_queue', service: 'M2 Queue' },
  appointments: { icon: 'calendar_month', labelKey: 'nav_appointments', service: 'M2 Appointments' },
  patients: { icon: 'badge', labelKey: 'nav_patients', service: 'M1 Patient' },
  consultation: { icon: 'stethoscope', labelKey: 'nav_consultation', service: 'M3 Clinical EMR' },
  laboratory: { icon: 'science', labelKey: 'nav_laboratory', service: 'M4 Laboratory' },
  pharmacy: { icon: 'local_pharmacy', labelKey: 'nav_pharmacy', service: 'M5 Pharmacy' },
  billing: { icon: 'point_of_sale', labelKey: 'nav_billing', service: 'M6 Billing' },
  maternity: { icon: 'pregnant_woman', labelKey: 'nav_maternity', service: 'M7 Maternity' },
  reports: { icon: 'analytics', labelKey: 'nav_reports', service: 'M8 Analytics' },
  admin: { icon: 'admin_panel_settings', labelKey: 'nav_admin', service: 'M9 Identity & Audit' },
  sync: { icon: 'cloud_sync', labelKey: 'nav_sync', service: 'M11 Sync Engine' }
};

// Bundled offline ICD-10 index per FR-CLN-03
const ICD10_CATALOGUE = [
  { code: 'B50.9', desc: 'Plasmodium falciparum malaria, unspecified', category: 'Infectious' },
  { code: 'B54', desc: 'Unspecified malaria (Clinical malaria)', category: 'Infectious' },
  { code: 'A01.0', desc: 'Typhoid fever', category: 'Infectious' },
  { code: 'I10', desc: 'Essential (primary) hypertension', category: 'Cardiovascular' },
  { code: 'E11.9', desc: 'Type 2 diabetes mellitus without complications', category: 'Endocrine' },
  { code: 'J06.9', desc: 'Acute upper respiratory infection, unspecified', category: 'Respiratory' },
  { code: 'J18.9', desc: 'Pneumonia, unspecified organism', category: 'Respiratory' },
  { code: 'K29.7', desc: 'Gastritis, unspecified', category: 'Digestive' },
  { code: 'N39.0', desc: 'Urinary tract infection, site not specified', category: 'Genitourinary' },
  { code: 'O80', desc: 'Single spontaneous delivery / Normal Antenatal Care', category: 'Maternity' },
  { code: 'O14.9', desc: 'Pre-eclampsia, unspecified', category: 'Maternity' },
  { code: 'D50.9', desc: 'Iron deficiency anaemia, unspecified', category: 'Haematology' }
];

// ============================================================================
// 3. APPLICATION STATE & SEED DATA (11 MICROSERVICES BOUNDED CONTEXTS)
// ============================================================================
const state = {
  isAuthenticated: false,
  user: null,
  currentRole: null,
  activeView: 'dashboard',
  loginLoading: false,
  isLoadingData: false,
  loginError: '',
  credentialError: '',
  demoAdminCredentials: null,
  mfaFlow: null,
  passwordChangeError: '',
  lang: 'en',
  isOffline: false,
  isSyncing: false,
  lastSyncTime: '11:14 AM',
  mobileSidebarOpen: false,
  globalSearchQuery: '',
  patientSearchLoading: false,
  selectedPatientId: null,
  appointmentPatientFilter: '',
  patientProfileTab: 'overview',
  patientSubView: 'directory', // 'directory' | 'register' | 'profile'
  labFilter: 'ALL',
  labTab: 'worklist',
  testCatalogueSearch: '',
  pharmacyTab: 'dispense', // 'dispense' | 'inventory' | 'catalogue'
  selectedMovementDrugId: '',
  selectedPrescriptionId: null,
  selectedInvoiceId: null,
  maternityTab: 'registry', // 'registry' | 'enroll' | 'visit' | 'partograph'
  maternityPatientId: '',
  maternityLoading: false,
  selectedAncId: null,
  adminTab: 'users', // 'users' | 'audit' | 'templates'
  reportType: 'dashboard',
  reportLoading: false,
  dashboardCountdown: 58,
  icd10Query: '',

  // M1: Patient Service Store
  patients: [],
  dataSourceWarnings: [
    'Clinical/EMR and Offline Sync do not have approved, usable public APIs; this frontend does not persist their local draft data to the backend.',
    'Lab requests and prescriptions are event-created by other services; this frontend does not create clinical encounters, lab orders, or prescriptions through public endpoints.'
  ],
  serviceErrors: {},
  reportData: {},
  testCatalogue: [],

  // M2: Appointment & Queue Service Store
  queue: [],

  appointments: [],

  // M3: Clinical / EMR Service Store
  encounters: [
    {
      encounterId: 'ENC-2026-0419',
      patientId: 'PAT-001',
      doctorName: 'Dr. Ngwa Mirabel',
      encounterType: 'OPD',
      startedAt: '2026-12-04 10:15',
      finalizedAt: null,
      status: 'OPEN', // 'OPEN' | 'FINALIZED'
      vitals: {
        bpSys: 118,
        bpDia: 76,
        temp: 38.6,
        pulse: 96,
        respRate: 20,
        spo2: 98,
        weight: 66.5,
        height: 164,
        recordedBy: 'Mrs. Mbah Grace (Nurse)',
        recordedAt: '10:08'
      },
      soapSubjective: 'Patient presents with 3-day history of intermittent evening fever, chills, generalized body aches, and mild frontal headache. Currently 28 weeks pregnant (G2P1). No vaginal bleeding or leakage of liquor.',
      soapObjective: 'Alert, febrile (38.6°C), mild conjunctival pallor. Chest clear to auscultation. Abdomen: gravid uterus compatible with 28 weeks gestation, FHR 144 bpm regular.',
      soapAssessment: 'Suspected uncomplicated Plasmodium falciparum malaria in pregnancy; rule out mild iron-deficiency anaemia.',
      soapPlan: '1. Urgent Thick/Thin Malaria Blood Film (RDT + Microscopy) & Full Blood Count.\n2. Start Artemether-Lumefantrine 80/480mg PO BID x 3 days after lab confirmation.\n3. Paracetamol 1g PO TID PRN fever.\n4. Review in 48 hours or immediately if danger signs occur.',
      diagnoses: [
        { code: 'B50.9', desc: 'Plasmodium falciparum malaria, unspecified', type: 'PRIMARY' },
        { code: 'O80', desc: 'Normal Antenatal Care supervision (28 wks)', type: 'SECONDARY' }
      ],
      prescriptions: [
        { drugId: 'DRG-01', drugName: 'Artemether-Lumefantrine 80/480mg Tab', dosage: '1 tab', frequency: '1-0-1 (BID)', duration: '3 days', route: 'Oral', qty: 6, notes: 'Take with fatty meal or milk' },
        { drugId: 'DRG-02', drugName: 'Paracetamol 500mg Tablet', dosage: '1000 mg (2 tabs)', frequency: '1-1-1 (TID)', duration: '5 days', route: 'Oral', qty: 30, notes: 'For fever > 38.0°C' }
      ],
      labOrders: [
        { labRequestId: 'LAB-2026-501', testName: 'Malaria Parasite Microscopy (Thick/Thin Film)', urgency: 'STAT', status: 'VALIDATED' },
        { labRequestId: 'LAB-2026-502', testName: 'Full Blood Count (FBC / Haemogram)', urgency: 'URGENT', status: 'IN_PROGRESS' }
      ],
      referrals: []
    },
    {
      encounterId: 'ENC-2026-0310',
      patientId: 'PAT-001',
      doctorName: 'Dr. Ngwa Mirabel',
      encounterType: 'ANC',
      startedAt: '2026-11-06 09:30',
      finalizedAt: '2026-11-06 09:55',
      status: 'FINALIZED',
      vitals: { bpSys: 114, bpDia: 72, temp: 36.8, pulse: 80, respRate: 18, spo2: 99, weight: 64.2, height: 164, recordedBy: 'Mrs. Mbah Grace', recordedAt: '09:20' },
      soapSubjective: 'Routine 24-week ANC visit. Perceiving good foetal movements.',
      soapObjective: 'Fundal height 24 cm, FHR 148 bpm, no pedal oedema.',
      soapAssessment: 'Normal 24-week intrauterine pregnancy.',
      soapPlan: 'Continue Ferrous Sulfate + Folic Acid daily; IPTp-SP dose 2 administered.',
      diagnoses: [{ code: 'O80', desc: 'Normal Antenatal Care supervision', type: 'PRIMARY' }],
      prescriptions: [],
      labOrders: [],
      referrals: []
    }
  ],

  // M4: Laboratory Service Store
  labRequests: [],

  // M5: Pharmacy & Unit Inventory Store (BR-PHA-01: Unit level dispensing)
  medicines: [],

  prescriptions: [],

  // M6: Billing & Payment Service Store
  invoices: [],

  payments: [],

  // M7: Maternity & ANC Service Store
  ancEnrollments: [],

  // M9: Identity, Staff & Immutable Audit Log Store
  users: [],

  auditLogs: [],

  // M10: Notifications Store
  notifications: [],

  smsTemplates: [],

  // M11: Offline Sync Outbox & Conflict Queue
  syncOutbox: [],
  appointmentEmailEvents: [],
  tariffs: [],
  pharmacySearch: '',
  inventoryMovements: [],
  reportStartDate: new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10),
  reportEndDate: new Date().toISOString().slice(0, 10),
  reportFormat: 'CSV',
  reportLanguage: 'EN',
  auditSearch: '',
  syncConflicts: [
    {
      conflictId: 'CNF-2026-01',
      entityType: 'ENCOUNTER_SOAP',
      recordId: 'ENC-2026-0417',
      patientName: 'Fon Blaise Che (CC-2026-000143-5)',
      field: 'soapAssessment & Diagnoses',
      detectedAt: '2026-12-04 09:50',
      tabletDevice: 'Tablet-OPD-02 (Dr. Ngwa)',
      localVersion: 'Suspected Enteric Fever (Typhoid) + Acute Gastritis. ICD-10: A01.0, K29.7',
      serverVersion: 'Enteric Fever vs Malaria co-infection; awaiting Widal serology. ICD-10: A01.0',
      status: 'UNRESOLVED'
    }
  ]
};

// ============================================================================
