// 8. MAIN APPLICATION RENDER LOOP
// ============================================================================
function renderMainContent() {
  switch (state.activeView) {
    case 'dashboard': return renderDashboardView();
    case 'patients': return renderPatientsView();
    case 'queue': return renderQueueView();
    case 'appointments': return renderAppointmentsView();
    case 'consultation': return renderConsultationView();
    case 'laboratory': return renderLaboratoryView();
    case 'pharmacy': return renderPharmacyView();
    case 'billing': return renderBillingView();
    case 'maternity': return renderMaternityView();
    case 'reports': return renderReportsView();
    case 'admin': return renderAdminView();
    case 'sync': return renderSyncCenterView();
    default: return renderDashboardView();
  }
}

function resourceItems(data, ...keys) {
  if (Array.isArray(data)) return data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  throw new Error('The API returned an unexpected collection shape.');
}

function mapPatientRecord(patient) {
  return {
    ...patient,
    address: patient.address || patient.villageNeighbourhood || '',
    villageNeighbourhood: patient.villageNeighbourhood || patient.address || '',
    alternatePhone: patient.alternatePhone || '',
    email: patient.email || '',
    status: patient.status || (patient.isActive === false ? 'INACTIVE' : 'ACTIVE'),
  };
}

function upsertPatientRecord(patient) {
  const mapped = mapPatientRecord(patient);
  const index = state.patients.findIndex(item => item.patientId === mapped.patientId);
  if (index === -1) state.patients.unshift(mapped);
  else state.patients[index] = { ...state.patients[index], ...mapped };
  return mapped;
}

async function loadPatientRecordDetails(patientId) {
  const patient = await window.__clinicCareApi.request(`/PatientServices/${encodeURIComponent(patientId)}`);
  return upsertPatientRecord(patient);
}

async function searchPatientRecords(event) {
  event?.preventDefault();
  const query = state.globalSearchQuery.trim();
  if (query.length < 3) {
    state.patients = [];
    state.patientSearchLoading = false;
    state.serviceErrors.patients = 'Enter at least three characters to search Patient Service.';
    render();
    return;
  }

  state.patientSearchLoading = true;
  state.patients = [];
  delete state.serviceErrors.patients;
  render();
  try {
    const data = await window.__clinicCareApi.request(
      `/PatientServices?q=${encodeURIComponent(query)}&page=1&pageSize=100`,
    );
    state.patients = resourceItems(data, 'rows', 'items', 'patients').map(mapPatientRecord);
    state.selectedPatientId = state.patients[0]?.patientId || null;
  } catch (error) {
    state.serviceErrors.patients = error.message || 'Patient Service search failed.';
  } finally {
    state.patientSearchLoading = false;
    render();
  }
}

function mapMaternityVisit(visit) {
  const observations = visit.observations || {};
  return {
    visitId: visit.visitId,
    visitNo: visit.visitNumber,
    date: visit.visitDate,
    gaWeeks: visit.gestationalAgeWeeks,
    bp: observations.bloodPressure ?? '—',
    weight: observations.weightKg ?? '—',
    fundalHeight: observations.fundalHeightCm ?? '—',
    fhr: observations.foetalHeartRateBpm ?? '—',
    presentation: observations.presentation ?? '—',
    urineProtein: observations.urineProtein ?? '—',
    hb: observations.haemoglobin ?? '—',
    risk: visit.riskFlag,
    notes: visit.clinicalNotes || '',
    nextVisitDate: visit.nextVisitDate || '',
  };
}

async function loadMaternityPatient(patientId) {
  state.maternityPatientId = patientId;
  state.maternityLoading = true;
  state.ancEnrollments = [];
  state.selectedAncId = null;
  delete state.serviceErrors.maternity;
  render();
  try {
    const patient = await loadPatientRecordDetails(patientId);
    const data = await window.__clinicCareApi.request(
      `/maternity/pregnancies?patientId=${encodeURIComponent(patientId)}&page=1&pageSize=100`,
    );
    const pregnancies = resourceItems(data, 'rows', 'items', 'pregnancies');
    state.ancEnrollments = await Promise.all(pregnancies.map(async pregnancy => {
      const [summary, visitData] = await Promise.all([
        window.__clinicCareApi.request(`/maternity/pregnancies/${encodeURIComponent(pregnancy.pregnancyId)}`),
        window.__clinicCareApi.request(
          `/maternity/pregnancies/${encodeURIComponent(pregnancy.pregnancyId)}/visits?page=1&pageSize=100`,
        ),
      ]);
      const visits = resourceItems(visitData, 'rows', 'items', 'visits').map(mapMaternityVisit);
      const latestVisit = visits[visits.length - 1];
      return {
        ancId: pregnancy.pregnancyId,
        patientId: pregnancy.patientId,
        patientName: `${patient.firstName} ${patient.lastName}`,
        clinicId: patient.clinicId || '',
        lmpDate: pregnancy.lmpDate,
        edd: pregnancy.eddDate,
        gravida: pregnancy.gravidity,
        parity: pregnancy.parity,
        status: pregnancy.status,
        gestationalWeeks: latestVisit?.gaWeeks ?? null,
        bloodGroup: pregnancy.bloodGroup || patient.bloodGroup || '',
        riskFlag: summary.latestRisk?.riskFlag === true,
        riskDescription: summary.latestRisk?.riskDescription || '',
        nextVisitDate: latestVisit?.nextVisitDate || '',
        visits,
      };
    }));
    state.selectedAncId = state.ancEnrollments[0]?.ancId || null;
    delete state.serviceErrors.maternity;
  } catch (error) {
    state.serviceErrors.maternity = error.message || 'Maternity Service data could not be loaded.';
  } finally {
    state.maternityLoading = false;
    render();
  }
}

function mapAppointmentRecord(appointment) {
  const patient = state.patients.find(item => item.patientId === appointment.patientId);
  return {
    ...appointment,
    patientName: appointment.patientName || (patient ? `${patient.firstName} ${patient.lastName}` : 'Patient name unavailable'),
    doctorName: appointment.doctorName || appointment.doctorId || 'Doctor unavailable',
    date: appointment.appointmentDate,
    type: appointment.appointmentType,
  };
}

function mapQueueRecord(entry) {
  const appointment = state.appointments.find(item => item.appointmentId === entry.appointmentId);
  const status = entry.status === 'CHECKED_IN' ? 'WAITING'
    : entry.status === 'IN_PROGRESS' ? 'IN_CONSULTATION' : entry.status;
  return {
    ...entry,
    queueId: entry.queueEntryId,
    patientId: entry.patientId || appointment?.patientId || null,
    patientName: entry.patientDisplay || appointment?.patientName || 'Patient name unavailable',
    clinicId: state.patients.find(item => item.patientId === appointment?.patientId)?.clinicId || '',
    visitType: entry.entryType,
    department: entry.appointmentType || 'Outpatient',
    doctorName: state.user?.fullName || 'Assigned doctor',
    arrivedAt: entry.checkedInAt,
    waitMinutes: entry.estimatedWaitMinutes || 0,
    status,
  };
}

function mapLabRequestRecord(request) {
  const range = request.referenceRange || {};
  const refRange = [range.low, range.high].filter(value => value !== null && value !== undefined).join(' - ');
  return {
    ...request,
    patientName: state.patients.find(item => item.patientId === request.patientId)
      ? `${state.patients.find(item => item.patientId === request.patientId).firstName} ${state.patients.find(item => item.patientId === request.patientId).lastName}`
      : 'Patient name unavailable',
    clinicId: state.patients.find(item => item.patientId === request.patientId)?.clinicId || '',
    doctorName: request.requestedBy || 'Staff member',
    category: request.testCode || 'Laboratory',
    parameters: [{
      name: request.testName,
      value: request.resultValue || '',
      unit: range.unit || '',
      refRange: refRange ? `${refRange}${range.unit ? ` ${range.unit}` : ''}` : 'Not specified',
      abnormal: request.resultFlag === 'HIGH' || request.resultFlag === 'LOW',
    }],
  };
}

function mapDrugRecord(drug, inventory = {}) {
  return {
    ...drug,
    genericName: drug.drugName,
    dispensingUnit: drug.unit,
    form: Array.isArray(drug.dosageForms) ? drug.dosageForms.join(', ') : drug.dosageForms || '',
    minThreshold: drug.minimumStockLevel || 0,
    stockQty: Number(inventory.quantityOnHand ?? inventory.currentStock ?? inventory.stockQty ?? 0),
    unitsPerPurchase: 1,
    purchaseUnit: drug.unit,
  };
}

function mapPrescriptionRecord(prescription) {
  return {
    ...prescription,
    items: (prescription.items || []).map(item => ({
      ...item,
      prescribedQty: Number(item.quantityPrescribed ?? item.prescribedQty ?? item.quantity ?? 0),
      dispenseQty: Number(item.quantityDispensed ?? item.dispenseQty ?? 0),
    })),
  };
}

function mapInvoiceRecord(invoice) {
  return {
    ...invoice,
    status: invoice.status === 'PARTIALLY_PAID' ? 'PARTIAL' : invoice.status,
    items: (invoice.lineItems || []).map(item => ({
      ...item,
      description: item.description,
      qty: Number(item.quantity || 0),
      unitPrice: Number(item.unitPriceXaf || 0),
      total: Number(item.lineTotalXaf || 0),
    })),
    total: Number(invoice.netTotalXaf || 0),
    discount: Number(invoice.discountXaf || 0),
    amountPaid: Number(invoice.amountPaidXaf || 0),
    clinicId: state.patients.find(item => item.patientId === invoice.patientId)?.clinicId || '',
    patientName: state.patients.find(item => item.patientId === invoice.patientId)
      ? `${state.patients.find(item => item.patientId === invoice.patientId).firstName} ${state.patients.find(item => item.patientId === invoice.patientId).lastName}`
      : 'Patient name unavailable',
  };
}

async function loadCollection(resource, path, keys, mapper, assign) {
  try {
    const data = await window.__clinicCareApi.request(path);
    const items = resourceItems(data, ...keys);
    assign(items.map(mapper));
    delete state.serviceErrors[resource];
  } catch (error) {
    state.serviceErrors[resource] = error.message || 'The API request failed.';
  }
}

async function loadClinicCareData() {
  state.isLoadingData = true;
  state.serviceErrors = {};
  state.users = [];
  state.auditLogs = [];
  state.notifications = [];
  state.labRequests = [];
  state.testCatalogue = [];
  state.medicines = [];
  state.prescriptions = [];
  state.inventoryMovements = [];
  state.invoices = [];
  state.payments = [];
  state.tariffs = [];
  state.appointments = [];
  state.queue = [];
  state.reportData = {};
  render();

  const role = state.currentRole;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const tasks = [];

  if (role === 'ADMIN') {
    await loadCollection('identity-users', '/users', ['items', 'users'], user => user,
      users => { state.users = users; });
    tasks.push(loadCollection('identity-audit', '/audit-logs?page=1&pageSize=100', ['items', 'logs'], entry => ({
      ...entry,
      timestamp: entry.occurredAt || entry.timestamp,
      user: entry.username || entry.actorUsername || entry.userId || entry.actorId || 'System',
      role: entry.actorRole || entry.role || '',
      outcome: entry.outcome || entry.result || 'SUCCESS',
      sourceIp: entry.sourceIp || 'Unavailable',
    }), entries => { state.auditLogs = entries; }));
  }

  tasks.push(loadCollection('notifications', '/notifications', ['items', 'notifications'], notification => ({
    ...notification,
    id: notification.notificationId || notification.id,
    title: notification.title || `${notification.channel || 'System'} notification · ${notification.status || 'queued'}`,
    message: notification.message || 'Notification details are unavailable in this list response.',
    unread: notification.unread ?? notification.status === 'PENDING',
    time: notification.createdAt || notification.scheduledAt || '',
    targetView: notification.targetView || '',
  }), items => { state.notifications = items; }));

  if (['DOCTOR', 'LABORATORY', 'ADMIN'].includes(role)) {
    tasks.push(loadCollection('laboratory-requests', '/lab-requests', ['items', 'requests'],
      mapLabRequestRecord, items => { state.labRequests = items; }));
    tasks.push((async () => {
      try {
        const activeData = await window.__clinicCareApi.request('/test-catalogue');
        const tests = resourceItems(activeData, 'items', 'tests');
        if (role === 'ADMIN') {
          const inactiveData = await window.__clinicCareApi.request('/test-catalogue?isActive=false');
          tests.push(...resourceItems(inactiveData, 'items', 'tests'));
        }
        state.testCatalogue = tests;
        delete state.serviceErrors['laboratory-catalogue'];
      } catch (error) {
        state.serviceErrors['laboratory-catalogue'] = error.message || 'Laboratory catalogue could not be loaded.';
      }
    })());
  }

  if (['PHARMACY', 'ADMIN'].includes(role)) {
    try {
      const [drugData, inventoryData, prescriptionData] = await Promise.all([
        window.__clinicCareApi.request('/drugs'),
        window.__clinicCareApi.request('/inventory'),
        window.__clinicCareApi.request('/prescriptions'),
      ]);
      const drugs = resourceItems(drugData, 'items', 'drugs');
      const inventory = resourceItems(inventoryData, 'items', 'inventory');
      const stockByDrug = new Map(inventory.map(item => [item.drugId, item]));
      state.medicines = drugs.map(drug => mapDrugRecord(drug, stockByDrug.get(drug.drugId) || {}));
      state.inventoryMovements = [];
      if (!state.medicines.some(item => item.drugId === state.selectedMovementDrugId)) {
        state.selectedMovementDrugId = state.medicines[0]?.drugId || '';
      }
      state.prescriptions = resourceItems(prescriptionData, 'items', 'prescriptions')
        .map(mapPrescriptionRecord);
      state.selectedPrescriptionId = state.prescriptions[0]?.prescriptionId || null;
      delete state.serviceErrors['pharmacy-data'];
    } catch (error) {
      state.serviceErrors['pharmacy-data'] = error.message || 'Pharmacy data could not be loaded.';
    }
  }

  if (['CASHIER', 'ADMIN'].includes(role)) {
    try {
      const [tariffData, invoiceData, inactiveTariffData] = await Promise.all([
        window.__clinicCareApi.request('/billing/tariffs?isActive=true&limit=100&offset=0'),
        window.__clinicCareApi.request('/billing/invoices?limit=50&offset=0'),
        role === 'ADMIN'
          ? window.__clinicCareApi.request('/billing/tariffs?isActive=false&limit=100&offset=0')
          : Promise.resolve(null),
      ]);
      state.tariffs = [
        ...resourceItems(tariffData, 'items', 'tariffs'),
        ...(inactiveTariffData ? resourceItems(inactiveTariffData, 'items', 'tariffs') : []),
      ];
      const invoiceSummaries = resourceItems(invoiceData, 'items', 'invoices');
      const invoiceDetails = await Promise.all(invoiceSummaries.map(invoice =>
        window.__clinicCareApi.request(`/billing/invoices/${encodeURIComponent(invoice.invoiceId)}`)
      ));
      state.invoices = invoiceDetails.map(mapInvoiceRecord);
      state.payments = state.invoices.flatMap(invoice => (invoice.payments || []).map(payment => ({
        ...payment,
        transactionId: payment.paymentId,
        invoiceId: invoice.invoiceId,
        patientName: invoice.patientName,
        method: payment.paymentMethod,
        amount: Number(payment.amountXaf || 0),
        cashier: payment.collectedBy || '',
        timestamp: payment.paidAt || '',
      })));
      state.selectedInvoiceId = state.invoices[0]?.invoiceId || null;
      delete state.serviceErrors['billing-data'];
    } catch (error) {
      state.serviceErrors['billing-data'] = error.message || 'Billing data could not be loaded.';
    }
  }

  if (['DOCTOR', 'ADMIN'].includes(role)) {
    const doctorId = role === 'DOCTOR'
      ? state.user.userId
      : state.users.find(user => user.role === 'DOCTOR' && user.isActive !== false)?.userId;
    if (doctorId) {
      const end = new Date(`${today}T00:00:00Z`);
      end.setUTCDate(end.getUTCDate() + 30);
      const rangeEnd = end.toISOString().slice(0, 10);
      const query = `doctorId=${encodeURIComponent(doctorId)}&from=${today}&to=${rangeEnd}`;
      tasks.push(loadCollection('appointments', `/appointments?${query}`, ['items', 'appointments'],
        mapAppointmentRecord, appointments => { state.appointments = appointments; }));
      tasks.push(loadCollection('queue', `/queue?doctorId=${encodeURIComponent(doctorId)}&date=${today}`,
        ['items', 'queue'], mapQueueRecord, queue => { state.queue = queue; }));
    } else if (role === 'ADMIN') {
      state.serviceErrors.appointments = 'No active Doctor account is available for the API-required doctorId filter.';
      state.serviceErrors.queue = 'No active Doctor account is available for the API-required doctorId filter.';
    }
  } else if (role === 'NURSE') {
    if (state.appointmentPatientFilter) {
      const end = new Date(`${today}T00:00:00Z`);
      end.setUTCDate(end.getUTCDate() + 30);
      const rangeEnd = end.toISOString().slice(0, 10);
      tasks.push(loadCollection('appointments',
        `/appointments?patientId=${encodeURIComponent(state.appointmentPatientFilter)}&from=${today}&to=${rangeEnd}`,
        ['items', 'appointments'], mapAppointmentRecord, appointments => { state.appointments = appointments; }));
      delete state.serviceErrors.appointments;
    } else {
      state.serviceErrors.appointments = 'Enter a Patient Service UUID in the appointment filter; the API does not expose an unfiltered Nurse calendar.';
    }
    state.serviceErrors.queue = 'This API requires a doctorId filter; the gateway exposes no staff directory for Nurse accounts.';
  } else if (role === 'CASHIER') {
    state.serviceErrors.appointments = 'Appointment Service requires a doctorId or patientId filter; no staff directory or patient selector is available to Cashier accounts.';
  }

  if (['ADMIN', 'DOCTOR', 'LABORATORY', 'PHARMACY'].includes(role)) {
    tasks.push(window.__clinicCareApi.request('/reports/dashboard?days=30').then(data => {
      state.reportData.dashboard = data;
      delete state.serviceErrors['reports-dashboard'];
    }).catch(error => {
      state.serviceErrors['reports-dashboard'] = error.message || 'The Reporting Service request failed.';
    }));
  }

  await Promise.all(tasks);
  state.isLoadingData = false;
  if (state.patients.length && !state.selectedPatientId) state.selectedPatientId = state.patients[0].patientId;
  render();
}

function renderServiceStatusBanner() {
  const warnings = [...state.dataSourceWarnings, ...Object.entries(state.serviceErrors)
    .map(([service, message]) => `${service}: ${message}`)];
  if (!warnings.length && !state.isLoadingData) return '';
  return `
    <section class="lg:ml-[260px] px-4 sm:px-6 lg:px-8 pt-3" aria-live="polite">
      <div class="max-w-7xl mx-auto rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        <div class="font-semibold">${state.isLoadingData ? 'Loading live service data…' : 'Service data status'}</div>
        ${warnings.map(message => `<div class="mt-1">${escapeHtml(message)}</div>`).join('')}
      </div>
    </section>
  `;
}

function render() {
  const markup = state.mfaFlow
    ? renderMfaScreen()
    : state.user?.mustChangePassword
      ? renderPasswordChangeScreen()
      : !state.isAuthenticated
        ? renderLoginScreen()
        : `
      ${renderTopAppBar()}
      ${renderOfflineBanner()}
      ${renderServiceStatusBanner()}
      ${renderSidebar()}
      <main class="lg:ml-[260px] pt-20 pb-10 px-4 sm:px-6 lg:px-8 min-h-screen">
        <div class="max-w-7xl mx-auto">
          ${renderMainContent()}
        </div>
      </main>
    `;
  window.__clinicCareMarkup = markup;
  if (typeof window.__clinicCareRender === 'function') {
    window.__clinicCareRender(markup);
  }
}

function initializeClinicCare() {
  render();
  if (typeof window.__clinicCareLoadDemoCredentials === 'function') {
    window.__clinicCareLoadDemoCredentials().then((credentials) => {
      state.demoAdminCredentials = credentials;
      render();
    }).catch((error) => {
      state.credentialError = error.message || 'Unable to load local bootstrap credentials.';
      render();
    });
  }
}

function disposeClinicCare() {
}

window.initializeClinicCare = initializeClinicCare;
window.disposeClinicCare = disposeClinicCare;
