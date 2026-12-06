// 4. CONTROLLERS (BUSINESS RULES, RBAC, AUDIT, OFFLINE SYNC ENGINE)
// ============================================================================
function showToast(title, message, type = 'info') {
  const container = document.getElementById('toast-container');
  const colors = {
    success: 'border-emerald-600 bg-white text-ccInk',
    warning: 'border-amber-600 bg-white text-ccInk',
    danger: 'border-red-700 bg-white text-ccInk',
    info: 'border-ccPrimary bg-white text-ccInk'
  };
  const iconMap = {
    success: { icon: 'check_circle', color: 'text-emerald-700' },
    warning: { icon: 'warning', color: 'text-amber-700' },
    danger: { icon: 'error', color: 'text-red-700' },
    info: { icon: 'info', color: 'text-ccPrimary' }
  };
  const meta = iconMap[type] || iconMap.info;
  const el = document.createElement('div');
  el.className = `pointer-events-auto border-l-4 ${colors[type]} rounded-xl shadow-lg p-3.5 flex items-start gap-3 transition-all duration-200 border border-ccBorder`;
  el.innerHTML = `
    <span class="material-symbols-rounded ${meta.color} mt-0.5">${meta.icon}</span>
    <div class="flex-1 min-w-0">
      <div class="text-sm font-semibold text-ccInk">${title}</div>
      <div class="text-xs text-ccSlate mt-0.5 leading-relaxed">${message}</div>
    </div>
    <button onclick="this.parentElement.remove()" class="text-ccSlate hover:text-ccInk p-1">
      <span class="material-symbols-rounded text-base">close</span>
    </button>
  `;
  container.appendChild(el);
  setTimeout(() => {
    if (el.parentElement) el.remove();
  }, 5000);
}

async function performApiMutation(path, options, title, message) {
  try {
    const data = await window.__clinicCareApi.request(path, options);
    closeOverlay();
    showToast(title, message, 'success');
    await loadClinicCareData();
    return data;
  } catch (error) {
    showToast('Backend operation failed', error.message || 'The API request failed.', 'danger');
    return null;
  }
}

function openNotificationComposeModal() {
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-lg w-full border border-ccBorder shadow-2xl">
        <div class="px-6 py-4 border-b border-ccBorder"><h3 class="font-bold text-ccInk">Queue notification</h3></div>
        <form onsubmit="submitNotification(event)" class="p-6 space-y-3">
          <label class="block text-xs text-ccSlate">Recipient type<select name="recipientType" class="cc-input w-full mt-1"><option value="PATIENT">Patient</option><option value="STAFF">Staff</option></select></label>
          <label class="block text-xs text-ccSlate">Recipient UUID *<input name="recipientId" class="cc-input w-full mt-1 font-mono" required /></label>
          <label class="block text-xs text-ccSlate">Channel<select name="channel" class="cc-input w-full mt-1"><option>SMS</option><option>EMAIL</option><option>PUSH</option><option>IN_APP</option></select></label>
          <label class="block text-xs text-ccSlate">Logistical message *<textarea name="message" maxlength="1000" class="cc-textarea w-full mt-1" required></textarea></label>
          <p class="text-[11px] text-amber-800">Do not include diagnoses, test results, prescriptions, or other PHI. Delivery is asynchronous and depends on provider configuration.</p>
          <div class="flex justify-end gap-2"><button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm">Cancel</button><button type="submit" class="touch-target px-4 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold">Queue</button></div>
        </form>
      </div>
    </div>
  `);
}

async function submitNotification(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const recipientId = form.recipientId.value.trim();
  const message = form.message.value.trim();
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidPattern.test(recipientId) || !message) {
    showToast('Invalid notification', 'Enter a valid recipient UUID and a non-empty logistical message.', 'danger');
    return;
  }
  await performApiMutation('/notifications', {
    method: 'POST',
    headers: { 'Idempotency-Key': generateUUID() },
    body: {
      channel: form.channel.value,
      recipientId,
      recipientType: form.recipientType.value,
      message,
    },
  }, 'Notification queued', 'Notification Service accepted the request. Provider delivery is asynchronous.');
}

function startMfaChallenge(result, reason) {
  state.mfaFlow = {
    reason,
    loading: result.mfaEnrolled !== true,
    error: '',
    secret: '',
  };
  render();
  if (result.mfaEnrolled === true) return;

  window.__clinicCareApi.setupMfa(state.lang).then((setup) => {
    state.mfaFlow.secret = setup.secret || '';
  }).catch((error) => {
    state.mfaFlow.error = error.message || 'Unable to start MFA setup.';
  }).finally(() => {
    state.mfaFlow.loading = false;
    render();
  });
}

async function completeStaffSignIn(user) {
  if (!user || !ROLES[user.role]) {
    throw new Error('Identity Service returned an unsupported staff role.');
  }
  state.user = user;
  state.currentRole = user.role;
  state.isAuthenticated = true;
  state.mfaFlow = null;
  state.loginError = '';
  state.passwordChangeError = '';
  state.activeView = ROLES[user.role].defaultView;
  state.selectedPatientId = state.patients[0]?.patientId || null;
  if (!user.mustChangePassword) {
    await loadClinicCareData();
    return;
  }
  render();
}

async function submitStaffLogin(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const username = String(form.get('username') || '').trim();
  const password = String(form.get('password') || '');
  state.loginLoading = true;
  state.loginError = '';
  render();
  try {
    const result = await window.__clinicCareApi.login(username, password, state.lang);
    if (result.mfaRequired) {
      startMfaChallenge(result, 'login');
    } else {
      await completeStaffSignIn(result.user);
    }
  } catch (error) {
    state.loginError = error.message || 'Sign-in failed. Check your credentials and try again.';
  } finally {
    state.loginLoading = false;
    render();
  }
}

async function submitMfaVerification(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const code = String(form.get('code') || '').trim();
  state.mfaFlow.loading = true;
  state.mfaFlow.error = '';
  render();
  try {
    const session = await window.__clinicCareApi.verifyMfa(code, state.lang);
    await completeStaffSignIn(session.user);
  } catch (error) {
    state.mfaFlow.error = error.message || 'MFA verification failed.';
  } finally {
    if (state.mfaFlow) {
      state.mfaFlow.loading = false;
      render();
    }
  }
}

async function submitPasswordChange(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const currentPassword = String(form.get('currentPassword') || '');
  const newPassword = String(form.get('newPassword') || '');
  state.loginLoading = true;
  state.passwordChangeError = '';
  render();
  try {
    const result = await window.__clinicCareApi.changePassword(currentPassword, newPassword, state.lang);
    if (result.mfaRequired) {
      startMfaChallenge(result, 'password-change');
    } else {
      await completeStaffSignIn(result.user);
    }
  } catch (error) {
    state.passwordChangeError = error.message || 'Password update failed.';
  } finally {
    state.loginLoading = false;
    render();
  }
}

function useDemoAdminCredentials() {
  const username = document.querySelector('input[name="username"]');
  const password = document.querySelector('input[name="password"]');
  if (!state.demoAdminCredentials || !username || !password) return;
  username.value = state.demoAdminCredentials.username;
  password.value = state.demoAdminCredentials.password;
}

function cancelPendingSignIn() {
  window.__clinicCareApi.clearSession();
  state.mfaFlow = null;
  state.user = null;
  state.currentRole = null;
  state.isAuthenticated = false;
  state.loginError = '';
  render();
}

async function signOut() {
  let logoutError = null;
  try {
    await window.__clinicCareApi.logout(state.lang);
  } catch (error) {
    logoutError = error;
  } finally {
    state.user = null;
    state.currentRole = null;
    state.isAuthenticated = false;
    state.mfaFlow = null;
    state.activeView = 'dashboard';
    render();
  }
  if (logoutError) showToast('Sign-out incomplete', logoutError.message, 'danger');
}

function recordAudit(action, resourceType, resourceId, outcome = 'SUCCESS') {
  state.auditLogs.unshift({
    auditId: 'AUD-' + Math.floor(1000 + Math.random() * 9000),
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
    user: currentStaffName(),
    role: state.currentRole,
    action,
    resourceType,
    resourceId,
    sourceIp: '192.168.10.' + Math.floor(11 + Math.random() * 40),
    outcome,
    correlationId: 'corr-' + generateUUID().slice(0, 8)
  });
}

function enqueueOfflineOp(type, targetService, summary, provisionalId = null, applySyncCallback = null) {
  const op = {
    offlineTransactionId: 'OFF-' + generateUUID().slice(0, 8).toUpperCase(),
    idempotencyKey: generateUUID(),
    type,
    targetService,
    summary,
    provisionalId,
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    status: 'PENDING',
    applySyncCallback
  };
  state.syncOutbox.unshift(op);
  showToast('Queued in Offline Outbox', `${summary} saved to encrypted local SQLite store.`, 'warning');
}

function toggleOfflineMode() {
  state.isOffline = !state.isOffline;
  if (state.isOffline) {
    showToast('LAN / Power Interruption Simulated', 'Switched to Offline-First Local DB mode (FR-SYN-01).', 'danger');
  } else {
    showToast('LAN Connectivity Restored', 'Local server reachable. Ready to reconcile offline outbox.', 'success');
    if (state.syncOutbox.length > 0) {
      triggerSyncNow();
    }
  }
  render();
}

function triggerSyncNow() {
  if (state.isOffline) {
    showToast('Cannot Sync While Offline', 'Restore LAN connectivity first before pushing outbox batch.', 'danger');
    return;
  }
  if (state.syncOutbox.length === 0) {
    state.lastSyncTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    showToast('All Records Synced', 'Zero pending offline transactions in outbox.', 'success');
    render();
    return;
  }
  state.isSyncing = true;
  render();
  setTimeout(() => {
    let reconciledCount = 0;
    state.syncOutbox.forEach(op => {
      if (op.applySyncCallback) op.applySyncCallback();
      reconciledCount++;
    });
    state.syncOutbox = [];
    state.isSyncing = false;
    state.lastSyncTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    recordAudit('OFFLINE_BATCH_SYNCED', 'SYNC_BATCH', `BATCH-${reconciledCount}`, 'SUCCESS');
    showToast('Batch Synchronization Complete', `${reconciledCount} offline operation(s) reconciled & provisional UUIDs mapped.`, 'success');
    render();
  }, 900);
}

function navigate(viewId) {
  const allowedNav = ROLES[state.currentRole].nav;
  if (!allowedNav.includes(viewId)) {
    recordAudit('UNAUTHORIZED_VIEW_BLOCKED', 'ROUTE', viewId, 'DENIED');
    showToast('403 Access Denied (RBAC)', `Role ${state.currentRole} is not authorized for ${viewId}.`, 'danger');
    return;
  }
  state.activeView = viewId;
  state.mobileSidebarOpen = false;
  if (viewId === 'patients') state.patientSubView = 'directory';
  render();
  if (viewId === 'reports') loadSelectedReport();
}

function closeOverlay() {
  document.getElementById('overlay-root').innerHTML = '';
}

function openOverlay(htmlContent) {
  document.getElementById('overlay-root').innerHTML = htmlContent;
}

// ============================================================================
// 5. MODULE CONTROLLERS (PATIENT, QUEUE, EMR, LAB, PHARMACY, BILLING, ANC)
// ============================================================================

// --- M1: Patient Registration & Deduplication Controller ---
function handlePatientRegistrationSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const firstName = form.firstName.value.trim();
  const lastName = form.lastName.value.trim();
  const dob = form.dateOfBirth.value;
  const sex = form.sex.value;
  const phone = form.phoneNumber.value.replace(/\D/g, '');
  const alternatePhone = form.alternatePhone.value.replace(/\D/g, '');
  const email = form.email.value.trim();
  const address = form.address.value.trim();
  const villageNeighbourhood = form.villageNeighbourhood.value.trim();
  const nationalIdNumber = form.nationalIdNumber.value.trim();
  const insuranceNumber = form.insuranceNumber.value.trim();
  const nokName = form.nextOfKinName.value.trim();
  const nokPhone = form.nextOfKinPhone.value.replace(/\D/g, '');
  const bloodGroup = form.bloodGroup.value;
  const preferredLanguage = form.preferredLanguage.value;
  const forceOverride = form.dataset.forceOverride === 'true';

  // Validation per SRS §8.1
  if (!firstName || !lastName || !dob || !sex || !phone || !nokName || !nokPhone) {
    showToast('Validation Error (422)', 'All mandatory demographic and Next of Kin fields are required.', 'danger');
    return;
  }
  if (new Date(dob) > new Date('2026-12-04')) {
    showToast('Invalid Date of Birth', 'Date of birth must be in the past.', 'danger');
    return;
  }
  if (!/^[62]\d{8}$/.test(phone)) {
    showToast('Invalid Cameroon Phone Format', 'Phone number must be 9 digits starting with 6 or 2 (e.g., 677412890).', 'danger');
    return;
  }
  if (alternatePhone && !/^[62]\d{8}$/.test(alternatePhone)) {
    showToast('Invalid Alternate Phone', 'Alternate phone must be a 9-digit Cameroon number starting with 6 or 2.', 'danger');
    return;
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast('Invalid Email Address', 'Enter a valid email address or leave the field blank.', 'danger');
    return;
  }
  if (!villageNeighbourhood) {
    showToast('Neighbourhood Required', 'Enter the patient village or neighbourhood.', 'danger');
    return;
  }

  const body = {
    firstName,
    lastName,
    dateOfBirth: dob,
    sex,
    phoneNumber: phone,
    alternatePhone,
    email,
    address: address || villageNeighbourhood,
    villageNeighbourhood,
    nationalIdNumber,
    insuranceNumber,
    nextOfKinName: nokName,
    nextOfKinPhone: nokPhone,
    bloodGroup: bloodGroup || 'UNKNOWN',
    preferredLanguage,
  };
  if (forceOverride) {
    body.duplicateResolution = { decision: 'PROCEED_AS_NEW', confirmedDistinctPerson: true };
  }
  window.__clinicCareApi.request('/PatientServices', {
    method: 'POST',
    headers: { 'Idempotency-Key': generateUUID() },
    body,
  }).then((patient) => {
    const saved = upsertPatientRecord(patient);
    state.selectedPatientId = saved.patientId;
    state.patientSubView = 'profile';
    state.patientProfileTab = 'overview';
    showToast('Patient Registered', `Patient Service assigned clinic ID ${saved.clinicId}.`, 'success');
    render();
  }).catch((error) => {
    const candidates = error.details?.candidates;
    if (error.code === 'ERR_DUPLICATE_CANDIDATES' && Array.isArray(candidates) && candidates.length) {
      openDuplicateModal(candidates, {
        firstName, lastName, dob, sex, phone, alternatePhone, email, address,
        villageNeighbourhood, nokName, nokPhone, bloodGroup, preferredLanguage,
      });
      return;
    }
    showToast('Patient Service registration failed', error.message || 'The patient was not saved.', 'danger');
  });
}

async function openPatientProfile(patientId) {
  try {
    await loadPatientRecordDetails(patientId);
    state.selectedPatientId = patientId;
    state.patientSubView = 'profile';
    state.patientProfileTab = 'overview';
    render();
  } catch (error) {
    showToast('Patient record unavailable', error.message || 'Patient Service could not load this record.', 'danger');
  }
}

function openDuplicateModal(candidates, draft) {
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-xl w-full border border-ccBorder shadow-2xl overflow-hidden">
        <div class="bg-amber-50 border-b border-amber-200 px-6 py-4 flex items-center gap-3">
          <span class="material-symbols-rounded text-amber-700 text-2xl">warning_amber</span>
          <div>
            <h3 class="text-base font-bold text-ccInk">Potential Duplicate Patient Detected (FR-PAT-06)</h3>
            <p class="text-xs text-ccSlate">${candidates.length} possible match${candidates.length === 1 ? '' : 'es'} returned by Patient Service.</p>
          </div>
        </div>
        <div class="p-6 space-y-4">
          <div class="space-y-3">
            ${candidates.map(existing => `
            <div class="p-4 rounded-xl border-2 border-ccPrimary bg-ccPrimarySubtle/40 flex items-start justify-between gap-3">
              <div>
              <div class="text-[11px] font-bold uppercase tracking-wider text-ccPrimary mb-1">Existing Registry Record</div>
              <div class="font-mono text-xs font-bold text-ccInk">${escapeHtml(existing.clinicId)}</div>
              <div class="text-sm font-bold text-ccInk mt-1">${escapeHtml(existing.firstName)} ${escapeHtml(existing.lastName)}</div>
              <div class="text-xs text-ccSlate mt-1">DOB: ${formatDateCM(existing.dateOfBirth)} · ${escapeHtml(existing.status || '')}</div>
              <div class="text-xs text-ccSlate">Phone: ${escapeHtml(existing.phoneNumber || 'Not available to this role')}</div>
            </div>
              <button onclick="closeOverlay(); openPatientProfile('${existing.patientId}')" class="touch-target px-3 py-2 rounded-lg bg-white border border-ccBorder text-xs font-semibold">Open Record</button>
            </div>
            `).join('')}
          </div>
          <div class="p-4 rounded-xl border border-ccBorder bg-ccCanvas/60">
            <div class="text-[11px] font-bold uppercase tracking-wider text-ccSlate mb-1">New Registration Entry</div>
            <div class="text-sm font-bold text-ccInk">${escapeHtml(draft.firstName)} ${escapeHtml(draft.lastName)}</div>
            <div class="text-xs text-ccSlate mt-1">DOB: ${formatDateCM(draft.dob)} · ${escapeHtml(draft.sex)}</div>
            <div class="text-xs text-ccSlate">Phone: ${escapeHtml(draft.phone)}</div>
            <div class="text-xs text-ccSlate mt-1">NOK: ${escapeHtml(draft.nokName)}</div>
          </div>
          <p class="text-xs text-ccSlate bg-slate-50 p-3 rounded-lg border border-ccBorder">
            Per <strong>SRS-BRL-01</strong>, overriding a duplicate warning requires explicit confirmation and is permanently logged in the Immutable Audit Trail.
          </p>
          <div class="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm font-medium text-ccInk hover:bg-slate-50">Cancel</button>
            <button onclick="confirmDuplicateOverride()" class="touch-target px-4 py-2 rounded-lg border border-amber-600 bg-amber-50 text-amber-900 text-sm font-semibold hover:bg-amber-100">Confirm Distinct & Register</button>
          </div>
        </div>
      </div>
    </div>
  `);
}

function confirmDuplicateOverride() {
  closeOverlay();
  const form = document.getElementById('patient-reg-form');
  if (form) {
    form.dataset.forceOverride = 'true';
    form.requestSubmit();
  }
}

function openPatientEditModal(patientId) {
  if (!['ADMIN', 'NURSE'].includes(state.currentRole)) return;
  const patient = state.patients.find(item => item.patientId === patientId);
  if (!patient) return;
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-xl w-full border border-ccBorder shadow-2xl overflow-hidden">
        <div class="px-6 py-4 border-b border-ccBorder"><h3 class="font-bold text-ccInk">Update Patient Details</h3><p class="text-xs text-ccSlate mt-1">${escapeHtml(patient.clinicId)}</p></div>
        <form onsubmit="updatePatientDetails(event, '${patientId}')" class="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label class="block text-xs text-ccSlate">Primary phone *<input name="phoneNumber" value="${escapeHtml(patient.phoneNumber)}" class="cc-input w-full mt-1" required /></label>
          <label class="block text-xs text-ccSlate">Alternate phone<input name="alternatePhone" value="${escapeHtml(patient.alternatePhone || '')}" class="cc-input w-full mt-1" /></label>
          <label class="block text-xs text-ccSlate">Email<input type="email" name="email" maxlength="254" value="${escapeHtml(patient.email || '')}" class="cc-input w-full mt-1" /></label>
          <label class="block text-xs text-ccSlate">Village / neighbourhood *<input name="villageNeighbourhood" value="${escapeHtml(patient.villageNeighbourhood || patient.address || '')}" class="cc-input w-full mt-1" required /></label>
          <label class="block text-xs text-ccSlate">Next of kin name *<input name="nextOfKinName" value="${escapeHtml(patient.nextOfKinName || '')}" class="cc-input w-full mt-1" required /></label>
          <label class="block text-xs text-ccSlate">Next of kin phone *<input name="nextOfKinPhone" value="${escapeHtml(patient.nextOfKinPhone || '')}" class="cc-input w-full mt-1" required /></label>
          <label class="block text-xs text-ccSlate">National ID<input name="nationalIdNumber" value="${escapeHtml(patient.nationalIdNumber || '')}" class="cc-input w-full mt-1" /></label>
          <label class="block text-xs text-ccSlate">Insurance number<input name="insuranceNumber" value="${escapeHtml(patient.insuranceNumber || '')}" class="cc-input w-full mt-1" /></label>
          <div class="sm:col-span-2 flex justify-end gap-2"><button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm">Cancel</button><button type="submit" class="touch-target px-4 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold">Save Changes</button></div>
        </form>
      </div>
    </div>
  `);
}

function updatePatientDetails(e, patientId) {
  e.preventDefault();
  const patient = state.patients.find(item => item.patientId === patientId);
  const form = e.target;
  const phoneNumber = form.phoneNumber.value.replace(/\D/g, '');
  const alternatePhone = form.alternatePhone.value.replace(/\D/g, '');
  const email = form.email.value.trim();
  if (!patient || !/^[62]\d{8}$/.test(phoneNumber) ||
    (alternatePhone && !/^[62]\d{8}$/.test(alternatePhone)) ||
    (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    showToast('Invalid Patient Details', 'Check the Cameroon phone number(s) and email address.', 'danger');
    return;
  }
  const body = {
    phoneNumber,
    alternatePhone,
    email,
    villageNeighbourhood: form.villageNeighbourhood.value.trim(),
    address: form.villageNeighbourhood.value.trim(),
    nextOfKinName: form.nextOfKinName.value.trim(),
    nextOfKinPhone: form.nextOfKinPhone.value.replace(/\D/g, ''),
    nationalIdNumber: form.nationalIdNumber.value.trim(),
    insuranceNumber: form.insuranceNumber.value.trim(),
  };
  performApiMutation(`/PatientServices/${encodeURIComponent(patientId)}`, {
    method: 'PUT',
    body,
  }, 'Patient details updated', 'Patient Service saved the changes.').then((updated) => {
    if (!updated) return;
    upsertPatientRecord(updated);
    render();
  });
}

function openPatientDeactivationModal(patientId) {
  if (state.currentRole !== 'ADMIN') return;
  const patient = state.patients.find(item => item.patientId === patientId);
  if (!patient) return;
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full border border-ccBorder shadow-2xl overflow-hidden">
        <div class="px-6 py-4 border-b border-ccBorder"><h3 class="font-bold text-ccInk">Deactivate Patient Record</h3><p class="text-xs text-ccSlate mt-1">${escapeHtml(patient.firstName)} ${escapeHtml(patient.lastName)}</p></div>
        <form onsubmit="deactivatePatient(event, '${patientId}')" class="p-6 space-y-3">
          <label class="block text-xs text-ccSlate">Status<select name="status" class="cc-input w-full mt-1"><option value="INACTIVE">INACTIVE</option><option value="DECEASED">DECEASED</option></select></label>
          <label class="block text-xs text-ccSlate">Reason *<textarea name="reason" maxlength="500" required class="cc-textarea w-full mt-1"></textarea></label>
          <div class="flex justify-end gap-2"><button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm">Cancel</button><button type="submit" class="touch-target px-4 py-2 rounded-lg bg-red-700 text-white text-sm font-semibold">Deactivate</button></div>
        </form>
      </div>
    </div>
  `);
}

async function deactivatePatient(e, patientId) {
  e.preventDefault();
  const reason = e.target.reason.value.trim();
  if (state.currentRole !== 'ADMIN' || !reason) return;
  const updated = await performApiMutation(`/PatientServices/${encodeURIComponent(patientId)}/deactivate`, {
    method: 'PATCH',
    body: { status: e.target.status.value, deactivationReason: reason },
  }, 'Patient record deactivated', 'Patient Service recorded the status and reason.');
  if (updated) {
    upsertPatientRecord(updated);
    render();
  }
}

function openQrCardModal(patientId) {
  const p = state.patients.find(x => x.patientId === patientId) || state.patients[0];
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full border border-ccBorder shadow-2xl overflow-hidden">
        <div class="px-6 py-4 border-b border-ccBorder flex items-center justify-between">
          <h3 class="text-base font-bold text-ccInk">Patient Clinic ID & Wristband Card</h3>
          <button onclick="closeOverlay()" class="touch-target flex items-center justify-center text-ccSlate hover:text-ccInk">
            <span class="material-symbols-rounded">close</span>
          </button>
        </div>
        <div class="p-6">
          <div class="border-2 border-ccInk rounded-xl p-5 bg-gradient-to-br from-white to-ccPrimarySubtle/50">
            <div class="flex items-center justify-between border-b border-ccBorder pb-3 mb-3">
              <div>
                <div class="text-xs font-bold uppercase tracking-wider text-ccPrimary">Santé Plus Polyclinic</div>
                <div class="text-[11px] text-ccSlate">Bamenda, North West Region · Cameroon</div>
              </div>
              <span class="material-symbols-rounded text-ccPrimary text-3xl">local_hospital</span>
            </div>
            <div class="flex items-center justify-between gap-4">
              <div>
                <div class="text-xs text-ccSlate">Patient Name</div>
                <div class="text-base font-bold text-ccInk">${p.firstName} ${p.lastName}</div>
                <div class="mt-2 text-xs text-ccSlate">Clinic ID (Permanent)</div>
                <div class="font-mono text-sm font-bold text-ccPrimary">${p.clinicId}</div>
                <div class="mt-2 text-xs text-ccSlate">DOB: ${formatDateCM(p.dateOfBirth)} (${calcAge(p.dateOfBirth)}y) · ${p.sex} · Blood: <strong>${p.bloodGroup}</strong></div>
              </div>
              <!-- Crisp SVG QR Code Representation -->
              <div class="w-24 h-24 bg-white p-2 rounded-lg border border-ccBorder shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 100 100" class="w-full h-full fill-ccInk">
                  <rect x="5" y="5" width="28" height="28" fill="none" stroke="#19213D" stroke-width="6"/>
                  <rect x="13" y="13" width="12" height="12"/>
                  <rect x="67" y="5" width="28" height="28" fill="none" stroke="#19213D" stroke-width="6"/>
                  <rect x="75" y="13" width="12" height="12"/>
                  <rect x="5" y="67" width="28" height="28" fill="none" stroke="#19213D" stroke-width="6"/>
                  <rect x="13" y="75" width="12" height="12"/>
                  <rect x="42" y="10" width="8" height="8"/><rect x="54" y="18" width="8" height="16"/>
                  <rect x="10" y="42" width="16" height="8"/><rect x="34" y="42" width="12" height="12"/>
                  <rect x="54" y="46" width="16" height="8"/><rect x="78" y="42" width="14" height="14"/>
                  <rect x="42" y="64" width="10" height="10"/><rect x="60" y="68" width="14" height="14"/>
                  <rect x="80" y="72" width="12" height="20"/><rect x="42" y="84" width="14" height="10"/>
                </svg>
              </div>
            </div>
          </div>
          <div class="flex justify-end gap-3 mt-5">
            <button onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm font-medium">Close</button>
            <button onclick="showToast('Sent to Wristband Printer', 'Printing QR/Code-128 label for ${p.clinicId}', 'success'); closeOverlay();" class="touch-target px-4 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold flex items-center gap-2">
              <span class="material-symbols-rounded text-lg">print</span> Print Patient Card
            </button>
          </div>
        </div>
      </div>
    </div>
  `);
}

// --- M2: Queue & Appointment Controller ---
async function advanceQueueStatus(queueId) {
  const entry = state.queue.find(q => q.queueId === queueId);
  if (!entry) return;
  const action = entry.status === 'WAITING' ? 'call' : entry.status === 'CALLED' ? 'start' : null;
  if (!action) return;
  await performApiMutation(
    `/queue/${encodeURIComponent(queueId)}/${action}`,
    { method: 'PUT' },
    action === 'call' ? `Queue #${entry.queueNumber} called` : 'Consultation started',
    'Queue status was updated by the Appointment Service.',
  );
}

async function cancelQueueEntry(queueId) {
  if (state.currentRole !== 'NURSE') return;
  await performApiMutation(`/queue/${encodeURIComponent(queueId)}/cancel`, {
    method: 'PUT',
  }, 'Queue entry cancelled', 'Appointment Service updated the queue position.');
}

function openWalkInModal() {
  if (!['NURSE', 'ADMIN'].includes(state.currentRole)) return;
  const doctors = state.users.filter(user => user.role === 'DOCTOR' && user.isActive !== false);
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full border border-ccBorder shadow-2xl overflow-hidden">
        <div class="px-6 py-4 border-b border-ccBorder flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="material-symbols-rounded text-ccPrimary">confirmation_number</span>
            <h3 class="text-base font-bold text-ccInk">Issue Walk-In Queue Number</h3>
          </div>
          <button onclick="closeOverlay()" class="touch-target flex items-center justify-center text-ccSlate hover:text-ccInk">
            <span class="material-symbols-rounded">close</span>
          </button>
        </div>
        <form onsubmit="submitWalkInQueue(event)" class="p-6 space-y-4">
          <div>
            <label class="block text-xs font-medium text-ccSlate mb-1.5">Patient Service UUID *</label>
            <input name="patientId" type="text" inputmode="text" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" class="cc-input w-full font-mono" required />
            <p class="text-[11px] text-ccSlate mt-1">Patient records cannot be loaded through the current gateway route; local fallback IDs are not accepted.</p>
          </div>
          <div>
            <label class="block text-xs font-medium text-ccSlate mb-1.5">Assigned Doctor *</label>
            ${state.currentRole === 'ADMIN' ? `<select name="doctorId" class="cc-input w-full" required>${doctors.map(doctor => `<option value="${escapeHtml(doctor.userId)}">${escapeHtml(doctor.fullName)} (${escapeHtml(doctor.userId)})</option>`).join('')}</select>` : `<input name="doctorId" type="text" placeholder="Doctor account UUID" class="cc-input w-full font-mono" required />`}
          </div>
          <div>
            <label class="block text-xs font-medium text-ccSlate mb-1.5">Appointment type *</label>
            <select name="appointmentType" class="cc-input w-full" required>
              <option value="OPD">OPD</option><option value="Follow-up">Follow-up</option><option value="Antenatal">Antenatal</option>
            </select>
          </div>
          <div class="flex justify-end gap-3 pt-2">
            <button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm font-medium">Cancel</button>
            <button type="submit" class="touch-target px-5 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold hover:bg-ccPrimaryHover">Assign Queue #</button>
          </div>
        </form>
      </div>
    </div>
  `);
}

async function submitWalkInQueue(e) {
  e.preventDefault();
  if (!['NURSE', 'ADMIN'].includes(state.currentRole)) return;
  const form = e.currentTarget;
  const doctorId = form.doctorId.value.trim();
  const patientId = form.patientId.value.trim();
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidPattern.test(doctorId) || !uuidPattern.test(patientId)) {
    showToast('Valid service UUIDs required', 'Enter Patient Service and Doctor account UUIDs. Local fallback IDs cannot be used for walk-ins.', 'danger');
    return;
  }
  await performApiMutation('/queue/walk-in', {
    method: 'POST',
    body: {
      patientId: form.patientId.value.trim(),
      doctorId,
      appointmentType: form.appointmentType.value,
    },
  }, 'Walk-in added to queue', 'Appointment Service assigned the walk-in queue number.');
}

// --- M3: Clinical / EMR Consultation Controller ---
function getActiveEncounter() {
  let enc = state.encounters.find(e => e.patientId === state.selectedPatientId && e.status === 'OPEN');
  if (!enc) {
    enc = state.encounters.find(e => e.patientId === state.selectedPatientId);
  }
  if (!enc) {
    // Auto-create draft open encounter for selected patient
    enc = {
      encounterId: 'ENC-2026-' + Math.floor(420 + Math.random() * 500),
      patientId: state.selectedPatientId,
      doctorName: 'Dr. Ngwa Mirabel',
      encounterType: 'OPD',
      startedAt: '2026-12-04 11:15',
      finalizedAt: null,
      status: 'OPEN',
      vitals: { bpSys: 120, bpDia: 80, temp: 37.0, pulse: 76, respRate: 18, spo2: 98, weight: 68, height: 170, recordedBy: currentStaffName(), recordedAt: '11:15' },
      soapSubjective: '',
      soapObjective: '',
      soapAssessment: '',
      soapPlan: '',
      diagnoses: [],
      prescriptions: [],
      labOrders: [],
      referrals: []
    };
    state.encounters.unshift(enc);
  }
  return enc;
}

function updateEncounterField(field, value) {
  const enc = getActiveEncounter();
  if (enc.status === 'FINALIZED') return;
  enc[field] = value;
}

function updateVitalField(field, value) {
  const enc = getActiveEncounter();
  if (enc.status === 'FINALIZED') return;
  enc.vitals[field] = parseFloat(value) || 0;
  render();
}

function addIcd10Diagnosis(code) {
  const enc = getActiveEncounter();
  if (enc.status === 'FINALIZED') return;
  const item = ICD10_CATALOGUE.find(c => c.code === code);
  if (!item) return;
  if (enc.diagnoses.some(d => d.code === code)) {
    showToast('Diagnosis Already Added', `${code} is already listed in this encounter.`, 'warning');
    return;
  }
  enc.diagnoses.push({
    code: item.code,
    desc: item.desc,
    type: enc.diagnoses.length === 0 ? 'PRIMARY' : 'SECONDARY'
  });
  state.icd10Query = '';
  render();
}

function removeIcd10Diagnosis(code) {
  const enc = getActiveEncounter();
  if (enc.status === 'FINALIZED') return;
  enc.diagnoses = enc.diagnoses.filter(d => d.code !== code);
  render();
}

function openPrescriptionDrawer() {
  const enc = getActiveEncounter();
  if (enc.status === 'FINALIZED') {
    showToast('Record Locked', 'Finalized encounters cannot be edited (SRS-BRL-03).', 'danger');
    return;
  }
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/40 backdrop-blur-xs z-[1500] flex justify-end">
      <div class="bg-white w-full max-w-lg h-full shadow-2xl border-l border-ccBorder flex flex-col">
        <div class="px-6 py-4 border-b border-ccBorder flex items-center justify-between bg-ccCanvas/40">
          <div class="flex items-center gap-2.5">
            <span class="material-symbols-rounded text-ccPrimary">medication</span>
            <div>
              <h3 class="text-base font-bold text-ccInk">Electronic Prescription Builder</h3>
              <p class="text-xs text-ccSlate">Publishes <code>prescription.created</code> to Pharmacy Service</p>
            </div>
          </div>
          <button onclick="closeOverlay()" class="touch-target flex items-center justify-center text-ccSlate hover:text-ccInk">
            <span class="material-symbols-rounded">close</span>
          </button>
        </div>
        <form onsubmit="submitNewPrescription(event)" class="p-6 flex-1 overflow-y-auto space-y-4">
          <div>
            <label class="block text-xs font-medium text-ccSlate mb-1.5">Select Medicine from Formulary (Live Unit Stock) *</label>
            <select name="drugId" class="cc-input w-full" required>
              ${state.medicines.map(m => `
                <option value="${m.drugId}">
                  ${m.brandName} (${m.genericName}) — Stock: ${m.stockQty} ${m.dispensingUnit}s ${m.stockQty === 0 ? '[OUT OF STOCK]' : ''}
                </option>
              `).join('')}
            </select>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-ccSlate mb-1.5">Dosage *</label>
              <input type="text" name="dosage" value="1 tablet" class="cc-input w-full" required />
            </div>
            <div>
              <label class="block text-xs font-medium text-ccSlate mb-1.5">Frequency *</label>
              <select name="frequency" class="cc-input w-full">
                <option value="1-0-1 (BID)">1-0-1 (Twice Daily)</option>
                <option value="1-1-1 (TID)">1-1-1 (Three Times Daily)</option>
                <option value="1-0-0 (OD)">1-0-0 (Once Daily Morning)</option>
                <option value="0-0-1 (Nocte)">0-0-1 (At Bedtime)</option>
              </select>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-medium text-ccSlate mb-1.5">Duration *</label>
              <input type="text" name="duration" value="5 days" class="cc-input w-full" required />
            </div>
            <div>
              <label class="block text-xs font-medium text-ccSlate mb-1.5">Total Units *</label>
              <input type="number" name="qty" min="1" max="200" value="10" class="cc-input w-full" required />
            </div>
            <div>
              <label class="block text-xs font-medium text-ccSlate mb-1.5">Route</label>
              <select name="route" class="cc-input w-full">
                <option value="Oral">Oral</option>
                <option value="IV">Intravenous (IV)</option>
                <option value="IM">Intramuscular (IM)</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-medium text-ccSlate mb-1.5">Patient Instructions</label>
            <input type="text" name="notes" placeholder="e.g., Take after meals with plenty of water" class="cc-input w-full" />
          </div>
          <div class="pt-4 border-t border-ccBorder flex justify-end gap-3">
            <button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm font-medium">Cancel</button>
            <button type="submit" class="touch-target px-5 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold hover:bg-ccPrimaryHover flex items-center gap-2">
              <span class="material-symbols-rounded text-lg">send</span> Add & Send to Pharmacy
            </button>
          </div>
        </form>
      </div>
    </div>
  `);
}

function submitNewPrescription(e) {
  e.preventDefault();
  const enc = getActiveEncounter();
  const drug = state.medicines.find(m => m.drugId === e.target.drugId.value);
  const qty = parseInt(e.target.qty.value, 10) || 1;
  const item = {
    drugId: drug.drugId,
    drugName: `${drug.brandName} (${drug.genericName})`,
    dosage: e.target.dosage.value,
    frequency: e.target.frequency.value,
    duration: e.target.duration.value,
    route: e.target.route.value,
    qty,
    notes: e.target.notes.value
  };
  enc.prescriptions.push(item);

  // Publish to Pharmacy Service queue
  const pat = state.patients.find(p => p.patientId === enc.patientId);
  state.prescriptions.unshift({
    prescriptionId: 'RX-2026-' + Math.floor(100 + Math.random() * 899),
    patientId: pat.patientId,
    patientName: `${pat.firstName} ${pat.lastName}`,
    clinicId: pat.clinicId,
    doctorName: enc.doctorName,
    prescribedAt: '2026-12-04 11:19',
    status: 'PENDING',
    items: [{
      drugId: drug.drugId,
      drugName: item.drugName,
      prescribedQty: qty,
      dispenseQty: Math.min(qty, drug.stockQty),
      dosage: item.dosage,
      frequency: item.frequency,
      duration: item.duration,
      notes: item.notes
    }]
  });

  closeOverlay();
  if (state.isOffline) {
    enqueueOfflineOp('PRESCRIPTION_CREATED', 'M5 Pharmacy Service', `Rx ${drug.brandName} x${qty} for ${pat.firstName} ${pat.lastName}`);
  } else {
    recordAudit('PRESCRIPTION_CREATED', 'ENCOUNTER', enc.encounterId, 'SUCCESS');
    showToast('Prescription Dispatched', `${drug.brandName} sent to Pharmacy Dispensing Queue.`, 'success');
  }
  render();
}

function openLabOrderDrawer() {
  const enc = getActiveEncounter();
  if (enc.status === 'FINALIZED') return;
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/40 backdrop-blur-xs z-[1500] flex justify-end">
      <div class="bg-white w-full max-w-md h-full shadow-2xl border-l border-ccBorder flex flex-col">
        <div class="px-6 py-4 border-b border-ccBorder flex items-center justify-between bg-ccCanvas/40">
          <div class="flex items-center gap-2.5">
            <span class="material-symbols-rounded text-ccPrimary">biotech</span>
            <div>
              <h3 class="text-base font-bold text-ccInk">Order Laboratory Investigation</h3>
              <p class="text-xs text-ccSlate">Publishes <code>labRequest.created</code> to Lab Worklist</p>
            </div>
          </div>
          <button onclick="closeOverlay()" class="touch-target flex items-center justify-center text-ccSlate hover:text-ccInk">
            <span class="material-symbols-rounded">close</span>
          </button>
        </div>
        <form onsubmit="submitNewLabOrder(event)" class="p-6 flex-1 overflow-y-auto space-y-4">
          <div>
            <label class="block text-xs font-medium text-ccSlate mb-1.5">Select Laboratory Investigation *</label>
            <select name="testName" class="cc-input w-full">
              <option value="Malaria Parasite Microscopy (Thick/Thin Film)">Malaria Parasite Microscopy (Thick/Thin Film) — 2,500 XAF</option>
              <option value="Full Blood Count (FBC / Haemogram)">Full Blood Count (FBC / Haemogram) — 4,500 XAF</option>
              <option value="Widal & Salmonella Typhi Antigen">Widal & Salmonella Typhi Antigen — 3,500 XAF</option>
              <option value="Urinalysis & Microscopy">Urinalysis & Microscopy — 2,000 XAF</option>
              <option value="Fasting Blood Glucose & HbA1c">Fasting Blood Glucose & HbA1c — 6,000 XAF</option>
              <option value="Obstetric Hepatitis B & HIV Panel">Obstetric Hepatitis B & HIV Panel — 5,500 XAF</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-ccSlate mb-1.5">Priority / Urgency *</label>
            <select name="urgency" class="cc-input w-full">
              <option value="ROUTINE">ROUTINE (Standard Turnaround)</option>
              <option value="URGENT">URGENT (Priority Processing)</option>
              <option value="STAT">STAT (Immediate Critical)</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-ccSlate mb-1.5">Clinical Notes for Lab Technician</label>
            <textarea name="notes" rows="3" placeholder="Relevant clinical indication or specimen notes..." class="cc-textarea w-full"></textarea>
          </div>
          <div class="pt-4 border-t border-ccBorder flex justify-end gap-3">
            <button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm font-medium">Cancel</button>
            <button type="submit" class="touch-target px-5 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold hover:bg-ccPrimaryHover">Send Lab Order</button>
          </div>
        </form>
      </div>
    </div>
  `);
}

function submitNewLabOrder(e) {
  e.preventDefault();
  const enc = getActiveEncounter();
  const pat = state.patients.find(p => p.patientId === enc.patientId);
  const testName = e.target.testName.value;
  const urgency = e.target.urgency.value;
  const reqId = 'LAB-2026-' + Math.floor(505 + Math.random() * 400);

  enc.labOrders.push({ labRequestId: reqId, testName, urgency, status: 'REQUESTED' });
  state.labRequests.unshift({
    labRequestId: reqId,
    patientId: pat.patientId,
    patientName: `${pat.firstName} ${pat.lastName}`,
    clinicId: pat.clinicId,
    doctorName: enc.doctorName,
    testName,
    category: 'Clinical Pathology',
    urgency,
    requestedAt: '2026-12-04 11:19',
    specimenType: 'Blood / Urine',
    status: 'REQUESTED',
    parameters: [
      { name: 'Primary Result Value', value: '', unit: 'Units', refRange: 'Normal Reference', abnormal: false }
    ],
    enteredBy: null,
    validatedBy: null,
    validatedAt: null
  });

  closeOverlay();
  if (state.isOffline) {
    enqueueOfflineOp('LAB_REQUEST_CREATED', 'M4 Laboratory Service', `Lab order ${testName} (${urgency}) for ${pat.firstName}`);
  } else {
    recordAudit('LAB_REQUEST_CREATED', 'LAB_REQUEST', reqId, 'SUCCESS');
    showToast('Lab Order Sent', `${testName} (${urgency}) added to Laboratory Worklist.`, 'success');
  }
  render();
}

function finalizeEncounter() {
  const enc = getActiveEncounter();
  if (enc.diagnoses.length === 0) {
    showToast('ICD-10 Diagnosis Required', 'Select at least one ICD-10 diagnosis code before finalizing encounter (SRS §8.4).', 'danger');
    return;
  }
  enc.status = 'FINALIZED';
  enc.finalizedAt = '2026-12-04 11:19';
  recordAudit('ENCOUNTER_FINALIZED', 'ENCOUNTER', enc.encounterId, 'SUCCESS');
  showToast('Encounter Finalized & Locked', 'Clinical record is now immutable (FR-CLN-09). Billing event dispatched.', 'success');
  render();
}

function unlockEncounterAdmin() {
  const enc = getActiveEncounter();
  if (state.currentRole !== 'ADMIN') {
    showToast('403 Forbidden', 'Only Admin may unlock a finalized encounter with audit reason (FR-CLN-09).', 'danger');
    return;
  }
  enc.status = 'OPEN';
  enc.finalizedAt = null;
  recordAudit('ENCOUNTER_UNLOCKED_BY_ADMIN', 'ENCOUNTER', enc.encounterId, 'SUCCESS');
  showToast('Encounter Unlocked (Audit Logged)', 'Record reopened for clinical addendum.', 'warning');
  render();
}

// --- M4: Laboratory Controller ---
async function progressLabRequest(labId) {
  const req = state.labRequests.find(r => r.labRequestId === labId);
  if (!req) return;
  if (req.status === 'REQUESTED') {
    await performApiMutation(`/lab-requests/${encodeURIComponent(labId)}/status`, {
      method: 'PUT',
      body: { status: 'SPECIMEN_RECEIVED' },
    }, 'Specimen received', `${req.testName} status was updated by Laboratory Service.`);
  } else if (req.status === 'SPECIMEN_RECEIVED' || req.status === 'IN_PROGRESS') {
    openLabResultModal(labId);
  }
}

function openLabResultModal(labId) {
  const req = state.labRequests.find(r => r.labRequestId === labId);
  if (!req) return;
  const canEdit = state.currentRole === 'LABORATORY' &&
    ['SPECIMEN_RECEIVED', 'IN_PROGRESS', 'RESULT_PENDING_VALIDATION'].includes(req.status);
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-2xl w-full border border-ccBorder shadow-2xl overflow-hidden">
        <div class="px-6 py-4 border-b border-ccBorder flex items-center justify-between bg-ccCanvas/40">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs font-bold text-ccPrimary">${req.labRequestId}</span>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${req.urgency === 'STAT' ? 'bg-red-100 text-red-800' : 'bg-sky-100 text-sky-800'}">${req.urgency}</span>
            </div>
            <h3 class="text-base font-bold text-ccInk mt-0.5">${req.testName}</h3>
            <p class="text-xs text-ccSlate">Patient: <strong>${req.patientName}</strong> (${req.clinicId}) · Ordered by ${req.doctorName}</p>
          </div>
          <button onclick="closeOverlay()" class="touch-target flex items-center justify-center text-ccSlate hover:text-ccInk">
            <span class="material-symbols-rounded">close</span>
          </button>
        </div>
        <form onsubmit="submitLabResults(event, '${req.labRequestId}')" class="p-6 space-y-4">
          <div class="overflow-x-auto border border-ccBorder rounded-xl">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-ccInk text-white text-xs">
                  <th class="py-2.5 px-3">Parameter</th>
                  <th class="py-2.5 px-3">Result Value *</th>
                  <th class="py-2.5 px-3">Unit</th>
                  <th class="py-2.5 px-3">Ref. Range</th>
                  <th class="py-2.5 px-3 text-center">Abnormal Flag</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-ccBorder text-sm">
                ${req.parameters.map((p, idx) => `
                  <tr>
                    <td class="py-2.5 px-3 font-medium text-ccInk">${p.name}</td>
                    <td class="py-2 px-3">
                      <input type="text" name="val_${idx}" value="${escapeHtml(p.value)}" placeholder="Enter result..." class="cc-input h-10 w-full text-sm" ${canEdit ? 'required' : 'disabled'} />
                    </td>
                    <td class="py-2.5 px-3 text-xs text-ccSlate">${p.unit}</td>
                    <td class="py-2.5 px-3 font-mono text-xs text-ccSlate">${p.refRange}</td>
                    <td class="py-2.5 px-3 text-center">
                      <input type="checkbox" name="abn_${idx}" ${p.abnormal ? 'checked' : ''} class="w-5 h-5 accent-red-600 cursor-pointer" ${canEdit ? '' : 'disabled'} />
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ${canEdit ? `<div class="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-center gap-2">
            <span class="material-symbols-rounded text-amber-700 text-lg">fact_check</span>
            <span>Per <strong>BR-LAB-01</strong>, only <strong>Validated</strong> results are released to the consulting Doctor and trigger real-time alerts.</span>
          </div>` : `<div class="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-700">This role or request status is read-only. Only Laboratory staff can submit or validate results.</div>`}
          <div class="flex flex-wrap justify-end gap-3 pt-2">
            <button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm font-medium">Cancel</button>
            ${canEdit ? `<button type="submit" name="actionMode" value="DRAFT" class="touch-target px-4 py-2 rounded-lg border border-ccPrimary text-ccPrimary text-sm font-semibold hover:bg-ccPrimarySubtle">Save Draft</button>
            <button type="submit" name="actionMode" value="VALIDATE" class="touch-target px-5 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold hover:bg-ccPrimaryHover flex items-center gap-2">
              <span class="material-symbols-rounded text-lg">verified</span> Validate & Release to Doctor
            </button>` : ''}
          </div>
        </form>
      </div>
    </div>
  `);
}

async function submitLabResults(e, labId) {
  e.preventDefault();
  const req = state.labRequests.find(r => r.labRequestId === labId);
  const mode = e.submitter ? e.submitter.value : 'VALIDATE';
  if (!req || !req.parameters[0]) return;

  const resultValue = e.currentTarget.elements.namedItem('val_0').value.trim();
  const outOfRangeAcknowledged = e.currentTarget.elements.namedItem('abn_0').checked;
  try {
    await window.__clinicCareApi.request(`/lab-requests/${encodeURIComponent(labId)}/result`, {
      method: 'PUT',
      body: { resultValue, outOfRangeAcknowledged },
    });
    if (mode === 'VALIDATE') {
      await window.__clinicCareApi.request(`/lab-requests/${encodeURIComponent(labId)}/validate`, {
        method: 'PUT',
      });
    }
    closeOverlay();
    showToast(mode === 'VALIDATE' ? 'Results validated' : 'Result saved',
      mode === 'VALIDATE' ? 'Laboratory Service validated and released the result.' : 'Laboratory Service saved the result for validation.',
      'success');
    await loadClinicCareData();
  } catch (error) {
    showToast('Laboratory operation failed', error.message || 'The API request failed.', 'danger');
  }
}

function openTestCatalogueModal(testId = '') {
  if (state.currentRole !== 'ADMIN') return;
  const test = state.testCatalogue.find(item => item.testId === testId);
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-xl w-full border border-ccBorder shadow-2xl">
        <div class="px-6 py-4 border-b border-ccBorder"><h3 class="font-bold text-ccInk">${test ? 'Update laboratory test' : 'Add laboratory test'}</h3></div>
        <form onsubmit="saveTestCatalogue(event, '${testId}')" class="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label class="block text-xs text-ccSlate">Test code *<input name="testCode" maxlength="20" pattern="[A-Za-z0-9_-]+" value="${escapeHtml(test?.testCode || '')}" class="cc-input w-full mt-1" required /></label>
          <label class="block text-xs text-ccSlate">Test name *<input name="testName" maxlength="200" value="${escapeHtml(test?.testName || '')}" class="cc-input w-full mt-1" required /></label>
          <label class="block text-xs text-ccSlate">Specimen type *<input name="specimenType" maxlength="100" value="${escapeHtml(test?.specimenType || '')}" class="cc-input w-full mt-1" required /></label>
          <label class="block text-xs text-ccSlate">Turnaround minutes<input name="turnaroundTimeMinutes" type="number" min="1" step="1" value="${test?.turnaroundTimeMinutes ?? ''}" class="cc-input w-full mt-1" /></label>
          <label class="block text-xs text-ccSlate">Reference range low<input name="referenceRangeLow" type="number" step="any" value="${test?.referenceRangeLow ?? ''}" class="cc-input w-full mt-1" /></label>
          <label class="block text-xs text-ccSlate">Reference range high<input name="referenceRangeHigh" type="number" step="any" value="${test?.referenceRangeHigh ?? ''}" class="cc-input w-full mt-1" /></label>
          <label class="block text-xs text-ccSlate">Reference range unit<input name="referenceRangeUnit" maxlength="50" value="${escapeHtml(test?.referenceRangeUnit || '')}" class="cc-input w-full mt-1" /></label>
          ${test ? `<label class="block text-xs text-ccSlate">Active status<select name="isActive" class="cc-input w-full mt-1"><option value="true" ${test.isActive ? 'selected' : ''}>Active</option><option value="false" ${!test.isActive ? 'selected' : ''}>Inactive</option></select></label>` : ''}
          <div class="sm:col-span-2 flex justify-end gap-2"><button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm">Cancel</button><button type="submit" class="touch-target px-4 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold">Save test</button></div>
        </form>
      </div>
    </div>
  `);
}

async function saveTestCatalogue(e, testId) {
  e.preventDefault();
  if (state.currentRole !== 'ADMIN') return;
  const form = e.currentTarget;
  const numberOrNull = value => value.trim() === '' ? null : Number(value);
  const turnaroundTimeMinutes = numberOrNull(form.turnaroundTimeMinutes.value);
  const referenceRangeLow = numberOrNull(form.referenceRangeLow.value);
  const referenceRangeHigh = numberOrNull(form.referenceRangeHigh.value);
  if (turnaroundTimeMinutes !== null && (!Number.isSafeInteger(turnaroundTimeMinutes) || turnaroundTimeMinutes < 1)) {
    showToast('Invalid turnaround time', 'Use a positive whole number of minutes.', 'danger');
    return;
  }
  if ((referenceRangeLow !== null && !Number.isFinite(referenceRangeLow)) ||
    (referenceRangeHigh !== null && !Number.isFinite(referenceRangeHigh)) ||
    ((referenceRangeLow !== null || referenceRangeHigh !== null) && !form.referenceRangeUnit.value.trim())) {
    showToast('Invalid reference range', 'Use numeric bounds and provide a unit when either bound is set.', 'danger');
    return;
  }
  const body = {
    testCode: form.testCode.value.trim(),
    testName: form.testName.value.trim(),
    specimenType: form.specimenType.value.trim(),
    turnaroundTimeMinutes,
    referenceRangeLow,
    referenceRangeHigh,
    referenceRangeUnit: form.referenceRangeUnit.value.trim() || null,
  };
  if (testId) body.isActive = form.isActive.value === 'true';
  const path = testId ? `/test-catalogue/${encodeURIComponent(testId)}` : '/test-catalogue';
  await performApiMutation(path, { method: testId ? 'PUT' : 'POST', body },
    testId ? 'Laboratory test updated' : 'Laboratory test created',
    'Laboratory Service persisted the catalogue change.');
}

async function deactivateTestCatalogue(testId) {
  if (state.currentRole !== 'ADMIN') return;
  await performApiMutation(`/test-catalogue/${encodeURIComponent(testId)}/deactivate`, {
    method: 'PUT',
  }, 'Laboratory test deactivated', 'The test is no longer available for new orders; history is retained.');
}

// --- M5: Pharmacy Dispensing & Unit Stock Controller ---
function updateDispenseQty(rxId, itemIdx, val) {
  const rx = state.prescriptions.find(r => r.prescriptionId === rxId);
  if (!rx) return;
  const item = rx.items[itemIdx];
  const med = state.medicines.find(m => m.drugId === item.drugId);
  const parsed = Math.max(0, Math.min(parseInt(val, 10) || 0, item.prescribedQty, med ? med.stockQty : 0));
  item.dispenseQty = parsed;
  render();
}

async function dispensePrescription(rxId) {
  const rx = state.prescriptions.find(r => r.prescriptionId === rxId);
  if (state.currentRole !== 'PHARMACY' || !rx || !['PENDING', 'PARTIALLY_DISPENSED'].includes(rx.status)) return;
  if (!rx.items.length || rx.items.some(item => !Number.isSafeInteger(item.prescribedQty) || item.prescribedQty <= 0)) {
    showToast('Prescription quantity unavailable', 'The prescription API does not provide a prescribed quantity, so dispensing safely cannot be completed.', 'danger');
    return;
  }
  const items = rx.items.filter(item => item.dispenseQty > 0).map(item => ({
    drugId: item.drugId,
    quantityDispensed: item.dispenseQty,
    batchNumber: state.medicines.find(medicine => medicine.drugId === item.drugId)?.batchNo || undefined,
  }));
  if (!items.length) {
    showToast('No quantity selected', 'Enter a positive dispense quantity for at least one prescription item.', 'danger');
    return;
  }
  await performApiMutation(`/prescriptions/${encodeURIComponent(rxId)}/dispense`, {
    method: 'POST',
    body: { items },
  }, 'Dispensing recorded', 'Pharmacy Service recorded the dispense and updated stock.');
}

function openReceiveStockDrawer(drugId) {
  const med = state.medicines.find(m => m.drugId === drugId) || state.medicines[0];
  if (!med) {
    showToast('No formulary drugs available', 'Create or load a drug record before receiving stock.', 'danger');
    return;
  }
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/40 backdrop-blur-xs z-[1500] flex justify-end">
      <div class="bg-white w-full max-w-md h-full shadow-2xl border-l border-ccBorder flex flex-col">
        <div class="px-6 py-4 border-b border-ccBorder flex items-center justify-between bg-ccCanvas/40">
          <div>
            <h3 class="text-base font-bold text-ccInk">Receive Medicine Stock Batch</h3>
            <p class="text-xs text-ccSlate">${med.brandName} · stock is entered in ${med.dispensingUnit || 'inventory'} units</p>
          </div>
          <button onclick="closeOverlay()" class="touch-target flex items-center justify-center text-ccSlate hover:text-ccInk">
            <span class="material-symbols-rounded">close</span>
          </button>
        </div>
        <form onsubmit="submitReceiveStock(event, '${med.drugId}')" class="p-6 space-y-4">
          <div class="p-3.5 rounded-xl bg-ccPrimarySubtle/60 border border-ccGlow text-xs text-ccInk">
            Current Unit Stock: <strong>${med.stockQty} ${med.dispensingUnit}s</strong> · Low-Stock Threshold: <strong>${med.minThreshold}</strong>
          </div>
          <div>
            <label class="block text-xs font-medium text-ccSlate mb-1.5">Quantity received (${med.dispensingUnit || 'units'}) *</label>
            <input type="number" name="quantity" min="1" step="1" class="cc-input w-full" required />
          </div>
          <div>
            <label class="block text-xs font-medium text-ccSlate mb-1.5">Manufacturer Batch Number *</label>
            <input type="text" name="batchNo" maxlength="100" class="cc-input w-full font-mono" />
          </div>
          <div class="flex justify-end gap-3 pt-4 border-t border-ccBorder">
            <button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm font-medium">Cancel</button>
            <button type="submit" class="touch-target px-5 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold hover:bg-ccPrimaryHover">Add to Unit Stock</button>
          </div>
        </form>
      </div>
    </div>
  `);
}

async function submitReceiveStock(e, drugId) {
  e.preventDefault();
  if (!['PHARMACY', 'ADMIN'].includes(state.currentRole)) return;
  const form = e.currentTarget;
  const quantity = Number(form.quantity.value);
  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    showToast('Invalid quantity', 'Enter a positive whole-number stock quantity.', 'danger');
    return;
  }
  await performApiMutation('/inventory/receive', {
    method: 'POST',
    body: { drugId, quantity, reason: 'Stock receipt', batchNumber: form.batchNo.value.trim() || null },
  }, 'Stock receipt saved', 'Pharmacy Service updated the inventory balance.');
}

function openStockAdjustmentModal(drugId) {
  const medicine = state.medicines.find(item => item.drugId === drugId);
  if (!medicine || !['PHARMACY', 'ADMIN'].includes(state.currentRole)) return;
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full border border-ccBorder shadow-2xl">
        <div class="px-6 py-4 border-b border-ccBorder"><h3 class="font-bold text-ccInk">Record Stock Adjustment</h3><p class="text-xs text-ccSlate mt-1">${escapeHtml(medicine.brandName)} · current balance ${medicine.stockQty}</p></div>
        <form onsubmit="submitStockAdjustment(event, '${drugId}')" class="p-6 space-y-3">
          <label class="block text-xs text-ccSlate">Movement type<select name="movementType" class="cc-input w-full mt-1"><option value="ADJUSTED">ADJUSTED (correction)</option><option value="EXPIRED">EXPIRED (write-off)</option><option value="DAMAGED">DAMAGED (write-off)</option></select></label>
          <label class="block text-xs text-ccSlate">Signed quantity *<input name="quantity" type="number" step="1" class="cc-input w-full mt-1" required /><span class="text-[11px]">Use negative quantities for expiry/damage; the balance cannot become negative.</span></label>
          <label class="block text-xs text-ccSlate">Reason *<textarea name="reason" maxlength="500" required class="cc-textarea w-full mt-1"></textarea></label>
          <label class="block text-xs text-ccSlate">Batch number (optional)<input name="batchNumber" maxlength="100" value="${escapeHtml(medicine.batchNo || '')}" class="cc-input w-full mt-1" /></label>
          <div class="flex justify-end gap-2"><button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm">Cancel</button><button type="submit" class="touch-target px-4 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold">Record Movement</button></div>
        </form>
      </div>
    </div>
  `);
}

async function loadInventoryMovements() {
  if (!['PHARMACY', 'ADMIN'].includes(state.currentRole) || !state.selectedMovementDrugId) return;
  try {
    const data = await window.__clinicCareApi.request(
      `/inventory/${encodeURIComponent(state.selectedMovementDrugId)}/movements?page=1&pageSize=100`,
    );
    const medicine = state.medicines.find(item => item.drugId === state.selectedMovementDrugId);
    state.inventoryMovements = resourceItems(data, 'items', 'movements').map(movement => ({
      ...movement,
      drugName: medicine?.brandName || movement.drugId,
    }));
    render();
  } catch (error) {
    showToast('Movement history failed to load', error.message || 'Pharmacy Service rejected the request.', 'danger');
  }
}

async function submitStockAdjustment(e, drugId) {
  e.preventDefault();
  if (!['PHARMACY', 'ADMIN'].includes(state.currentRole)) return;
  const medicine = state.medicines.find(item => item.drugId === drugId);
  const movementType = e.target.movementType.value;
  const quantity = Number(e.target.quantity.value);
  const reason = e.target.reason.value.trim();
  if (!medicine || !Number.isSafeInteger(quantity) || quantity === 0 || !reason ||
    (['EXPIRED', 'DAMAGED'].includes(movementType) && quantity > 0) ||
    medicine.stockQty + quantity < 0) {
    showToast('Invalid Stock Movement', 'Use a non-zero integer, negative write-off quantity, reason, and a non-negative resulting balance.', 'danger');
    return;
  }
  await performApiMutation('/inventory/adjust', {
    method: 'POST',
    body: { drugId, movementType, quantity, reason, batchNumber: e.target.batchNumber.value.trim() || null },
  }, 'Stock movement recorded', 'Pharmacy Service updated inventory and recorded the movement.');
}

function openDrugModal(drugId = '') {
  if (state.currentRole !== 'ADMIN') return;
  const medicine = state.medicines.find(item => item.drugId === drugId);
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-lg w-full border border-ccBorder shadow-2xl">
        <div class="px-6 py-4 border-b border-ccBorder"><h3 class="font-bold text-ccInk">${medicine ? 'Update Formulary Entry' : 'Add Formulary Drug'}</h3><p class="text-xs text-ccSlate mt-1">Pharmacy catalogue management is Admin-only.</p></div>
        <form onsubmit="saveDrug(event, '${drugId}')" class="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${medicine ? '' : `<label class="block text-xs text-ccSlate">Generic drug name *<input name="genericName" maxlength="200" class="cc-input w-full mt-1" required /></label>`}
          <label class="block text-xs text-ccSlate">Brand name *<input name="brandName" maxlength="150" value="${escapeHtml(medicine?.brandName || '')}" class="cc-input w-full mt-1" required /></label>
          ${medicine ? '' : `<label class="block text-xs text-ccSlate">Unit *<input name="dispensingUnit" maxlength="50" placeholder="tablet, capsule, vial" class="cc-input w-full mt-1" required /></label><label class="block text-xs text-ccSlate">Category *<input name="category" maxlength="100" class="cc-input w-full mt-1" required /></label><label class="block text-xs text-ccSlate">Dosage forms *<input name="dosageForms" maxlength="200" placeholder="tablet, capsule" class="cc-input w-full mt-1" required /></label><label class="flex items-center gap-2 text-xs text-ccSlate mt-5"><input type="checkbox" name="isControlledSubstance" /> Controlled substance</label>`}
          <label class="block text-xs text-ccSlate">Minimum stock level *<input name="minThreshold" type="number" min="0" step="1" value="${medicine?.minThreshold ?? 0}" class="cc-input w-full mt-1" required /></label>
          ${medicine ? `<label class="block text-xs text-ccSlate">Active status<select name="isActive" class="cc-input w-full mt-1"><option value="true" ${medicine.isActive !== false ? 'selected' : ''}>Active</option><option value="false" ${medicine.isActive === false ? 'selected' : ''}>Inactive</option></select></label>` : ''}
          <div class="sm:col-span-2 flex justify-end gap-2"><button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm">Cancel</button><button type="submit" class="touch-target px-4 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold">Save Drug</button></div>
        </form>
      </div>
    </div>
  `);
}

async function saveDrug(e, drugId) {
  e.preventDefault();
  if (state.currentRole !== 'ADMIN') return;
  const form = e.target;
  const medicine = state.medicines.find(item => item.drugId === drugId);
  const minThreshold = Number(form.minThreshold.value);
  if (!Number.isSafeInteger(minThreshold) || minThreshold < 0 || !form.brandName.value.trim()) {
    showToast('Invalid Formulary Entry', 'Enter a brand name and non-negative integer stock threshold.', 'danger');
    return;
  }
  const body = medicine
    ? { brandName: form.brandName.value.trim(), minimumStockLevel: minThreshold, isActive: form.isActive.value === 'true' }
    : {
      drugName: form.genericName.value.trim(),
      brandName: form.brandName.value.trim(),
      unit: form.dispensingUnit.value.trim(),
      category: form.category.value.trim(),
      dosageForms: form.dosageForms.value.trim(),
      isControlledSubstance: form.isControlledSubstance.checked,
      minimumStockLevel: minThreshold,
    };
  await performApiMutation(medicine ? `/drugs/${encodeURIComponent(drugId)}` : '/drugs', {
    method: medicine ? 'PATCH' : 'POST',
    body,
  }, 'Formulary saved', 'Pharmacy Service persisted the drug record.');
}

async function cancelPrescription(rxId, reason) {
  const prescription = state.prescriptions.find(item => item.prescriptionId === rxId);
  if (!prescription || !['PENDING', 'PARTIALLY_DISPENSED'].includes(prescription.status) ||
    !['PHARMACY', 'ADMIN'].includes(state.currentRole)) return;
  if (prescription.status === 'PARTIALLY_DISPENSED') {
    showToast('Cancellation Unavailable', 'Partially dispensed prescriptions cannot be cancelled by the current service policy.', 'danger');
    return;
  }
  await performApiMutation(`/prescriptions/${encodeURIComponent(rxId)}/cancel`, {
    method: 'POST',
    body: { reason },
  }, 'Prescription cancelled', 'Pharmacy Service recorded the cancellation.');
}

function openCancelPrescriptionModal(rxId) {
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full border border-ccBorder shadow-2xl">
        <div class="px-6 py-4 border-b border-ccBorder"><h3 class="font-bold text-ccInk">Cancel Prescription</h3></div>
        <form onsubmit="event.preventDefault(); cancelPrescription('${rxId}', this.reason.value.trim())" class="p-6 space-y-3">
          <label class="block text-xs text-ccSlate">Reason *<textarea name="reason" maxlength="500" required class="cc-textarea w-full mt-1"></textarea></label>
          <div class="flex justify-end gap-2"><button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm">Keep Prescription</button><button type="submit" class="touch-target px-4 py-2 rounded-lg bg-red-700 text-white text-sm font-semibold">Cancel</button></div>
        </form>
      </div>
    </div>
  `);
}

// --- M6: Billing & Mobile Money Payment Controller ---
function getInvoiceTotals(inv) {
  const subtotal = (inv?.items || []).reduce((sum, item) => sum + item.total, 0);
  const total = Number.isFinite(inv?.total) ? inv.total : Math.max(0, subtotal - (inv?.discount || 0));
  const balance = Math.max(0, total - (inv?.amountPaid || 0));
  return { subtotal, total, balance };
}

async function processBillingPayment(e, invoiceId) {
  e.preventDefault();
  const inv = state.invoices.find(i => i.invoiceId === invoiceId);
  if (!inv) return;
  const form = e.currentTarget;
  const method = form.paymentMethod.value;
  const amount = Number(form.amount.value);
  const externalRef = form.elements.namedItem('externalRef')?.value.trim() || '';
  const idempotencyKey = form.idempotencyKey.value;
  const { balance } = getInvoiceTotals(inv);

  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > balance) {
    showToast('Invalid Amount', `Enter a positive whole-XAF amount no greater than the outstanding ${formatXAF(balance)}.`, 'danger');
    return;
  }

  if ((method === 'MTN_MOMO' || method === 'ORANGE_MONEY') && !externalRef) {
    showToast('Provider Reference Required', 'Enter the completed provider transaction reference; this demo cannot initiate a hosted checkout.', 'danger');
    return;
  }

  try {
    const result = await window.__clinicCareApi.request(`/billing/invoices/${encodeURIComponent(invoiceId)}/payments`, {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: {
        amountXaf: amount,
        paymentMethod: method,
        ...(externalRef ? { externalRef } : {}),
      },
    });
    await loadClinicCareData();
    showToast(result.idempotentReplay ? 'Payment already recorded' : 'Payment recorded',
      `${formatXAF(Number(result.payment?.amountXaf || amount))} recorded via ${method}. Receipt ${result.payment?.receiptNumber || 'available'}.`,
      'success');
    if (result.payment?.paymentId) openReceiptModal(result.payment.paymentId);
  } catch (error) {
    showToast('Payment failed', error.message || 'Billing Service rejected the payment request.', 'danger');
  }
}

function openReceiptModal(txnId) {
  const txn = state.payments.find(p => p.transactionId === txnId) || state.payments[0];
  if (!txn) {
    showToast('Receipt unavailable', 'No confirmed payment receipt is loaded.', 'danger');
    return;
  }
  const inv = state.invoices.find(i => i.invoiceId === txn.invoiceId);
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full border border-ccBorder shadow-2xl overflow-hidden">
        <div class="px-6 py-4 border-b border-ccBorder flex items-center justify-between bg-emerald-50">
          <div class="flex items-center gap-2 text-emerald-800">
            <span class="material-symbols-rounded icon-filled">verified</span>
            <span class="font-bold text-sm">Official Payment Receipt (FR-BIL-05)</span>
          </div>
          <button onclick="closeOverlay()" class="text-ccSlate hover:text-ccInk"><span class="material-symbols-rounded">close</span></button>
        </div>
        <div class="p-6 space-y-3 text-sm">
          <div class="text-center border-b border-dashed border-ccBorder pb-3">
            <div class="font-bold text-base text-ccInk">SANTÉ PLUS POLYCLINIC</div>
            <div class="text-xs text-ccSlate">Bamenda, North West Region · Tel: +237 233 36 14 20</div>
            <div class="font-mono text-xs font-bold text-ccPrimary mt-1">${escapeHtml(txn.receiptNumber)} · ${escapeHtml(txn.timestamp)}</div>
          </div>
          <div class="flex justify-between text-xs">
            <span class="text-ccSlate">Patient:</span>
            <span class="font-semibold text-ccInk">${escapeHtml(txn.patientName)}</span>
          </div>
          <div class="flex justify-between text-xs">
            <span class="text-ccSlate">Invoice Ref:</span>
            <span class="font-mono font-semibold text-ccInk">${escapeHtml(txn.invoiceId)}</span>
          </div>
          <div class="flex justify-between text-xs">
            <span class="text-ccSlate">Method & Ref:</span>
            <span class="font-mono font-semibold text-ccInk">${escapeHtml(txn.method)} (${escapeHtml(txn.externalRef || '—')})</span>
          </div>
          <div class="border-t border-b border-ccBorder py-2.5 space-y-1.5">
            ${(inv?.items || []).map(it => `
              <div class="flex justify-between text-xs">
                <span class="text-ccInk">${escapeHtml(it.description)}</span>
                <span class="font-mono">${formatXAF(it.total)}</span>
              </div>
            `).join('')}
          </div>
          <div class="flex justify-between items-center pt-1">
            <span class="font-bold text-ccInk">Amount Paid</span>
            <span class="font-mono text-lg font-bold text-emerald-700">${formatXAF(txn.amount)}</span>
          </div>
          <div class="text-[11px] text-ccSlate text-center pt-2">
            Cashier ID: ${escapeHtml(txn.cashier || 'Unavailable')} · Idempotency key is not returned by Billing Service
          </div>
          <div class="flex justify-end gap-3 pt-3">
            <button onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm font-medium">Close</button>
            <button onclick="window.print()" class="touch-target px-4 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold flex items-center gap-2">
              <span class="material-symbols-rounded text-lg">print</span> Print Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  `);
}

function openTariffModal(serviceCode = '') {
  if (state.currentRole !== 'ADMIN') return;
  const tariff = state.tariffs.find(item => item.serviceCode === serviceCode);
  if (!tariff) {
    showToast('Tariff creation unavailable', 'Billing Service documents tariff updates, but does not expose a tariff-create endpoint.', 'info');
    return;
  }
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-lg w-full border border-ccBorder shadow-2xl overflow-hidden">
        <div class="px-6 py-4 border-b border-ccBorder">
          <h3 class="text-base font-bold text-ccInk">Update Service Tariff</h3>
          <p class="text-xs text-ccSlate mt-1">Price and active status changes are audited by Billing Service.</p>
        </div>
        <form onsubmit="saveTariff(event, '${serviceCode}')" class="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="sm:col-span-2"><label class="block text-xs font-medium text-ccSlate">Service code</label><input class="cc-input w-full mt-1" value="${escapeHtml(tariff.serviceCode)}" disabled /></div>
          <label class="block text-xs font-medium text-ccSlate">Unit price (XAF) *<input name="unitPriceXaf" type="number" min="0" step="1" class="cc-input w-full mt-1 font-mono" value="${tariff?.unitPriceXaf ?? ''}" required /></label>
          <label class="block text-xs font-medium text-ccSlate">Active status<select name="isActive" class="cc-input w-full mt-1"><option value="true" ${tariff.isActive ? 'selected' : ''}>Active</option><option value="false" ${!tariff.isActive ? 'selected' : ''}>Inactive</option></select></label>
          <label class="sm:col-span-2 block text-xs font-medium text-ccSlate">Audit reason *<input name="reason" maxlength="250" class="cc-input w-full mt-1" required /></label>
          <div class="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm">Cancel</button>
            <button type="submit" class="touch-target px-4 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold">Save Tariff</button>
          </div>
        </form>
      </div>
    </div>
  `);
}

async function saveTariff(e, originalServiceCode) {
  e.preventDefault();
  const form = e.target;
  const serviceCode = originalServiceCode;
  const unitPriceXaf = Number(form.unitPriceXaf.value);
  if (!serviceCode || !Number.isSafeInteger(unitPriceXaf) || unitPriceXaf < 0) {
    showToast('Invalid Tariff', 'Enter a non-negative integer XAF price for an existing tariff.', 'danger');
    return;
  }
  if (!form.reason.value.trim()) {
    showToast('Audit Reason Required', 'Explain why this tariff is being changed.', 'danger');
    return;
  }
  await performApiMutation(`/billing/tariffs/${encodeURIComponent(serviceCode)}`, {
    method: 'PATCH',
    headers: { 'Idempotency-Key': generateUUID() },
    body: {
      unitPriceXaf: String(unitPriceXaf),
      isActive: form.isActive.value === 'true',
      reason: form.reason.value.trim(),
    },
  }, 'Tariff updated', 'Billing Service saved the audited tariff change.');
}

async function addTariffLineToInvoice(e, invoiceId) {
  e.preventDefault();
  const invoice = state.invoices.find(item => item.invoiceId === invoiceId);
  const tariff = state.tariffs.find(item => item.serviceCode === e.target.serviceCode.value && item.isActive);
  const quantity = Number(e.target.quantity.value);
  if (!invoice || invoice.status !== 'UNPAID' || invoice.amountPaid !== 0) {
    showToast('Invoice Locked', 'Billing Service locks line items after the first payment.', 'danger');
    return;
  }
  if (!tariff || !Number.isSafeInteger(quantity) || quantity < 1) {
    showToast('Invalid Invoice Item', 'Choose an active tariff and a positive whole-number quantity.', 'danger');
    return;
  }
  await performApiMutation(`/billing/invoices/${encodeURIComponent(invoiceId)}/items`, {
    method: 'POST',
    headers: { 'Idempotency-Key': generateUUID() },
    body: { serviceCode: tariff.serviceCode, quantity },
  }, 'Invoice item added', 'Billing Service applied the server-side tariff price.');
}

// --- M7: Maternity & ANC Controller ---
async function loadMaternityPatientFromForm(e) {
  e.preventDefault();
  const patientId = e.currentTarget.patientId.value;
  if (!patientId) return;
  await loadMaternityPatient(patientId);
}

async function submitAncVisit(e) {
  e.preventDefault();
  if (!['DOCTOR', 'NURSE'].includes(state.currentRole)) {
    showToast('403 Access Denied', 'Maternity Service writes are limited to Doctor and Nurse roles.', 'danger');
    return;
  }
  const anc = state.ancEnrollments.find(a => a.ancId === state.selectedAncId);
  if (!anc) {
    showToast('Pregnancy Required', 'Load a Patient Service record and select an existing pregnancy before recording a visit.', 'warning');
    return;
  }
  const form = e.currentTarget;
  const riskFlag = form.riskFlag.checked;
  const riskDesc = form.riskDescription.value.trim();
  const overrideReason = form.overrideReason.value.trim();
  if (riskFlag && !riskDesc) {
    showToast('Risk Description Required (FR-ANC-06)', 'Please describe the clinical risk condition before saving.', 'danger');
    return;
  }
  const confirmEarlyVisit = form.confirmEarlyVisit.checked;
  if (confirmEarlyVisit && !overrideReason) {
    showToast('Override Reason Required', 'Explain why this early ANC visit is being confirmed.', 'danger');
    return;
  }
  const observations = {};
  const numericObservationFields = [
    ['weightKg', form.weight.value],
    ['fundalHeightCm', form.fundalHeight.value],
    ['foetalHeartRateBpm', form.fhr.value],
    ['haemoglobin', form.hb.value],
  ];
  for (const [field, value] of numericObservationFields) {
    if (value !== '') observations[field] = Number(value);
  }
  const textObservationFields = [
    ['bloodPressure', form.bp.value],
    ['presentation', form.presentation.value],
    ['urineProtein', form.urineProtein.value],
  ];
  for (const [field, value] of textObservationFields) {
    if (value.trim()) observations[field] = value.trim();
  }
  const body = {
    visitNumber: anc.visits.length + 1,
    visitDate: new Date().toISOString(),
    gestationalAgeWeeks: Number(form.gaWeeks.value),
    observations,
    riskFlag,
  };
  if (riskFlag) body.riskDescription = riskDesc;
  if (form.notes.value.trim()) body.clinicalNotes = form.notes.value.trim();
  if (form.nextVisitDate.value) body.nextVisitDate = form.nextVisitDate.value;
  if (confirmEarlyVisit) {
    body.confirmEarlyVisit = true;
    body.overrideReason = overrideReason;
  }
  const idempotencyKey = form.dataset.idempotencyKey || generateUUID();
  form.dataset.idempotencyKey = idempotencyKey;
  try {
    await window.__clinicCareApi.request(
      `/maternity/pregnancies/${encodeURIComponent(anc.ancId)}/visits`,
      { method: 'POST', headers: { 'Idempotency-Key': idempotencyKey }, body },
    );
    delete form.dataset.idempotencyKey;
    showToast('ANC visit recorded', 'Maternity Service saved the visit to its database.', 'success');
    state.maternityTab = 'registry';
    await loadMaternityPatient(anc.patientId);
  } catch (error) {
    showToast('Maternity Service rejected the visit', error.message || 'The visit was not saved.', 'danger');
  }
}

async function submitAncEnrollment(e) {
  e.preventDefault();
  if (!['DOCTOR', 'NURSE'].includes(state.currentRole)) {
    showToast('403 Access Denied', 'Maternity Service writes are limited to Doctor and Nurse roles.', 'danger');
    return;
  }
  const form = e.currentTarget;
  const patientId = form.patientId.value;
  const patient = state.patients.find(item => item.patientId === patientId);
  const lmpDate = form.lmpDate.value;
  const gravidity = Number(form.gravidity.value);
  const parity = Number(form.parity.value);
  const calculateEdd = form.calculateEdd.checked;
  const enteredEdd = form.eddDate.value;
  if (!patient || patient.sex !== 'FEMALE' || patient.status !== 'ACTIVE') {
    showToast('Patient Not Eligible', 'Choose an active registered patient eligible for ANC.', 'danger');
    return;
  }
  const today = new Date().toISOString().slice(0, 10);
  if (!lmpDate || lmpDate >= today || !Number.isInteger(gravidity) || gravidity < 1 ||
    !Number.isInteger(parity) || parity < 0 || (!calculateEdd && !enteredEdd) || (calculateEdd && enteredEdd)) {
    showToast('Invalid Enrollment', 'Provide a past LMP, valid gravidity/parity, and either an EDD or the explicit LMP + 280-day calculation.', 'danger');
    return;
  }
  if (!calculateEdd && enteredEdd <= lmpDate) {
    showToast('Invalid EDD', 'The estimated due date must follow the LMP.', 'danger');
    return;
  }
  const body = {
    patientId,
    lmpDate,
    gravidity,
    parity,
  };
  if (patient.bloodGroup) body.bloodGroup = patient.bloodGroup;
  if (calculateEdd) body.calculateEdd = true;
  else body.eddDate = enteredEdd;
  const idempotencyKey = form.dataset.idempotencyKey || generateUUID();
  form.dataset.idempotencyKey = idempotencyKey;
  try {
    const pregnancy = await window.__clinicCareApi.request('/maternity/pregnancies', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body,
    });
    delete form.dataset.idempotencyKey;
    showToast('Pregnancy enrolled', `Maternity Service saved episode ${pregnancy.pregnancyId}.`, 'success');
    state.maternityTab = 'registry';
    await loadMaternityPatient(patientId);
  } catch (error) {
    showToast('Maternity Service rejected the enrollment', error.message || 'The pregnancy was not saved.', 'danger');
  }
}

// --- M9 & M11: Admin User Unlock & Sync Conflict Resolution ---
function openIdentityUserModal(userId = '') {
  if (state.currentRole !== 'ADMIN') return;
  const user = state.users.find(item => item.userId === userId);
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-lg w-full border border-ccBorder shadow-2xl">
        <div class="px-6 py-4 border-b border-ccBorder"><h3 class="font-bold text-ccInk">${user ? 'Update Staff User' : 'Create Staff User'}</h3><p class="text-xs text-ccSlate mt-1">Identity Service manages accounts and returns a one-time temporary password for new users.</p></div>
        <form onsubmit="saveIdentityUser(event, '${userId}')" class="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label class="block text-xs text-ccSlate sm:col-span-2">Full name *<input name="fullName" maxlength="160" value="${escapeHtml(user?.fullName || '')}" class="cc-input w-full mt-1" required /></label>
          <label class="block text-xs text-ccSlate">Email *<input name="email" type="email" maxlength="254" value="${escapeHtml(user?.email || '')}" class="cc-input w-full mt-1" required /></label>
          ${user ? `<label class="block text-xs text-ccSlate">Username<input value="${escapeHtml(user.username)}" class="cc-input w-full mt-1" disabled /></label>` : `<label class="block text-xs text-ccSlate">Username *<input name="username" minlength="4" maxlength="50" pattern="[a-zA-Z0-9_]+" autocomplete="off" class="cc-input w-full mt-1" required /></label>`}
          <label class="block text-xs text-ccSlate">Role *<select name="role" class="cc-input w-full mt-1">${['ADMIN', 'DOCTOR', 'NURSE', 'CASHIER', 'LABORATORY', 'PHARMACY'].map(role => `<option value="${role}" ${role === (user?.role || 'NURSE') ? 'selected' : ''}>${role}</option>`).join('')}</select></label>
          ${user ? `<label class="block text-xs text-ccSlate">Account status<select name="isActive" class="cc-input w-full mt-1"><option value="true" ${user.isActive !== false ? 'selected' : ''}>Active</option><option value="false" ${user.isActive === false ? 'selected' : ''}>Inactive</option></select></label>` : ''}
          <div class="sm:col-span-2 flex justify-end gap-2"><button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm">Cancel</button><button type="submit" class="touch-target px-4 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold">Save User</button></div>
        </form>
      </div>
    </div>
  `);
}

async function saveIdentityUser(e, userId) {
  e.preventDefault();
  if (state.currentRole !== 'ADMIN') return;
  const form = e.target;
  const fullName = form.fullName.value.trim();
  const email = form.email.value.trim().toLowerCase();
  const role = form.role.value;
  if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    state.users.some(user => user.email?.toLowerCase() === email && user.userId !== userId)) {
    showToast('Invalid User Details', 'Enter a valid unique email address and full name.', 'danger');
    return;
  }
  const user = state.users.find(item => item.userId === userId);
  if (user) {
    const isActive = form.isActive.value === 'true';
    const wouldRemoveAdmin = user.role === 'ADMIN' && (!isActive || role !== 'ADMIN') && user.isActive !== false;
    if (wouldRemoveAdmin && state.users.filter(item => item.role === 'ADMIN' && item.isActive !== false).length <= 1) {
      showToast('Last Admin Protected', 'At least one active Admin must remain.', 'danger');
      return;
    }
    user.fullName = fullName;
    user.email = email;
    user.role = role;
    user.isActive = isActive;
    recordAudit('IDENTITY_USER_UPDATED', 'USER', userId, 'SUCCESS');
  } else {
    const username = form.username.value.trim().toLowerCase();
    if (!/^[a-z0-9_]{4,50}$/.test(username)) {
      showToast('Invalid Username', 'Use 4–50 lowercase letters, numbers, or underscores.', 'danger');
      return;
    }
    try {
      const result = await window.__clinicCareApi.request('/users', {
        method: 'POST',
        body: { username, fullName, email, role },
      });
      closeOverlay();
      await loadClinicCareData();
      if (result.temporaryPassword) {
        openOverlay(`<div class="fixed inset-0 bg-ccInk/50 z-[1500] flex items-center justify-center p-4"><div class="bg-white rounded-2xl max-w-md w-full p-6 space-y-3"><h3 class="font-bold text-ccInk">One-time temporary password</h3><p class="text-sm text-ccSlate">Share this securely with the new staff member. It is shown once and must be changed at first sign-in.</p><code class="block p-3 rounded-lg bg-ccCanvas font-mono text-lg break-all">${escapeHtml(result.temporaryPassword)}</code><button onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold">Close</button></div></div>`);
      } else {
        showToast('User created', 'Identity Service created the account.', 'success');
      }
    } catch (error) {
      showToast('User creation failed', error.message || 'Identity Service rejected the request.', 'danger');
    }
    return;
  }
  try {
    await window.__clinicCareApi.request(`/users/${encodeURIComponent(userId)}`, {
      method: 'PUT',
      body: { fullName, email, role, isActive: form.isActive.value === 'true' },
    });
    closeOverlay();
    showToast('User updated', 'Identity Service saved the account changes.', 'success');
    await loadClinicCareData();
  } catch (error) {
    showToast('User update failed', error.message || 'Identity Service rejected the request.', 'danger');
  }
}

function openUnlockUserModal(userId) {
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full border border-ccBorder shadow-2xl">
        <div class="px-6 py-4 border-b border-ccBorder"><h3 class="font-bold text-ccInk">Unlock Staff Account</h3></div>
        <form onsubmit="event.preventDefault(); unlockUserAccount('${userId}', this.reason.value.trim())" class="p-6 space-y-3">
          <label class="block text-xs text-ccSlate">Reason *<textarea name="reason" maxlength="250" required class="cc-textarea w-full mt-1"></textarea></label>
          <div class="flex justify-end gap-2"><button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm">Cancel</button><button type="submit" class="touch-target px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-semibold">Unlock</button></div>
        </form>
      </div>
    </div>
  `);
}

async function unlockUserAccount(userId, reason = '') {
  if (state.currentRole !== 'ADMIN' || !reason) return;
  const u = state.users.find(x => x.userId === userId);
  if (!u) return;
  await performApiMutation(`/users/${encodeURIComponent(userId)}/unlock`, {
    method: 'POST',
    body: { reason },
  }, 'Account unlocked', `${u.username} can now sign in. Identity Service recorded the reason.`);
}

async function resetIdentityPassword(userId) {
  if (state.currentRole !== 'ADMIN') return;
  const user = state.users.find(item => item.userId === userId);
  if (!user) return;
  try {
    const result = await window.__clinicCareApi.request(`/users/${encodeURIComponent(userId)}/reset-password`, {
      method: 'POST',
      body: {},
    });
    if (!result.temporaryPassword) throw new Error('Identity Service did not return the one-time password.');
    await loadClinicCareData();
    openOverlay(`<div class="fixed inset-0 bg-ccInk/50 z-[1500] flex items-center justify-center p-4"><div class="bg-white rounded-2xl max-w-md w-full p-6 space-y-3"><h3 class="font-bold text-ccInk">One-time temporary password</h3><p class="text-sm text-ccSlate">Share this securely with ${escapeHtml(user.username)}. It is shown once and must be changed at next sign-in.</p><code class="block p-3 rounded-lg bg-ccCanvas font-mono text-lg break-all">${escapeHtml(result.temporaryPassword)}</code><button onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold">Close</button></div></div>`);
  } catch (error) {
    showToast('Password reset failed', error.message || 'Identity Service rejected the request.', 'danger');
  }
}

async function resetIdentityMfa(userId) {
  if (state.currentRole !== 'ADMIN') return;
  const user = state.users.find(item => item.userId === userId);
  if (!user || !user.mfaEnabled) return;
  await performApiMutation(`/users/${encodeURIComponent(userId)}/reset-mfa`, {
    method: 'POST',
    body: {},
  }, 'MFA enrollment reset', 'Identity Service revoked the user sessions and requires MFA enrollment again.');
}

async function exportIdentityAuditCsv() {
  if (state.currentRole !== 'ADMIN') {
    showToast('403 Access Denied', 'Identity Service audit export is Admin-only.', 'danger');
    return;
  }
  try {
    const blob = await window.__clinicCareApi.request('/audit-logs/export?format=csv', {
      responseType: 'blob',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cliniccare-identity-audit.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Identity audit CSV exported', 'Identity Service generated the audit export.', 'success');
  } catch (error) {
    showToast('Identity audit export failed', error.message || 'Identity Service rejected the export.', 'danger');
  }
}

function resolveSyncConflict(conflictId, choice) {
  const c = state.syncConflicts.find(x => x.conflictId === conflictId);
  if (!c) return;
  c.status = 'RESOLVED';
  c.resolution = choice;
  recordAudit('SYNC_CONFLICT_RESOLVED', 'CONFLICT', conflictId, 'SUCCESS');
  showToast('Clinical Conflict Resolved (SRS-INT-41)', `Applied ${choice} version and logged both versions in Audit Trail.`, 'success');
  render();
}

// ============================================================================

function submitNewAppointment(e) {
  e.preventDefault();
  if (!['NURSE', 'ADMIN'].includes(state.currentRole)) {
    showToast('Booking unavailable', 'Appointment Service booking is limited to Nurse and Admin roles.', 'danger');
    return;
  }
  const form = e.currentTarget;
  const patientId = form.patientId.value.trim();
  const doctorId = form.doctorId.value.trim();
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidPattern.test(patientId) || !uuidPattern.test(doctorId)) {
    showToast('Valid service UUIDs required', 'Enter a Patient Service UUID and Doctor account UUID. Local fallback IDs cannot be used for appointments.', 'danger');
    return;
  }
  performApiMutation('/appointments', {
    method: 'POST',
    body: {
      patientId,
      doctorId,
      appointmentDate: form.date.value,
      timeSlot: form.timeSlot.value,
      appointmentType: form.type.value.trim(),
    },
  }, 'Appointment booked', 'Appointment Service accepted the booking and handles configured reminder events.');
}

function queueAppointmentEmailEvent(eventType, appointment, details = {}) {
  if (!appointment.patientEmail) return;
  state.appointmentEmailEvents.unshift({
    eventType,
    appointmentId: appointment.appointmentId,
    patientName: appointment.patientName,
    patientEmail: appointment.patientEmail,
    status: 'DEMO_OUTBOX_ONLY',
    occurredAt: new Date().toISOString(),
    ...details
  });
}

async function checkInAppointment(appointmentId) {
  const appointment = state.appointments.find(item => item.appointmentId === appointmentId);
  if (!appointment || appointment.status !== 'SCHEDULED') return;
  await performApiMutation(`/appointments/${encodeURIComponent(appointmentId)}/checkin`, {
    method: 'PUT',
  }, 'Patient checked in', 'Appointment Service created or updated the queue entry.');
}

function openCancelAppointmentModal(appointmentId) {
  const appointment = state.appointments.find(item => item.appointmentId === appointmentId);
  if (!appointment) return;
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full border border-ccBorder shadow-2xl overflow-hidden">
        <div class="px-6 py-4 border-b border-ccBorder">
          <h3 class="text-base font-bold text-ccInk">Cancel Appointment</h3>
          <p class="text-xs text-ccSlate mt-1">${escapeHtml(appointment.patientName)} · ${formatDateCM(appointment.date)} ${escapeHtml(appointment.timeSlot)}</p>
        </div>
        <form onsubmit="cancelAppointment(event, '${appointmentId}')" class="p-6 space-y-4">
          <label class="block text-xs font-medium text-ccSlate">Cancellation reason *
            <select name="cancellationReason" class="cc-input w-full mt-1" required>
              <option value="PATIENT_REQUEST">Patient request</option>
              <option value="DOCTOR_UNAVAILABLE">Doctor unavailable</option>
              <option value="NO_SHOW_LATE">Late no-show</option>
              <option value="RESCHEDULED">Rescheduled</option>
              <option value="OTHER">Other</option>
            </select>
          </label>
          <p class="text-[11px] text-ccSlate">Only the controlled reason code is included in the appointment email; clinical details are not sent.</p>
          <div class="flex justify-end gap-2">
            <button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm">Keep Appointment</button>
            <button type="submit" class="touch-target px-4 py-2 rounded-lg bg-red-700 text-white text-sm font-semibold">Cancel Appointment</button>
          </div>
        </form>
      </div>
    </div>
  `);
}

async function cancelAppointment(e, appointmentId) {
  e.preventDefault();
  const appointment = state.appointments.find(item => item.appointmentId === appointmentId);
  if (!appointment || !['SCHEDULED', 'CHECKED_IN'].includes(appointment.status)) return;
  await performApiMutation(`/appointments/${encodeURIComponent(appointmentId)}/cancel`, {
    method: 'PUT',
    body: { cancellationReason: e.currentTarget.cancellationReason.value },
  }, 'Appointment cancelled', 'Appointment Service recorded the cancellation and any configured notification event.');
}

function openRescheduleModal(appointmentId) {
  const appointment = state.appointments.find(item => item.appointmentId === appointmentId);
  if (!appointment) return;
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/50 backdrop-blur-xs z-[1500] flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full border border-ccBorder shadow-2xl overflow-hidden">
        <div class="px-6 py-4 border-b border-ccBorder">
          <h3 class="text-base font-bold text-ccInk">Reschedule Appointment</h3>
          <p class="text-xs text-ccSlate mt-1">${escapeHtml(appointment.patientName)} · current slot ${formatDateCM(appointment.date)} ${escapeHtml(appointment.timeSlot)}</p>
        </div>
        <form onsubmit="rescheduleAppointment(event, '${appointmentId}')" class="p-6 space-y-4">
          <label class="block text-xs font-medium text-ccSlate">New date *
            <input type="date" name="date" min="2026-12-04" value="${escapeHtml(appointment.date)}" class="cc-input w-full mt-1" required />
          </label>
          <label class="block text-xs font-medium text-ccSlate">New time slot *
            <select name="timeSlot" class="cc-input w-full mt-1" required>
              ${['08:30', '09:00', '10:30', '11:00', '14:30'].map(slot => `<option value="${slot}" ${slot === appointment.timeSlot ? 'selected' : ''}>${slot}</option>`).join('')}
            </select>
          </label>
          <div class="flex justify-end gap-2">
            <button type="button" onclick="closeOverlay()" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm">Keep Current Slot</button>
            <button type="submit" class="touch-target px-4 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold">Save New Slot</button>
          </div>
        </form>
      </div>
    </div>
  `);
}

async function rescheduleAppointment(e, appointmentId) {
  e.preventDefault();
  const appointment = state.appointments.find(item => item.appointmentId === appointmentId);
  if (!appointment || appointment.status !== 'SCHEDULED') return;
  const date = e.target.date.value;
  const timeSlot = e.target.timeSlot.value;
  await performApiMutation(`/appointments/${encodeURIComponent(appointmentId)}/reschedule`, {
    method: 'PUT',
    body: { appointmentDate: date, timeSlot },
  }, 'Appointment rescheduled', 'Appointment Service saved the new slot and configured reminder event.');
}

async function searchAppointmentsByPatient(e) {
  e.preventDefault();
  const patientId = e.currentTarget.patientId.value.trim();
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidPattern.test(patientId)) {
    showToast('Valid Patient UUID required', 'Enter a Patient Service UUID, not a local fallback patient ID.', 'danger');
    return;
  }
  state.appointmentPatientFilter = patientId;
  await loadClinicCareData();
}

async function markAppointmentNoShow(appointmentId) {
  if (!['NURSE', 'ADMIN'].includes(state.currentRole)) return;
  await performApiMutation(`/appointments/${encodeURIComponent(appointmentId)}/no-show`, {
    method: 'PUT',
  }, 'No-show recorded', 'Appointment Service recorded the no-show if the appointment slot has passed.');
}

// --- M3: Clinical Consultation / EMR Workspace (SCR-CLN-01) ---

function reportsVisibleToRole(role) {
  return [
    ['dashboard', ['ADMIN', 'DOCTOR', 'LABORATORY', 'PHARMACY']],
    ['attendance', ['ADMIN', 'DOCTOR']],
    ['morbidity', ['ADMIN', 'DOCTOR']],
    ['revenue', ['ADMIN']],
    ['lab-tat', ['ADMIN', 'LABORATORY']],
    ['pharmacy', ['ADMIN', 'PHARMACY']],
    ['wait-times', ['ADMIN']],
    ['district-preview', ['ADMIN', 'DOCTOR']]
  ].filter(([, roles]) => roles.includes(role)).map(([report]) => report);
}

function getReportRows(reportType) {
  if (reportType === 'district-preview') {
    return [
      { label: 'District indicator example', value: 'Preview only', note: 'No approved MINSANTE/DHIS2 submission template is implemented.' },
      { label: 'Morbidity indicator example', value: 'Not submitted', note: 'Do not treat this synthetic display as an official return.' }
    ];
  }
  const report = state.reportData[reportType];
  if (!report) return [{
    label: reportType,
    value: state.reportLoading ? 'Loading' : 'Unavailable',
    note: state.serviceErrors[`report-${reportType}`] || 'No live report data is loaded.',
  }];
  const entries = Array.isArray(report) ? report.map((value, index) => [String(index + 1), value]) : Object.entries(report);
  return entries.map(([label, value]) => ({
    label,
    value: value !== null && typeof value === 'object' ? JSON.stringify(value) : String(value ?? '—'),
    note: 'Live aggregate returned by Reporting Service.',
  }));
}

async function loadSelectedReport() {
  const type = state.reportType;
  const endpoints = {
    dashboard: '/reports/dashboard?days=30',
    attendance: `/reports/clinical/attendance?startDate=${encodeURIComponent(state.reportStartDate)}&endDate=${encodeURIComponent(state.reportEndDate)}`,
    morbidity: `/reports/clinical/morbidity?startDate=${encodeURIComponent(state.reportStartDate)}&endDate=${encodeURIComponent(state.reportEndDate)}`,
    revenue: `/reports/financial/revenue?startDate=${encodeURIComponent(state.reportStartDate)}&endDate=${encodeURIComponent(state.reportEndDate)}`,
    'lab-tat': `/reports/operations/lab-tat?startDate=${encodeURIComponent(state.reportStartDate)}&endDate=${encodeURIComponent(state.reportEndDate)}`,
    pharmacy: `/reports/operations/pharmacy?startDate=${encodeURIComponent(state.reportStartDate)}&endDate=${encodeURIComponent(state.reportEndDate)}`,
    'wait-times': `/reports/operations/wait-times?startDate=${encodeURIComponent(state.reportStartDate)}&endDate=${encodeURIComponent(state.reportEndDate)}`,
  };
  if (!endpoints[type]) {
    state.reportLoading = false;
    render();
    return;
  }
  state.reportLoading = true;
  delete state.serviceErrors[`report-${type}`];
  render();
  try {
    state.reportData[type] = await window.__clinicCareApi.request(endpoints[type]);
  } catch (error) {
    state.serviceErrors[`report-${type}`] = error.message || 'Reporting Service request failed.';
  } finally {
    state.reportLoading = false;
    render();
  }
}

async function exportReport(format) {
  const allowed = reportsVisibleToRole(state.currentRole);
  if (!allowed.includes(state.reportType)) {
    showToast('Report Access Denied', 'Your current role cannot export this report.', 'danger');
    return;
  }
  if (!['ADMIN', 'DOCTOR'].includes(state.currentRole) ||
    (state.currentRole === 'DOCTOR' && !['attendance', 'morbidity', 'district-preview'].includes(state.reportType))) {
    showToast('Export Access Denied', 'The Reporting Service allows Admin exports, and Doctor clinical-only exports.', 'danger');
    return;
  }
  const from = document.getElementById('report-from').value;
  const to = document.getElementById('report-to').value;
  if (!from || !to || from > to || (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000 > 365) {
    showToast('Invalid Date Range', 'Choose an inclusive date range of no more than 366 days.', 'danger');
    return;
  }
  const reportTypes = {
    attendance: 'clinical_attendance',
    morbidity: 'clinical_morbidity',
    revenue: 'financial_revenue',
    'lab-tat': 'lab_tat',
    pharmacy: 'pharmacy',
    'wait-times': 'queue_wait_times',
  };
  if (!reportTypes[state.reportType]) {
    showToast('Report export unavailable', 'This preview has no corresponding Reporting Service export type.', 'info');
    return;
  }
  try {
    const blob = await window.__clinicCareApi.request('/reports/export', {
      method: 'POST',
      responseType: 'blob',
      body: {
        reportType: reportTypes[state.reportType],
        startDate: from,
        endDate: to,
        format,
        language: state.reportLanguage,
      },
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cliniccare-${state.reportType}-${from}-${to}.${format === 'XLSX' ? 'xlsx' : format.toLowerCase()}`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Report exported', `Reporting Service generated the ${format} file.`, 'success');
  } catch (error) {
    showToast('Report export failed', error.message || 'Reporting Service rejected the export request.', 'danger');
  }
}
