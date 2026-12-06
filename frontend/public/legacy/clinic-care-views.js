// 6. VIEW RENDERERS (MATERIAL DESIGN 3 + GOOGLE MATERIAL SYMBOLS)
// ============================================================================

function renderLoginScreen() {
  return `
    <div class="min-h-screen flex flex-col lg:flex-row bg-ccCanvas">
      <!-- Left 55% Brand & Facility Panel -->
      <div class="lg:w-[55%] bg-ccInk text-white p-8 lg:p-14 flex flex-col justify-between relative overflow-hidden">
        <div class="flex items-center gap-3 z-10">
          <div class="w-11 h-11 rounded-xl bg-ccPrimary flex items-center justify-center text-white shadow-lg">
            <span class="material-symbols-rounded text-2xl icon-filled">local_hospital</span>
          </div>
          <div>
            <div class="font-bold text-lg tracking-tight">ClinicCare PMS</div>
            <div class="text-xs text-ccGlow">Santé Plus Polyclinic · Bamenda, Cameroon</div>
          </div>
        </div>

        <div class="my-12 z-10 max-w-xl space-y-5">
          <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-ccGlow text-xs font-semibold">
            <span class="material-symbols-rounded text-sm">offline_bolt</span> Offline-First LAN Clinical Architecture
          </span>
          <h1 class="text-3xl lg:text-4xl font-bold leading-tight">
            Integrated Outpatient EMR, Laboratory, Pharmacy & Billing Platform
          </h1>
          <p class="text-sm text-slate-300 leading-relaxed">
            Designed for high-reliability clinical operations across Android tablets and administrative workstations—maintaining uninterrupted patient care during power and internet outages.
          </p>
          <div class="grid grid-cols-3 gap-4 pt-4 border-t border-white/15">
            <div>
              <div class="text-2xl font-bold text-ccGlow">11</div>
              <div class="text-xs text-slate-300">Bounded Microservices</div>
            </div>
            <div>
              <div class="text-2xl font-bold text-ccGlow">EN / FR</div>
              <div class="text-xs text-slate-300">Bilingual Clinical UI</div>
            </div>
            <div>
              <div class="text-2xl font-bold text-ccGlow">ISO 29148</div>
              <div class="text-xs text-slate-300">RBAC & Audit Compliant</div>
            </div>
          </div>
        </div>

        <div class="text-xs text-slate-400 z-10 flex items-center justify-between">
          <span>NovaCode Solutions · CC-FE-FRS-v1.0</span>
          <span>Local Server: 192.168.10.1 (TLS 1.3)</span>
        </div>
      </div>

      <!-- Right 45% Login & Role Gate -->
      <div class="lg:w-[45%] flex items-center justify-center p-6 sm:p-10">
        <div class="bg-white rounded-2xl border border-ccBorder shadow-xl max-w-md w-full p-8 space-y-6">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-xl font-bold text-ccInk">Staff Sign In</h2>
              <p class="text-xs text-ccSlate mt-0.5">Authenticate with your Polyclinic credentials</p>
            </div>
            <button onclick="state.lang = state.lang === 'en' ? 'fr' : 'en'; render();" class="touch-target px-3 py-1.5 rounded-full border border-ccBorder text-xs font-bold text-ccInk hover:bg-ccCanvas flex items-center gap-1.5">
              <span class="material-symbols-rounded text-base text-ccPrimary">translate</span>
              ${state.lang.toUpperCase()}
            </button>
          </div>

          <form onsubmit="submitStaffLogin(event)" class="space-y-4">
            <div>
              <label class="block text-xs font-medium text-ccSlate mb-1.5">Username</label>
              <input name="username" type="text" autocomplete="username" value="${escapeHtml(state.demoAdminCredentials?.username || '')}" class="cc-input w-full" required />
            </div>
            <div>
              <label class="block text-xs font-medium text-ccSlate mb-1.5">Password</label>
              <input name="password" type="password" autocomplete="current-password" class="cc-input w-full" required />
            </div>
            ${state.loginError ? `<p role="alert" class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">${escapeHtml(state.loginError)}</p>` : ''}
            ${state.credentialError ? `<p role="alert" class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">${escapeHtml(state.credentialError)}</p>` : ''}
            <button type="submit" ${state.loginLoading ? 'disabled' : ''} class="touch-target w-full h-12 rounded-xl bg-ccPrimary hover:bg-ccPrimaryHover disabled:opacity-60 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2">
              <span class="material-symbols-rounded text-lg">${state.loginLoading ? 'progress_activity' : 'login'}</span> ${state.loginLoading ? 'Signing in…' : 'Sign In to Clinical Workspace'}
            </button>
          </form>

          ${state.demoAdminCredentials ? `
            <div class="rounded-xl border border-ccBorder bg-ccCanvas p-3.5 text-xs">
              <div class="font-semibold text-ccInk">Local bootstrap Admin credentials</div>
              <div class="mt-2 grid grid-cols-[70px_1fr] gap-y-1">
                <span class="text-ccSlate">Username</span><code class="break-all">${escapeHtml(state.demoAdminCredentials.username)}</code>
                <span class="text-ccSlate">Password</span><code class="break-all">${escapeHtml(state.demoAdminCredentials.password)}</code>
              </div>
              <button type="button" onclick="useDemoAdminCredentials()" class="mt-3 text-ccPrimary font-semibold hover:underline">Fill sign-in form</button>
            </div>
          ` : ''}

          <div class="text-[11px] text-ccSlate bg-ccCanvas p-3 rounded-xl flex items-center gap-2">
            <span class="material-symbols-rounded text-ccPrimary text-base">verified_user</span>
            <span>Protected by JWT RBAC, 30-min idle lock (SRS-INT-10), and Cameroon Law No. 2010/012 audit logging.</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderMfaScreen() {
  const setup = state.mfaFlow?.secret
    ? `<div class="rounded-xl border border-ccBorder bg-ccCanvas p-3 text-xs">
        <p class="font-semibold text-ccInk">Authenticator setup secret</p>
        <code class="mt-1 block break-all">${escapeHtml(state.mfaFlow.secret)}</code>
        <p class="mt-2 text-ccSlate">Add this secret to an authenticator app, then enter its current 6-digit code.</p>
      </div>`
    : '';
  return `
    <div class="min-h-screen flex items-center justify-center bg-ccCanvas p-6">
      <section class="w-full max-w-md rounded-2xl border border-ccBorder bg-white p-8 shadow-xl space-y-5">
        <div>
          <h1 class="text-xl font-bold text-ccInk">Verify your sign-in</h1>
          <p class="mt-1 text-xs text-ccSlate">Enter the 6-digit code from your authenticator app.</p>
        </div>
        ${setup}
        ${state.mfaFlow?.error ? `<p role="alert" class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">${escapeHtml(state.mfaFlow.error)}</p>` : ''}
        <form onsubmit="submitMfaVerification(event)" class="space-y-4">
          <label class="block text-xs font-medium text-ccSlate">Authenticator code
            <input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" class="cc-input mt-1.5 w-full" required />
          </label>
          <button type="submit" ${state.mfaFlow?.loading ? 'disabled' : ''} class="touch-target w-full h-12 rounded-xl bg-ccPrimary text-white font-semibold disabled:opacity-60">
            ${state.mfaFlow?.loading ? 'Verifying…' : 'Verify and continue'}
          </button>
        </form>
        <button onclick="cancelPendingSignIn()" class="w-full text-xs font-semibold text-ccSlate hover:text-ccInk">Back to sign in</button>
      </section>
    </div>
  `;
}

function renderPasswordChangeScreen() {
  return `
    <div class="min-h-screen flex items-center justify-center bg-ccCanvas p-6">
      <section class="w-full max-w-md rounded-2xl border border-ccBorder bg-white p-8 shadow-xl space-y-5">
        <div>
          <h1 class="text-xl font-bold text-ccInk">Change your temporary password</h1>
          <p class="mt-1 text-xs text-ccSlate">Choose a new password before accessing the staff workspace.</p>
        </div>
        ${state.passwordChangeError ? `<p role="alert" class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">${escapeHtml(state.passwordChangeError)}</p>` : ''}
        <form onsubmit="submitPasswordChange(event)" class="space-y-4">
          <label class="block text-xs font-medium text-ccSlate">Current password
            <input name="currentPassword" type="password" autocomplete="current-password" class="cc-input mt-1.5 w-full" required />
          </label>
          <label class="block text-xs font-medium text-ccSlate">New password
            <input name="newPassword" type="password" autocomplete="new-password" minlength="8" class="cc-input mt-1.5 w-full" required />
          </label>
          <button type="submit" ${state.loginLoading ? 'disabled' : ''} class="touch-target w-full h-12 rounded-xl bg-ccPrimary text-white font-semibold disabled:opacity-60">
            ${state.loginLoading ? 'Updating…' : 'Update password'}
          </button>
        </form>
        <button onclick="signOut()" class="w-full text-xs font-semibold text-ccSlate hover:text-ccInk">Sign out</button>
      </section>
    </div>
  `;
}

function renderTopAppBar() {
  const unreadCount = state.notifications.filter(n => n.unread).length;
  const outboxCount = state.syncOutbox.length;
  const conflictCount = state.syncConflicts.filter(c => c.status === 'UNRESOLVED').length;

  let syncBadgeHtml = '';
  if (state.isOffline) {
    syncBadgeHtml = `
      <button onclick="toggleOfflineMode()" title="Click to restore LAN connection" class="touch-target px-3 py-1.5 rounded-full bg-red-100 text-red-800 border border-red-200 text-xs font-bold flex items-center gap-1.5">
        <span class="material-symbols-rounded text-base">wifi_off</span>
        <span class="hidden sm:inline">${t('offline')}</span>
        ${outboxCount > 0 ? `<span class="px-1.5 py-0.2 bg-red-700 text-white rounded-full text-[10px]">${outboxCount}</span>` : ''}
      </button>
    `;
  } else if (state.isSyncing) {
    syncBadgeHtml = `
      <div class="touch-target px-3 py-1.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1.5">
        <span class="material-symbols-rounded text-base animate-spin">sync</span>
        <span class="hidden sm:inline">${t('syncing')}</span>
      </div>
    `;
  } else {
    syncBadgeHtml = `
      <button onclick="toggleOfflineMode()" title="Click to simulate LAN/Power outage (FR-SYN-10)" class="touch-target px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-100 transition">
        <span class="material-symbols-rounded text-base text-emerald-700">wifi</span>
        <span class="hidden md:inline">${t('online')}</span>
        ${conflictCount > 0 ? `<span class="px-1.5 py-0.2 bg-amber-600 text-white rounded-full text-[10px]">${conflictCount} Conflict</span>` : ''}
      </button>
    `;
  }

  return `
    <header class="fixed top-0 left-0 right-0 h-16 bg-white border-b border-ccBorder z-[1000] px-4 lg:px-5 flex items-center justify-between gap-3">
      <!-- Left: Mobile Drawer Toggle + Brand -->
      <div class="flex items-center gap-3 shrink-0">
        <button onclick="state.mobileSidebarOpen = !state.mobileSidebarOpen; render();" class="lg:hidden touch-target flex items-center justify-center rounded-xl text-ccInk hover:bg-ccCanvas" aria-label="Toggle Navigation">
          <span class="material-symbols-rounded">menu</span>
        </button>
        <div class="flex items-center gap-2.5 cursor-pointer" onclick="navigate('${ROLES[state.currentRole].defaultView}')">
          <div class="w-9 h-9 rounded-xl bg-ccPrimary flex items-center justify-center text-white shadow-xs">
            <span class="material-symbols-rounded text-xl icon-filled">local_hospital</span>
          </div>
          <div class="hidden sm:block">
            <div class="font-bold text-sm text-ccInk leading-none">ClinicCare</div>
            <div class="text-[11px] text-ccSlate mt-0.5">${t('facilityName')}</div>
          </div>
        </div>
      </div>

      <!-- Center: Global Patient Omni-Search (FR-PAT-04) -->
      <div class="flex-1 max-w-md hidden md:block">
        <div class="relative">
          <span class="material-symbols-rounded text-ccSlate absolute left-3.5 top-1/2 -translate-y-1/2 text-xl">search</span>
          <input
            type="text"
            value="${state.globalSearchQuery}"
            oninput="state.globalSearchQuery = this.value; if(state.activeView !== 'patients'){ state.activeView = 'patients'; state.patientSubView = 'directory'; } render();"
            placeholder="${t('searchPlaceholder')}"
            class="w-full h-11 pl-11 pr-4 rounded-full bg-ccCanvas border border-transparent focus:bg-white focus:border-ccPrimary focus:ring-3 focus:ring-ccGlow/60 text-sm text-ccInk outline-none transition"
          />
        </div>
      </div>

      <!-- Right: Walk-in Quick Action, Connectivity, EN/FR, Bell -->
      <div class="flex items-center gap-2 shrink-0">
        ${(state.currentRole === 'NURSE' || state.currentRole === 'ADMIN') ? `
          <button onclick="openWalkInModal()" class="touch-target px-3.5 py-2 rounded-xl bg-ccPrimary hover:bg-ccPrimaryHover text-white text-xs font-semibold hidden sm:flex items-center gap-1.5 shadow-xs">
            <span class="material-symbols-rounded text-base">confirmation_number</span>
            <span>${t('walkInBtn')}</span>
          </button>
        ` : ''}

        ${syncBadgeHtml}

        <!-- Bilingual EN/FR Switcher (SRS-LOC-01) -->
        <button onclick="state.lang = state.lang === 'en' ? 'fr' : 'en'; render();" title="Switch English / Français" class="touch-target px-2.5 rounded-xl border border-ccBorder bg-white hover:bg-ccCanvas text-xs font-bold text-ccInk flex items-center gap-1">
          <span class="material-symbols-rounded text-base text-ccPrimary">translate</span>
          <span>${state.lang.toUpperCase()}</span>
        </button>

        <!-- Notification Center Trigger (FR-NOT-02) -->
        <button onclick="openNotificationDrawer()" class="touch-target relative flex items-center justify-center rounded-xl border border-ccBorder bg-white hover:bg-ccCanvas text-ccInk" aria-label="Notifications">
          <span class="material-symbols-rounded">notifications</span>
          ${unreadCount > 0 ? `<span class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">${unreadCount}</span>` : ''}
        </button>
      </div>
    </header>
  `;
}

function renderOfflineBanner() {
  if (!state.isOffline && state.syncOutbox.length === 0) return '';
  if (state.isOffline) {
    return `
      <div class="sticky top-16 z-[950] bg-red-100 border-b border-red-300 px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-red-900">
        <div class="flex items-center gap-2 font-medium">
          <span class="material-symbols-rounded text-red-700 text-lg">wifi_off</span>
          <span>${t('offlineBannerText')} <strong>(${state.syncOutbox.length} queued)</strong></span>
        </div>
        <button onclick="toggleOfflineMode()" class="px-3 py-1 rounded-lg bg-red-800 text-white font-semibold hover:bg-red-900">
          Reconnect LAN
        </button>
      </div>
    `;
  }
  return `
    <div class="sticky top-16 z-[950] bg-amber-100 border-b border-amber-300 px-4 lg:px-6 py-2 flex items-center justify-between gap-2 text-xs text-amber-900">
      <div class="flex items-center gap-2 font-medium">
        <span class="material-symbols-rounded text-amber-700 text-lg">sync_problem</span>
        <span><strong>${state.syncOutbox.length} offline transaction(s)</strong> awaiting synchronization to local server.</span>
      </div>
      <button onclick="triggerSyncNow()" class="px-3 py-1 rounded-lg bg-amber-800 text-white font-semibold hover:bg-amber-900">
        ${t('syncNow')}
      </button>
    </div>
  `;
}

function renderSidebar() {
  const roleObj = ROLES[state.currentRole];
  const navItems = roleObj.nav;
  const pendingLabCount = state.labRequests.filter(l => l.status !== 'VALIDATED').length;
  const pendingRxCount = state.prescriptions.filter(r => r.status === 'PENDING').length;
  const conflictCount = state.syncConflicts.filter(c => c.status === 'UNRESOLVED').length;

  const sidebarContent = `
    <div class="flex flex-col h-full justify-between py-4">
      <div class="space-y-1 px-3 overflow-y-auto">
        <div class="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-ccSlate">
          ${roleObj.label} Workspace
        </div>
        ${navItems.map(viewKey => {
          const meta = NAV_META[viewKey];
          const isActive = state.activeView === viewKey;
          let badge = '';
          if (viewKey === 'laboratory' && pendingLabCount > 0) {
            badge = `<span class="ml-auto px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800">${pendingLabCount}</span>`;
          } else if (viewKey === 'pharmacy' && pendingRxCount > 0) {
            badge = `<span class="ml-auto px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">${pendingRxCount}</span>`;
          } else if (viewKey === 'sync' && (state.syncOutbox.length + conflictCount) > 0) {
            badge = `<span class="ml-auto px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800">${state.syncOutbox.length + conflictCount}</span>`;
          }
          return `
            <button
              onclick="navigate('${viewKey}')"
              class="w-full h-12 px-3.5 rounded-xl flex items-center gap-3 text-left text-sm transition ${isActive ? 'nav-pill-active' : 'text-ccSlate hover:bg-ccCanvas hover:text-ccInk font-medium'}"
            >
              <span class="material-symbols-rounded text-xl ${isActive ? 'text-ccPrimary icon-filled' : ''}">${meta.icon}</span>
              <span class="truncate">${t(meta.labelKey)}</span>
              ${badge}
            </button>
          `;
        }).join('')}
      </div>

      <!-- Staff Profile & Login Gate Trigger -->
      <div class="px-4 pt-3 border-t border-ccBorder space-y-3">
        <div class="flex items-center gap-3 p-2.5 rounded-xl bg-ccCanvas/70">
          <div class="w-10 h-10 rounded-full bg-ccInk text-white font-bold text-xs flex items-center justify-center shrink-0">
            ${escapeHtml(currentStaffInitials())}
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-bold text-ccInk truncate">${escapeHtml(currentStaffName())}</div>
            <div class="text-[11px] text-ccSlate truncate">${escapeHtml(roleObj.label)}</div>
          </div>
        </div>
        <button onclick="signOut()" class="w-full h-11 px-3 rounded-xl border border-ccBorder text-xs font-semibold text-ccSlate hover:text-red-700 hover:border-red-200 hover:bg-red-50/50 flex items-center justify-center gap-2 transition">
          <span class="material-symbols-rounded text-base">logout</span>
          <span>${t('signOut')} / Login Gate</span>
        </button>
      </div>
    </div>
  `;

  return `
    <!-- Desktop Fixed Sidebar -->
    <aside class="hidden lg:block fixed top-16 bottom-0 left-0 w-[260px] bg-white border-r border-ccBorder z-[900]">
      ${sidebarContent}
    </aside>

    <!-- Mobile/Tablet Slide-Over Sidebar -->
    ${state.mobileSidebarOpen ? `
      <div class="lg:hidden fixed inset-0 z-[1200] flex">
        <div class="fixed inset-0 bg-ccInk/40" onclick="state.mobileSidebarOpen = false; render();"></div>
        <aside class="relative w-72 max-w-[82vw] bg-white h-full shadow-2xl z-10 pt-2">
          ${sidebarContent}
        </aside>
      </div>
    ` : ''}
  `;
}

function openNotificationDrawer() {
  openOverlay(`
    <div class="fixed inset-0 bg-ccInk/40 backdrop-blur-xs z-[1500] flex justify-end">
      <div class="bg-white w-full max-w-md h-full shadow-2xl border-l border-ccBorder flex flex-col">
        <div class="px-6 py-4 border-b border-ccBorder flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="material-symbols-rounded text-ccPrimary">notifications_active</span>
            <h3 class="text-base font-bold text-ccInk">Clinical & System Alerts (M10)</h3>
          </div>
          <button onclick="closeOverlay()" class="touch-target flex items-center justify-center text-ccSlate hover:text-ccInk">
            <span class="material-symbols-rounded">close</span>
          </button>
        </div>
        <div class="px-4 pt-4"><button onclick="openNotificationComposeModal()" class="touch-target w-full rounded-lg bg-ccPrimary px-3 py-2 text-sm font-semibold text-white">Queue notification</button><p class="mt-2 text-[11px] text-ccSlate">List and queue actions are available; delivery detail, retry, and cancellation are not currently implemented by the Notification Service runtime.</p></div>
        <div class="p-4 flex-1 overflow-y-auto space-y-3">
          ${state.notifications.map(n => `
            <div onclick="n_click('${n.id}')" class="p-4 rounded-xl border ${n.unread ? 'border-ccPrimary bg-ccPrimarySubtle/40' : 'border-ccBorder bg-white'} cursor-pointer hover:shadow-xs transition">
              <div class="flex items-center justify-between text-xs mb-1">
                <span class="font-bold text-ccPrimary">${escapeHtml(n.title)}</span>
                <span class="text-ccSlate">${escapeHtml(n.time)}</span>
              </div>
              <p class="text-xs text-ccInk leading-relaxed">${escapeHtml(n.message)}</p>
            </div>
          `).join('') || `<div class="rounded-xl border border-dashed border-ccBorderStrong p-5 text-sm text-ccSlate">No notifications are returned by Notification Service.</div>`}
        </div>
      </div>
    </div>
  `);
}

function n_click(id) {
  const n = state.notifications.find(x => x.id === id);
  if (n) {
    if (n.patientId) state.selectedPatientId = n.patientId;
    closeOverlay();
    if (n.targetView && ROLES[state.currentRole].nav.includes(n.targetView)) {
      navigate(n.targetView);
    } else {
      showToast(n.title, n.message, 'info');
    }
  }
}

function renderPatientContextHeader() {
  const p = state.patients.find(x => x.patientId === state.selectedPatientId) || state.patients[0];
  if (!p) return '<div class="cc-card p-6 text-sm text-ccSlate">Load a live Patient Service record to view patient details.</div>';
  const initials = `${p.firstName?.[0] || ''}${p.lastName?.[0] || ''}`.toUpperCase();
  return `
    <div class="bg-white border-b-2 border-ccPrimary rounded-xl p-4 mb-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3.5">
        <div class="w-12 h-12 rounded-full bg-ccPrimary text-white font-bold text-base flex items-center justify-center shrink-0">
          ${initials}
        </div>
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-base sm:text-lg font-bold text-ccInk">${escapeHtml(p.firstName)} ${escapeHtml(p.lastName)}</h2>
            <span class="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full ${p.isProvisional ? 'bg-amber-100 text-amber-800' : 'bg-ccGlow text-ccInk'}">
              ${escapeHtml(p.clinicId || '')}
            </span>
            ${p.status === 'INACTIVE' ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800">INACTIVE</span>` : ''}
          </div>
          <div class="text-xs text-ccSlate mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>DOB: <strong>${formatDateCM(p.dateOfBirth)}</strong> (${calcAge(p.dateOfBirth)} yrs)</span>
            <span>•</span>
            <span>Sex: <strong>${escapeHtml(p.sex || '—')}</strong></span>
            <span>•</span>
            <span>Blood: <strong>${escapeHtml(p.bloodGroup || '—')}</strong></span>
            <span>•</span>
            <span>Tel: <strong>${escapeHtml(p.phoneNumber || '—')}</strong></span>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        ${p.allergies && p.allergies.length > 0 ? `
          <span class="px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-bold flex items-center gap-1">
          <span class="material-symbols-rounded text-base">warning</span> Allergy: ${p.allergies.map(escapeHtml).join(', ')}
          </span>
        ` : `
          <span class="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
            No Known Allergies
          </span>
        `}
        <button onclick="openQrCardModal('${p.patientId}')" class="touch-target px-3 py-2 rounded-xl border border-ccBorder text-xs font-semibold text-ccInk hover:bg-ccCanvas flex items-center gap-1.5">
          <span class="material-symbols-rounded text-base text-ccPrimary">qr_code_2</span> ID Card
        </button>
      </div>
    </div>
  `;
}

// ============================================================================
// 7. INDIVIDUAL SCREEN VIEWS (M1 THROUGH M11)
// ============================================================================

// --- SCR-RPT-01: Operational & Executive Dashboard ---
function renderDashboardView() {
  const todayRevenue = state.payments.reduce((s, p) => s + p.amount, 0);
  const lowStockCount = state.medicines.filter(m => m.stockQty <= m.minThreshold).length;
  const pendingLabs = state.labRequests.filter(l => l.status !== 'VALIDATED').length;

  return `
    <div class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-ccInk">${t('nav_dashboard')}</h1>
          <p id="dashboard-subtitle" class="text-xs sm:text-sm text-ccSlate mt-0.5">Standalone UI preview · synthetic data only · demo timer: ${state.dashboardCountdown}s</p>
        </div>
        <div class="flex items-center gap-2">
          ${(state.currentRole === 'NURSE' || state.currentRole === 'ADMIN') ? `
            <button onclick="state.activeView='patients'; state.patientSubView='register'; render();" class="touch-target px-4 py-2.5 rounded-xl bg-ccPrimary hover:bg-ccPrimaryHover text-white text-sm font-semibold flex items-center gap-2 shadow-xs">
              <span class="material-symbols-rounded text-lg">person_add</span> ${t('registerPatient')}
            </button>
          ` : ''}
          <button onclick="navigate('reports')" class="touch-target px-4 py-2.5 rounded-xl bg-white border border-ccBorder text-sm font-semibold text-ccInk hover:bg-ccCanvas flex items-center gap-2">
            <span class="material-symbols-rounded text-lg text-ccPrimary">analytics</span> District Reports
          </button>
        </div>
      </div>

      <!-- 4 KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div class="cc-card p-5 flex items-start justify-between">
          <div>
            <div class="text-xs font-medium text-ccSlate">Outpatients Today</div>
            <div class="text-2xl font-bold text-ccInk mt-1">184</div>
            <div class="text-xs text-emerald-700 font-medium mt-1.5 flex items-center gap-1">
              <span class="material-symbols-rounded text-sm">trending_up</span> +6.4% vs daily avg (180)
            </div>
          </div>
          <div class="w-11 h-11 rounded-xl bg-ccPrimarySubtle text-ccPrimary flex items-center justify-center">
            <span class="material-symbols-rounded text-2xl">groups</span>
          </div>
        </div>

        <div class="cc-card p-5 flex items-start justify-between">
          <div>
            <div class="text-xs font-medium text-ccSlate">Active Waiting Queue</div>
            <div class="text-2xl font-bold text-ccInk mt-1">${state.queue.length} Patients</div>
            <div class="text-xs text-ccSlate mt-1.5">Avg wait time: <strong class="text-ccInk">24 mins</strong></div>
          </div>
          <div class="w-11 h-11 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center">
            <span class="material-symbols-rounded text-2xl">schedule</span>
          </div>
        </div>

        <div class="cc-card p-5 flex items-start justify-between">
          <div>
            <div class="text-xs font-medium text-ccSlate">Pending Lab & Low Stock</div>
            <div class="text-2xl font-bold text-ccInk mt-1">${pendingLabs} Labs · ${lowStockCount} Drugs</div>
            <div class="text-xs text-amber-700 font-medium mt-1.5">1 STAT Malaria film validated</div>
          </div>
          <div class="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <span class="material-symbols-rounded text-2xl">science</span>
          </div>
        </div>

        <div class="cc-card p-5 flex items-start justify-between">
          <div>
            <div class="text-xs font-medium text-ccSlate">Collected Revenue (Today)</div>
            <div class="text-2xl font-bold text-ccInk font-mono mt-1">${formatXAF(todayRevenue + 412500)}</div>
            <div class="text-xs text-emerald-700 font-medium mt-1.5">Cash, MTN MoMo & Orange Money</div>
          </div>
          <div class="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <span class="material-symbols-rounded text-2xl">payments</span>
          </div>
        </div>
      </div>

      <!-- 2-Column Analytical & Operational Row -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Top ICD-10 Morbidity Bar Chart (7 Cols) -->
        <div class="cc-card p-5 lg:col-span-7 space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-base font-bold text-ccInk">Top Outpatient Diagnoses (ICD-10 Morbidity)</h2>
              <p class="text-xs text-ccSlate">Synthetic preview; Reporting Service data depends on approved clinical event adapters.</p>
            </div>
            <span class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-semibold">Not an official DHIS2 submission</span>
          </div>
          <div class="space-y-3 pt-1">
            ${[
              { code: 'B50.9', label: 'Plasmodium falciparum malaria', count: 68, pct: 85 },
              { code: 'I10', label: 'Essential (primary) hypertension', count: 42, pct: 56 },
              { code: 'J06.9', label: 'Acute upper respiratory infection', count: 35, pct: 46 },
              { code: 'A01.0', label: 'Typhoid & enteric fever', count: 24, pct: 32 },
              { code: 'O80', label: 'Antenatal care (ANC) supervision', count: 31, pct: 41 }
            ].map(row => `
              <div>
                <div class="flex justify-between text-xs mb-1">
                  <span><strong class="font-mono text-ccPrimary">${row.code}</strong> · ${row.label}</span>
                  <span class="font-bold text-ccInk">${row.count} cases</span>
                </div>
                <div class="w-full h-2.5 bg-ccCanvas rounded-full overflow-hidden">
                  <div class="h-full bg-ccPrimary rounded-full" style="width: ${row.pct}%"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Actionable Clinical & Stock Alerts Feed (5 Cols) -->
        <div class="cc-card p-5 lg:col-span-5 flex flex-col justify-between space-y-4">
          <div>
            <h2 class="text-base font-bold text-ccInk">Priority Operational Alerts</h2>
            <p class="text-xs text-ccSlate">Cross-microservice events requiring clinical or admin attention</p>
            <div class="mt-4 space-y-3">
              <div class="p-3.5 rounded-xl bg-red-50/70 border border-red-200 flex items-start gap-3">
                <span class="material-symbols-rounded text-red-700 mt-0.5">pregnant_woman</span>
                <div class="text-xs">
                  <div class="font-bold text-red-900">ANC High-Risk Flag: Ndi Claudette Bih</div>
                  <div class="text-red-800 mt-0.5">28 weeks gestation · P. falciparum Malaria (14,200/µL) + Hb 10.2 g/dL.</div>
                </div>
              </div>

              <div class="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 flex items-start gap-3">
                <span class="material-symbols-rounded text-amber-700 mt-0.5">inventory_2</span>
                <div class="text-xs">
                  <div class="font-bold text-amber-900">Pharmacy Unit Stock Alert</div>
                  <div class="text-amber-800 mt-0.5">Ceftriaxone 1g Vial (0 units) & Amoxil 500mg (38 caps left).</div>
                </div>
              </div>

              <div class="p-3.5 rounded-xl bg-sky-50/80 border border-sky-200 flex items-start gap-3">
                <span class="material-symbols-rounded text-sky-700 mt-0.5">cloud_sync</span>
                <div class="text-xs">
                  <div class="font-bold text-sky-900">1 Offline Clinical Conflict Pending</div>
                  <div class="text-sky-800 mt-0.5">Tablet-OPD-02 SOAP note merge required for Fon Blaise Che.</div>
                </div>
              </div>
            </div>
          </div>

          <div class="pt-2 border-t border-ccBorder flex justify-between items-center text-xs text-ccSlate">
            <span>Demo timestamp: ${state.lastSyncTime}</span>
            <span class="text-amber-700 font-semibold">No live service health checks</span>
          </div>
        </div>
      </div>

      <details class="cc-card p-5">
        <summary class="cursor-pointer list-none flex flex-wrap items-center justify-between gap-3">
          <span class="font-bold text-ccInk">Enterprise Platform Coverage</span>
          <span class="text-xs font-semibold text-amber-800">8 service codebases · this HTML is not API-connected</span>
        </summary>
        <div class="mt-4 overflow-x-auto rounded-xl border border-ccBorder">
          <table class="w-full text-left border-collapse">
            <thead><tr class="bg-ccInk text-white text-xs"><th class="p-3">Service</th><th class="p-3">What the service provides</th><th class="p-3">Current boundary</th></tr></thead>
            <tbody class="divide-y divide-ccBorder text-xs">
              <tr><td class="p-3 font-semibold">Patient Service</td><td class="p-3">Staff patient records, search, update/deactivate, barcode/photo/history, and a separate patient-portal API.</td><td class="p-3">Registration and patient screens here are local demo state; no portal session or API call.</td></tr>
              <tr><td class="p-3 font-semibold">Appointment Service</td><td class="p-3">Booking, queue lifecycle, cancellation/reschedule, reminder outbox, authenticated events.</td><td class="p-3">Email events shown here are demo outbox entries only.</td></tr>
              <tr><td class="p-3 font-semibold">Identity Service</td><td class="p-3">Staff login/session, user administration, account recovery, optional TOTP MFA, audit queries/export.</td><td class="p-3">Role switching and user actions in this file do not call Identity; TOTP is configuration-dependent.</td></tr>
              <tr><td class="p-3 font-semibold">Billing Service</td><td class="p-3">Tariffs, invoice reads/items, idempotent cash/Mobile Money recording, HTML receipts.</td><td class="p-3">No public hosted Fapshi checkout route; payment screens below are simulated.</td></tr>
              <tr><td class="p-3 font-semibold">Notification Service</td><td class="p-3">Authenticated internal appointment/queue events, Nodemailer delivery, event receipts.</td><td class="p-3">Not a general staff inbox; SMTP delivery is not initiated by this standalone file.</td></tr>
              <tr><td class="p-3 font-semibold">Pharmacy Service</td><td class="p-3">Prescriptions, dispensing, formulary, stock movements and inventory.</td><td class="p-3">Pharmacy screen data and actions remain local demo state.</td></tr>
              <tr><td class="p-3 font-semibold">Maternity Service</td><td class="p-3">Staff-only ANC, visits/schedule intents, labour observations and delivery APIs.</td><td class="p-3">ANC protocols require approval; partograph and delivery writes are disabled by default.</td></tr>
              <tr><td class="p-3 font-semibold">Reporting Service</td><td class="p-3">Role-scoped aggregates and CSV/PDF/XLSX exports.</td><td class="p-3">Proposed read-model migrations/event adapters are not live clinic data; some metrics are unavailable.</td></tr>
              <tr><td class="p-3 font-semibold">Clinical / Laboratory</td><td class="p-3">Shown as workflow concepts in this UI.</td><td class="p-3">No corresponding Clinical or Laboratory service directory exists under enterprise-platform/services.</td></tr>
              <tr><td class="p-3 font-semibold">Offline Sync</td><td class="p-3">Visual conflict/outbox demonstration.</td><td class="p-3">No implemented offline-sync service or live sync in this HTML.</td></tr>
            </tbody>
          </table>
        </div>
      </details>
    </div>
  `;
}

// --- M1: Patient Registry, Registration & 360° Profile ---
function renderPatientsView() {
  if (state.patientSubView === 'register') {
    return renderPatientRegistrationForm();
  }
  if (state.patientSubView === 'profile') {
    return renderPatientProfile360();
  }

  const filtered = state.patients;

  return `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-ccInk">Central Patient Registry (M1)</h1>
          <p class="text-xs sm:text-sm text-ccSlate mt-0.5">Search live Patient Service records by clinic ID, name, Cameroon phone, or date of birth.</p>
        </div>
        ${(state.currentRole === 'NURSE' || state.currentRole === 'ADMIN') ? `
          <button onclick="state.patientSubView = 'register'; render();" class="touch-target px-4 py-2.5 rounded-xl bg-ccPrimary hover:bg-ccPrimaryHover text-white text-sm font-semibold flex items-center gap-2 shadow-xs">
            <span class="material-symbols-rounded text-lg">person_add</span> ${t('registerPatient')}
          </button>
        ` : ''}
      </div>

      <div class="cc-card p-5 space-y-4">
        <form onsubmit="searchPatientRecords(event)" class="flex flex-col sm:flex-row gap-3">
          <div class="relative flex-1">
            <span class="material-symbols-rounded text-ccSlate absolute left-3.5 top-1/2 -translate-y-1/2">search</span>
            <input
              type="text"
              value="${escapeHtml(state.globalSearchQuery)}"
              oninput="state.globalSearchQuery = this.value;"
              placeholder="Type at least 3 characters (e.g. Ndi, CC-2026, 677412890)..."
              class="cc-input w-full pl-11"
            />
          </div>
          <button type="submit" class="touch-target px-4 rounded-xl bg-ccPrimary text-white text-xs font-semibold" ${state.patientSearchLoading ? 'disabled' : ''}>
            ${state.patientSearchLoading ? 'Searching…' : 'Search Patient Service'}
          </button>
          ${state.globalSearchQuery ? `
            <button type="button" onclick="state.globalSearchQuery=''; state.patients=[]; delete state.serviceErrors.patients; render();" class="touch-target px-4 rounded-xl border border-ccBorder text-xs font-semibold text-ccSlate hover:text-ccInk">
              Clear Search
            </button>
          ` : ''}
        </form>

        <div class="overflow-x-auto rounded-xl border border-ccBorder">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-ccInk text-white text-xs">
                <th class="py-3 px-4">Clinic ID</th>
                <th class="py-3 px-4">Patient Full Name</th>
                <th class="py-3 px-4">DOB / Age / Sex</th>
                <th class="py-3 px-4">Phone (Cameroon)</th>
                <th class="py-3 px-4">Email (appointment notices)</th>
                <th class="py-3 px-4">Status</th>
                <th class="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-ccBorder text-sm">
              ${filtered.length === 0 ? `
                <tr>
                  <td colspan="7" class="py-8 text-center text-ccSlate">
                    ${state.patientSearchLoading ? 'Searching Patient Service…' : state.globalSearchQuery
    ? `No live patient records found for "<strong>${escapeHtml(state.globalSearchQuery)}</strong>".`
    : 'Search Patient Service to load live patient records. No fallback records are shown.'}
                  </td>
                </tr>
              ` : filtered.map(p => `
                <tr class="hover:bg-ccPrimarySubtle/40 transition ${p.status === 'INACTIVE' ? 'opacity-65 bg-slate-50' : ''}">
                  <td class="py-3 px-4 font-mono text-xs font-bold text-ccPrimary">
                    ${escapeHtml(p.clinicId || '—')}
                  </td>
                  <td class="py-3 px-4">
                    <div class="font-semibold text-ccInk">${escapeHtml(p.firstName)} ${escapeHtml(p.lastName)}</div>
                    <div class="text-xs text-ccSlate">${escapeHtml(p.address || '')}</div>
                  </td>
                  <td class="py-3 px-4 text-xs text-ccInk">
                    ${formatDateCM(p.dateOfBirth)} (${calcAge(p.dateOfBirth)}y) · <strong>${escapeHtml(p.sex || '—')}</strong>
                  </td>
                  <td class="py-3 px-4 font-mono text-xs text-ccInk">${escapeHtml(p.phoneNumber || '—')}</td>
                  <td class="py-3 px-4 text-xs ${p.email ? 'text-ccInk' : 'text-amber-700'}">${escapeHtml(p.email || 'Not on file')}</td>
                  <td class="py-3 px-4">
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${p.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}">
                      ${p.status}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-right">
                    <div class="inline-flex items-center gap-1.5">
                      <button onclick="openPatientProfile('${p.patientId}')" class="touch-target px-3 py-1.5 rounded-lg bg-ccPrimarySubtle text-ccPrimary hover:bg-ccGlow text-xs font-semibold">
                        Open 360°
                      </button>
                      <button onclick="openQrCardModal('${p.patientId}')" title="Print QR Wristband" class="touch-target p-2 rounded-lg border border-ccBorder text-ccSlate hover:text-ccInk">
                        <span class="material-symbols-rounded text-lg">qr_code_2</span>
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderPatientRegistrationForm() {
  return `
    <div class="space-y-5">
      <div class="flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <button onclick="state.patientSubView='directory'; render();" class="touch-target p-2 rounded-xl bg-white border border-ccBorder text-ccInk hover:bg-ccCanvas">
            <span class="material-symbols-rounded">arrow_back</span>
          </button>
          <div>
            <h1 class="text-xl font-bold text-ccInk">New Patient Registration (SCR-PAT-02)</h1>
            <p class="text-xs text-ccSlate">Generates permanent Clinic ID (CC-YYYY-NNNNNN) or Provisional UUID if offline</p>
          </div>
        </div>
      </div>

      <form id="patient-reg-form" onsubmit="handlePatientRegistrationSubmit(event)" class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-8 space-y-5">
          <!-- Card 1: Core Identity -->
          <div class="cc-card p-5 space-y-4">
            <h2 class="text-base font-bold text-ccInk border-b border-ccBorder pb-2.5">1. Patient Demographics (Mandatory)</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">First Name(s) *</label>
                <input type="text" name="firstName" placeholder="e.g. Claudette Bih" class="cc-input w-full" required />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Family / Last Name *</label>
                <input type="text" name="lastName" placeholder="e.g. Ndi" class="cc-input w-full" required />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Date of Birth (DD/MM/YYYY) *</label>
                <input type="date" name="dateOfBirth" max="2026-12-04" class="cc-input w-full" required />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Biological Sex *</label>
                <select name="sex" class="cc-input w-full" required>
                  <option value="FEMALE">FEMALE</option>
                  <option value="MALE">MALE</option>
                  <option value="OTHER">OTHER</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Blood Group</label>
                <select name="bloodGroup" class="cc-input w-full">
                  <option value="UNKNOWN">UNKNOWN</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Preferred Language</label>
                <select name="preferredLanguage" class="cc-input w-full">
                  <option value="en">English</option>
                  <option value="fr">Français</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Card 2: Contact & Next of Kin -->
          <div class="cc-card p-5 space-y-4">
            <h2 class="text-base font-bold text-ccInk border-b border-ccBorder pb-2.5">2. Contact & Next of Kin (Cameroon Format)</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Primary Phone (9 digits: 6XXXXXXXX) *</label>
                <input type="tel" name="phoneNumber" placeholder="677412890" class="cc-input w-full font-mono" required />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Email (optional; used for appointment notices)</label>
                <input type="email" name="email" placeholder="patient@example.com" maxlength="254" class="cc-input w-full" />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Alternate Phone (optional)</label>
                <input type="tel" name="alternatePhone" placeholder="6XXXXXXXX or 2XXXXXXXX" class="cc-input w-full font-mono" />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Village / Neighbourhood *</label>
                <input type="text" name="villageNeighbourhood" placeholder="e.g. Nkwen, Mile 3, Bamenda" class="cc-input w-full" required />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Residential Address (optional)</label>
                <input type="text" name="address" placeholder="Street or additional address" class="cc-input w-full" />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">National ID (optional)</label>
                <input type="text" name="nationalIdNumber" maxlength="50" class="cc-input w-full" />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Insurance Number (optional)</label>
                <input type="text" name="insuranceNumber" maxlength="50" class="cc-input w-full" />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Next of Kin Full Name *</label>
                <input type="text" name="nextOfKinName" placeholder="Emergency contact name" class="cc-input w-full" required />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Next of Kin Phone *</label>
                <input type="tel" name="nextOfKinPhone" placeholder="670112233" class="cc-input w-full font-mono" required />
              </div>
            </div>
          </div>
        </div>

        <!-- Right 4 Cols: ID Preview & Deduplication Notice -->
        <div class="lg:col-span-4 space-y-5">
          <div class="cc-card p-5 space-y-4">
            <h3 class="text-sm font-bold text-ccInk">Patient Photo & ID Assignment</h3>
            <div class="border-2 border-dashed border-ccBorderStrong rounded-xl p-6 text-center bg-ccCanvas/50">
              <span class="material-symbols-rounded text-4xl text-ccPrimary">photo_camera</span>
              <div class="text-xs font-semibold text-ccInk mt-2">Tablet Camera Capture (FR-PAT-03)</div>
              <div class="text-[11px] text-ccSlate mt-0.5">JPEG max 2 MB · Optional</div>
            </div>
            <div class="p-3.5 rounded-xl bg-ccPrimarySubtle/60 border border-ccGlow text-xs space-y-1">
              <div class="font-bold text-ccInk">Deduplication Guard Active</div>
              <p class="text-ccSlate">System checks exact Name + DOB and Phone Number before creating record (SRS-BRL-01). Try entering <strong>677412890</strong> to test the duplicate warning modal.</p>
            </div>
            <div class="flex flex-col gap-2.5 pt-2">
              <button type="submit" class="touch-target w-full h-12 rounded-xl bg-ccPrimary hover:bg-ccPrimaryHover text-white font-semibold text-sm shadow-xs flex items-center justify-center gap-2">
                <span class="material-symbols-rounded text-lg">check_circle</span> Complete Registration
              </button>
              <button type="button" onclick="state.patientSubView='directory'; render();" class="touch-target w-full rounded-xl border border-ccBorder text-sm font-medium text-ccSlate hover:text-ccInk">
                Cancel
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  `;
}

function renderPatientProfile360() {
  const p = state.patients.find(x => x.patientId === state.selectedPatientId) || state.patients[0];
  if (!p) {
    return `<div class="space-y-4">
      <button onclick="state.patientSubView='directory'; render();" class="touch-target px-3 py-1.5 rounded-xl bg-white border border-ccBorder text-xs font-semibold text-ccInk">Back to Directory</button>
      <div class="cc-card p-6 text-sm text-ccSlate">Load a live Patient Service record before opening the patient profile.</div>
    </div>`;
  }
  const patEncounters = state.encounters.filter(e => e.patientId === p.patientId);
  const patLabs = state.labRequests.filter(l => l.patientId === p.patientId);
  const patInvoices = state.invoices.filter(i => i.patientId === p.patientId);

  return `
    <div>
      <div class="mb-3">
        <button onclick="state.patientSubView='directory'; render();" class="touch-target px-3 py-1.5 rounded-xl bg-white border border-ccBorder text-xs font-semibold text-ccInk hover:bg-ccCanvas inline-flex items-center gap-1.5">
          <span class="material-symbols-rounded text-base">arrow_back</span> Back to Directory
        </button>
      </div>

      ${renderPatientContextHeader()}

      <!-- Material Tabs -->
      <div class="flex overflow-x-auto gap-2 mb-5 pb-1">
        ${[
          { id: 'overview', label: '1. Demographics & Overview', icon: 'person' },
          { id: 'encounters', label: `2. Clinical Encounters (${patEncounters.length})`, icon: 'stethoscope' },
          { id: 'labs', label: `3. Lab Results (${patLabs.length})`, icon: 'science' },
          { id: 'billing', label: `4. Billing & Invoices (${patInvoices.length})`, icon: 'receipt_long' }
        ].map(tab => `
          <button
            onclick="state.patientProfileTab='${tab.id}'; render();"
            class="touch-target px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition ${state.patientProfileTab === tab.id ? 'bg-ccInk text-white shadow-xs' : 'bg-white border border-ccBorder text-ccSlate hover:text-ccInk'}"
          >
            <span class="material-symbols-rounded text-base">${tab.icon}</span>
            <span>${tab.label}</span>
          </button>
        `).join('')}
      </div>

      ${state.patientProfileTab === 'overview' ? `
        <div class="cc-card p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="space-y-3 text-sm">
            <h3 class="font-bold text-ccInk border-b border-ccBorder pb-2">Registration & Contact Details</h3>
            <div class="flex justify-between"><span class="text-ccSlate">Permanent Clinic ID:</span><span class="font-mono font-bold text-ccPrimary">${escapeHtml(p.clinicId || '—')}</span></div>
            <div class="flex justify-between"><span class="text-ccSlate">Residential Address:</span><span class="font-medium">${escapeHtml(p.address || '—')}</span></div>
            <div class="flex justify-between"><span class="text-ccSlate">Primary Phone:</span><span class="font-mono font-medium">${escapeHtml(p.phoneNumber || '—')}</span></div>
            <div class="flex justify-between"><span class="text-ccSlate">Email:</span><span class="font-medium">${escapeHtml(p.email || 'Not on file')}</span></div>
            <div class="flex justify-between"><span class="text-ccSlate">Neighbourhood:</span><span class="font-medium">${escapeHtml(p.villageNeighbourhood || p.address || '—')}</span></div>
            <div class="flex justify-between"><span class="text-ccSlate">Next of Kin:</span><span class="font-medium">${escapeHtml(p.nextOfKinName || '—')} (${escapeHtml(p.nextOfKinPhone || '—')})</span></div>
            <div class="flex justify-between"><span class="text-ccSlate">Registered Date:</span><span>${formatDateCM(p.registeredAt)}</span></div>
          </div>
          <div class="space-y-3">
            <h3 class="font-bold text-ccInk border-b border-ccBorder pb-2">Quick Clinical Actions</h3>
            <div class="flex flex-wrap gap-3">
              ${['ADMIN', 'NURSE'].includes(state.currentRole) ? `
                <button onclick="openPatientEditModal('${p.patientId}')" class="touch-target px-4 py-2.5 rounded-xl border border-ccBorder text-xs font-semibold text-ccInk hover:bg-ccCanvas">Edit Patient Details</button>
              ` : ''}
              ${state.currentRole === 'ADMIN' && p.status === 'ACTIVE' ? `
                <button onclick="openPatientDeactivationModal('${p.patientId}')" class="touch-target px-4 py-2.5 rounded-xl border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50">Deactivate Record</button>
              ` : ''}
              ${ROLES[state.currentRole].nav.includes('consultation') ? `
                <button onclick="navigate('consultation')" class="touch-target px-4 py-2.5 rounded-xl bg-ccPrimary text-white text-xs font-semibold flex items-center gap-2">
                  <span class="material-symbols-rounded text-base">stethoscope</span> Open Consultation (EMR)
                </button>
              ` : ''}
              <button onclick="openQrCardModal('${p.patientId}')" class="touch-target px-4 py-2.5 rounded-xl border border-ccBorder text-xs font-semibold text-ccInk hover:bg-ccCanvas flex items-center gap-2">
                <span class="material-symbols-rounded text-base text-ccPrimary">print</span> Print Patient QR Card
              </button>
            </div>
            ${p.status === 'INACTIVE' ? `
              <div class="p-3 rounded-xl bg-slate-100 border border-slate-300 text-xs text-slate-700 mt-3">
                <strong>Deactivated Record (FR-PAT-08):</strong> ${p.deactivationReason || 'Archived by Admin.'}
              </div>
            ` : ''}
          </div>
        </div>
      ` : ''}

      ${state.patientProfileTab === 'encounters' ? `
        <div class="space-y-4">
          ${patEncounters.length === 0 ? `<div class="cc-card p-6 text-sm text-ccSlate">No recorded consultations for this patient yet.</div>` : patEncounters.map(enc => `
            <div class="cc-card p-5 space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="font-mono text-xs font-bold text-ccPrimary">${enc.encounterId}</span>
                  <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${enc.status === 'FINALIZED' ? 'bg-slate-200 text-ccInk' : 'bg-emerald-100 text-emerald-800'}">${enc.status}</span>
                </div>
                <span class="text-xs text-ccSlate">${enc.startedAt} · ${enc.doctorName}</span>
              </div>
              <p class="text-sm text-ccInk"><strong>Assessment:</strong> ${enc.soapAssessment || '—'}</p>
              <div class="flex flex-wrap gap-1.5 pt-1">
                ${enc.diagnoses.map(d => `<span class="px-2.5 py-1 rounded-lg bg-ccPrimarySubtle text-ccInk text-xs font-mono font-semibold">${d.code}: ${d.desc}</span>`).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${state.patientProfileTab === 'labs' ? `
        <div class="cc-card p-5">
          <div class="space-y-3">
            ${patLabs.length === 0 ? `<p class="text-sm text-ccSlate">No laboratory investigations recorded.</p>` : patLabs.map(l => `
              <div class="p-4 rounded-xl border border-ccBorder flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div class="font-bold text-sm text-ccInk">${l.testName}</div>
                  <div class="text-xs text-ccSlate">${l.requestedAt} · Status: <strong>${l.status}</strong></div>
                </div>
                ${l.status === 'VALIDATED' || state.currentRole === 'LABORATORY' ? `
                  <div class="text-xs font-mono bg-ccCanvas px-3 py-2 rounded-lg">
                    ${l.parameters.map(pr => `${pr.name}: <strong>${pr.value || 'Pending'}</strong>`).join(' | ')}
                  </div>
                ` : `<span class="text-xs text-amber-700 font-semibold">Pending Lab Validation (BR-LAB-01)</span>`}
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${state.patientProfileTab === 'billing' ? `
        <div class="cc-card p-5 space-y-3">
          ${patInvoices.map(inv => {
            const { total, balance } = getInvoiceTotals(inv);
            return `
              <div class="p-4 rounded-xl border border-ccBorder flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div class="font-mono text-xs font-bold text-ccPrimary">${inv.invoiceId} · ${formatDateCM(inv.visitDate)}</div>
                  <div class="text-sm font-bold text-ccInk mt-0.5">Total: ${formatXAF(total)} · Balance Due: ${formatXAF(balance)}</div>
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-bold ${inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${inv.status}</span>
              </div>
            `;
          }).join('')}
        </div>
      ` : ''}
    </div>
  `;
}

// --- M2: Live Outpatient Queue Board (SCR-APT-01) ---
function renderQueueView() {
  const waiting = state.queue.filter(q => q.status === 'WAITING');
  const called = state.queue.filter(q => q.status === 'CALLED');
  const inConsult = state.queue.filter(q => q.status === 'IN_CONSULTATION');

  const renderCard = (item, ctaLabel, ctaIcon) => `
    <div class="bg-white rounded-xl border border-ccBorder p-4 shadow-xs border-l-4 ${item.priority === 'URGENT' ? 'border-l-red-600' : 'border-l-ccPrimary'} space-y-3">
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <div class="w-11 h-11 rounded-xl bg-ccInk text-white font-mono font-bold text-base flex items-center justify-center shrink-0">
            #${String(item.queueNumber).padStart(2, '0')}
          </div>
          <div>
            <div class="font-bold text-sm text-ccInk">${item.patientName}</div>
            <div class="font-mono text-[11px] text-ccSlate">${item.clinicId}</div>
          </div>
        </div>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${item.visitType === 'WALK_IN' ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'}">
          ${item.visitType === 'WALK_IN' ? 'WALK-IN' : 'BOOKED'}
        </span>
      </div>
      <div class="flex items-center justify-between text-xs text-ccSlate">
        <span>${item.department}</span>
        <span>Wait: <strong class="text-ccInk">${item.waitMinutes}m</strong> (Arr ${item.arrivedAt})</span>
      </div>
      ${ctaLabel ? `<button onclick="advanceQueueStatus('${item.queueId}')" class="touch-target w-full h-11 rounded-xl bg-ccPrimary hover:bg-ccPrimaryHover text-white text-xs font-semibold flex items-center justify-center gap-2 transition">
        <span class="material-symbols-rounded text-base">${ctaIcon}</span><span>${ctaLabel}</span>
      </button>` : `<div class="rounded-lg bg-emerald-50 p-2 text-center text-xs text-emerald-800">Consultation started. The API has no completion operation.</div>`}
      ${item.status === 'WAITING' && state.currentRole === 'NURSE' ? `<button onclick="cancelQueueEntry('${item.queueId}')" class="touch-target w-full rounded-lg border border-red-200 py-2 text-xs font-semibold text-red-700">Cancel queue entry</button>` : ''}
    </div>
  `;

  return `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-ccInk">Real-Time Outpatient Queue Board (M2)</h1>
          <p class="text-xs sm:text-sm text-ccSlate mt-0.5">Live queue actions: call, start consultation, and Nurse cancellation. No completion endpoint is exposed.</p>
        </div>
        ${['NURSE', 'ADMIN'].includes(state.currentRole) ? `<button onclick="openWalkInModal()" class="touch-target px-4 py-2.5 rounded-xl bg-ccPrimary hover:bg-ccPrimaryHover text-white text-sm font-semibold flex items-center gap-2 shadow-xs">
          <span class="material-symbols-rounded text-lg">confirmation_number</span> Issue Walk-In Token
        </button>` : ''}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <!-- Column 1: Waiting -->
        <div class="bg-slate-200/60 rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between px-1">
            <h2 class="text-sm font-bold text-ccInk flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Waiting Triage / OPD
            </h2>
            <span class="px-2.5 py-0.5 rounded-full bg-white text-xs font-bold text-ccInk">${waiting.length}</span>
          </div>
          ${waiting.length === 0 ? `<div class="p-6 text-center text-xs text-ccSlate bg-white/60 rounded-xl">No patients waiting</div>` : waiting.map(q => renderCard(q, t('callNext'), 'campaign')).join('')}
        </div>

        <!-- Column 2: Called -->
        <div class="bg-sky-100/50 rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between px-1">
            <h2 class="text-sm font-bold text-ccInk flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-sky-600"></span> Called (Proceeding to Room)
            </h2>
            <span class="px-2.5 py-0.5 rounded-full bg-white text-xs font-bold text-ccInk">${called.length}</span>
          </div>
          ${called.length === 0 ? `<div class="p-6 text-center text-xs text-ccSlate bg-white/60 rounded-xl">No patients currently called</div>` : called.map(q => renderCard(q, t('startConsult'), 'stethoscope')).join('')}
        </div>

        <!-- Column 3: In Consultation -->
        <div class="bg-emerald-100/50 rounded-2xl p-4 space-y-3">
          <div class="flex items-center justify-between px-1">
            <h2 class="text-sm font-bold text-ccInk flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-600"></span> In Consultation
            </h2>
            <span class="px-2.5 py-0.5 rounded-full bg-white text-xs font-bold text-ccInk">${inConsult.length}</span>
          </div>
          ${inConsult.length === 0 ? `<div class="p-6 text-center text-xs text-ccSlate bg-white/60 rounded-xl">Consultation room available</div>` : inConsult.map(q => renderCard(q, null, '')).join('')}
        </div>
      </div>
    </div>
  `;
}

// --- M2: Appointments & Scheduling View (SCR-APT-02) ---
function renderAppointmentsView() {
  const today = new Date().toISOString().slice(0, 10);
  const doctors = state.users.filter(user => user.role === 'DOCTOR' && user.isActive !== false);
  return `
    <div class="space-y-5">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-ccInk">Appointment Schedule & Booking (SCR-APT-02)</h1>
        <p class="text-xs sm:text-sm text-ccSlate mt-0.5">Appointments and queue lifecycle are loaded from Appointment Service. Patient IDs must be valid backend UUIDs.</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Left 8 Cols: Scheduled Appointments List -->
        <div class="lg:col-span-8 cc-card p-5 space-y-4">
          <h2 class="text-base font-bold text-ccInk">Upcoming & Today's Booked Appointments</h2>
          ${state.currentRole === 'NURSE' ? `<form onsubmit="searchAppointmentsByPatient(event)" class="flex gap-2"><input name="patientId" value="${escapeHtml(state.appointmentPatientFilter)}" placeholder="Patient Service UUID" class="cc-input flex-1 font-mono" required /><button class="touch-target px-3 py-2 rounded-lg bg-ccInk text-white text-xs font-semibold">Find</button></form>` : ''}
          <div class="overflow-x-auto rounded-xl border border-ccBorder">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-ccInk text-white text-xs">
                  <th class="py-3 px-4">Date & Slot</th>
                  <th class="py-3 px-4">Patient</th>
                  <th class="py-3 px-4">Reason / Type</th>
                  <th class="py-3 px-4">Status</th>
                  <th class="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-ccBorder text-sm">
                ${state.appointments.length ? state.appointments.map(a => `
                  <tr>
                    <td class="py-3 px-4 font-mono text-xs font-bold text-ccInk">${formatDateCM(a.date)} · ${a.timeSlot}</td>
                    <td class="py-3 px-4">
                      <div class="font-semibold text-ccInk">${a.patientName}</div>
                      <div class="text-[11px] text-ccSlate">${a.patientEmail || 'No email on file'}</div>
                    </td>
                    <td class="py-3 px-4 text-xs text-ccSlate">${a.type}</td>
                    <td class="py-3 px-4">
                      <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${a.status === 'CANCELLED' ? 'bg-slate-200 text-slate-700' : a.status === 'SCHEDULED' ? 'bg-sky-100 text-sky-800' : 'bg-emerald-100 text-emerald-800'}">${a.status}</span>
                    </td>
                    <td class="py-3 px-4 text-right">
                      ${a.status === 'SCHEDULED' ? `
                        <div class="inline-flex items-center gap-1">
                          <button onclick="checkInAppointment('${a.appointmentId}')" class="touch-target px-3 py-1.5 rounded-lg bg-ccPrimary text-white text-xs font-semibold">Check In</button>
                          <button onclick="openRescheduleModal('${a.appointmentId}')" class="touch-target px-3 py-1.5 rounded-lg border border-ccBorder text-xs font-semibold">Reschedule</button>
                          <button onclick="openCancelAppointmentModal('${a.appointmentId}')" class="touch-target px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-semibold">Cancel</button>
                          <button onclick="markAppointmentNoShow('${a.appointmentId}')" class="touch-target px-3 py-1.5 rounded-lg border border-amber-200 text-amber-800 text-xs font-semibold">No show</button>
                        </div>
                      ` : `<span class="text-xs text-ccSlate">${a.status === 'CANCELLED' ? (a.cancellationReason || 'Cancelled') : a.status}</span>`}
                    </td>
                  </tr>
                `).join('') : `<tr><td colspan="5" class="p-5 text-sm text-ccSlate">No appointments are loaded for this API filter. ${state.currentRole === 'NURSE' ? 'Search by Patient Service UUID above.' : 'The Appointment Service returned an empty list.'}</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Right 4 Cols: Book New Appointment Panel -->
        <div class="lg:col-span-4 cc-card p-5 space-y-4">
          <h2 class="text-base font-bold text-ccInk">Book New Appointment</h2>
          <form onsubmit="submitNewAppointment(event)" class="space-y-3.5">
            <div>
              <label class="block text-xs font-medium text-ccSlate mb-1">Patient Service UUID *</label>
              <input name="patientId" type="text" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" class="cc-input w-full font-mono" required />
              <p class="text-[11px] text-ccSlate mt-1">The Patient Service gateway path is currently unavailable; local fallback IDs cannot be booked.</p>
            </div>
            <div>
              <label class="block text-xs font-medium text-ccSlate mb-1">Assigned Doctor *</label>
              ${state.currentRole === 'ADMIN' ? `<select name="doctorId" class="cc-input w-full" required>${doctors.map(doctor => `<option value="${escapeHtml(doctor.userId)}">${escapeHtml(doctor.fullName)}</option>`).join('')}</select>` : `<input name="doctorId" type="text" placeholder="Doctor account UUID" class="cc-input w-full font-mono" required />`}
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1">Date *</label>
                <input type="date" name="date" min="${today}" value="${today}" class="cc-input w-full" required />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1">Time Slot *</label>
                <select name="timeSlot" class="cc-input w-full">
                  <option value="08:30">08:30</option>
                  <option value="09:00">09:00</option>
                  <option value="10:30">10:30</option>
                  <option value="11:00">11:00</option>
                  <option value="14:30">14:30</option>
                </select>
              </div>
            </div>
            <div>
              <label class="block text-xs font-medium text-ccSlate mb-1">Visit Reason / Clinic *</label>
              <input type="text" name="type" placeholder="e.g. General OPD Follow-up" class="cc-input w-full" required />
            </div>
            <button type="submit" class="touch-target w-full h-11 rounded-xl bg-ccPrimary hover:bg-ccPrimaryHover text-white text-sm font-semibold">
            Book Appointment
            </button>
            <p class="text-[11px] leading-relaxed text-ccSlate">The service validates clinic hours, available slots, active patient and Doctor UUIDs. Reminder delivery depends on backend configuration.</p>
          </form>
        </div>
      </div>
    </div>
  `;
}

function renderConsultationView() {
  const enc = getActiveEncounter();
  const isLocked = enc.status === 'FINALIZED';
  const bmi = (enc.vitals.weight && enc.vitals.height)
    ? (enc.vitals.weight / Math.pow(enc.vitals.height / 100, 2)).toFixed(1)
    : '—';

  const icdMatches = state.icd10Query.trim().length >= 2
    ? ICD10_CATALOGUE.filter(c =>
        c.code.toLowerCase().includes(state.icd10Query.toLowerCase()) ||
        c.desc.toLowerCase().includes(state.icd10Query.toLowerCase())
      )
    : [];

  const patientValidatedLabs = state.labRequests.filter(l => l.patientId === enc.patientId);

  return `
    <div>
      <!-- Patient Switcher Bar for Doctor Convenience -->
      <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold text-ccSlate">Consulting Patient:</span>
          <select onchange="state.selectedPatientId = this.value; render();" class="cc-input h-10 text-xs font-bold">
            ${state.patients.filter(p => p.status === 'ACTIVE').map(p => `
              <option value="${p.patientId}" ${p.patientId === state.selectedPatientId ? 'selected' : ''}>
                ${p.clinicId} — ${p.firstName} ${p.lastName}
              </option>
            `).join('')}
          </select>
        </div>
        <div class="flex items-center gap-2">
          <span class="font-mono text-xs px-2.5 py-1 rounded-lg bg-white border border-ccBorder text-ccInk">${enc.encounterId}</span>
          ${isLocked ? `
            <span class="px-3 py-1 rounded-full bg-slate-800 text-white text-xs font-bold flex items-center gap-1">
              <span class="material-symbols-rounded text-sm">lock</span> FINALIZED & LOCKED
            </span>
            ${state.currentRole === 'ADMIN' ? `
              <button onclick="unlockEncounterAdmin()" class="touch-target px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-semibold flex items-center gap-1">
                <span class="material-symbols-rounded text-sm">lock_open</span> Admin Unlock
              </button>
            ` : ''}
          ` : `
            <button onclick="finalizeEncounter()" class="touch-target px-4 py-2 rounded-xl bg-ccInk hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs">
              <span class="material-symbols-rounded text-base text-ccGlow">lock</span> ${t('finalizeLock')}
            </button>
          `}
        </div>
      </div>

      ${renderPatientContextHeader()}

      ${isLocked ? `
        <div class="mb-5 p-4 rounded-xl bg-slate-800 text-white text-xs flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <span class="material-symbols-rounded text-ccGlow">verified_user</span>
            <span><strong>LOCKED CLINICAL RECORD (FR-CLN-09 / SRS-BRL-03):</strong> Finalized by ${enc.doctorName} at ${enc.finalizedAt}. Read-only to preserve clinical integrity.</span>
          </div>
        </div>
      ` : ''}

      <!-- 2-Pane Split Layout: Left 68% Clinical Canvas | Right 32% History & Validated Labs -->
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div class="xl:col-span-8 space-y-5">
          <!-- Card 1: Triage & Vital Signs (SUB-CLN-01) -->
          <div class="cc-card p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-ccBorder pb-2.5">
              <div class="flex items-center gap-2">
                <span class="material-symbols-rounded text-ccPrimary">monitor_heart</span>
                <h3 class="text-base font-bold text-ccInk">Triage & Vital Signs (FR-CLN-04)</h3>
              </div>
              <span class="text-[11px] text-ccSlate">Recorded by ${enc.vitals.recordedBy} · ${enc.vitals.recordedAt}</span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label class="block text-[11px] font-medium text-ccSlate mb-1">BP Systolic / Diastolic</label>
                <div class="flex items-center gap-1">
                  <input type="number" ${isLocked ? 'disabled' : ''} value="${enc.vitals.bpSys}" onchange="updateVitalField('bpSys', this.value)" class="cc-input h-10 w-full px-2 font-mono text-sm" />
                  <span class="text-ccSlate">/</span>
                  <input type="number" ${isLocked ? 'disabled' : ''} value="${enc.vitals.bpDia}" onchange="updateVitalField('bpDia', this.value)" class="cc-input h-10 w-full px-2 font-mono text-sm" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-medium text-ccSlate mb-1">Temperature (°C)</label>
                <input type="number" step="0.1" ${isLocked ? 'disabled' : ''} value="${enc.vitals.temp}" onchange="updateVitalField('temp', this.value)" class="cc-input h-10 w-full font-mono text-sm ${enc.vitals.temp >= 38.0 ? 'border-red-500 bg-red-50/40 text-red-900 font-bold' : ''}" />
              </div>
              <div>
                <label class="block text-[11px] font-medium text-ccSlate mb-1">Pulse (bpm)</label>
                <input type="number" ${isLocked ? 'disabled' : ''} value="${enc.vitals.pulse}" onchange="updateVitalField('pulse', this.value)" class="cc-input h-10 w-full font-mono text-sm" />
              </div>
              <div>
                <label class="block text-[11px] font-medium text-ccSlate mb-1">SpO2 (%)</label>
                <input type="number" ${isLocked ? 'disabled' : ''} value="${enc.vitals.spo2}" onchange="updateVitalField('spo2', this.value)" class="cc-input h-10 w-full font-mono text-sm" />
              </div>
              <div>
                <label class="block text-[11px] font-medium text-ccSlate mb-1">Weight (kg)</label>
                <input type="number" step="0.1" ${isLocked ? 'disabled' : ''} value="${enc.vitals.weight}" onchange="updateVitalField('weight', this.value)" class="cc-input h-10 w-full font-mono text-sm" />
              </div>
              <div>
                <label class="block text-[11px] font-medium text-ccSlate mb-1">Height (cm)</label>
                <input type="number" ${isLocked ? 'disabled' : ''} value="${enc.vitals.height}" onchange="updateVitalField('height', this.value)" class="cc-input h-10 w-full font-mono text-sm" />
              </div>
              <div class="col-span-2 flex items-end">
                <div class="w-full h-10 px-3 rounded-lg bg-ccPrimarySubtle/60 border border-ccGlow flex items-center justify-between text-xs">
                  <span class="text-ccSlate font-medium">Auto-Computed BMI:</span>
                  <span class="font-mono font-bold text-ccInk">${bmi} kg/m²</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Card 2: Structured SOAP Note & Offline ICD-10 Coding (SUB-CLN-02) -->
          <div class="cc-card p-5 space-y-4">
            <div class="flex items-center justify-between border-b border-ccBorder pb-2.5">
              <div class="flex items-center gap-2">
                <span class="material-symbols-rounded text-ccPrimary">clinical_notes</span>
                <h3 class="text-base font-bold text-ccInk">Structured SOAP Clinical Note & ICD-10 Coding</h3>
              </div>
              <span class="text-[11px] text-emerald-700 font-semibold">Auto-saved locally</span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-ccInk mb-1">S — Subjective (Presenting Complaints)</label>
                <textarea rows="3" ${isLocked ? 'disabled' : ''} oninput="updateEncounterField('soapSubjective', this.value)" class="cc-textarea w-full text-xs leading-relaxed">${enc.soapSubjective}</textarea>
              </div>
              <div>
                <label class="block text-xs font-bold text-ccInk mb-1">O — Objective (Physical Examination)</label>
                <textarea rows="3" ${isLocked ? 'disabled' : ''} oninput="updateEncounterField('soapObjective', this.value)" class="cc-textarea w-full text-xs leading-relaxed">${enc.soapObjective}</textarea>
              </div>
              <div>
                <label class="block text-xs font-bold text-ccInk mb-1">A — Assessment (Clinical Impression)</label>
                <textarea rows="3" ${isLocked ? 'disabled' : ''} oninput="updateEncounterField('soapAssessment', this.value)" class="cc-textarea w-full text-xs leading-relaxed">${enc.soapAssessment}</textarea>
              </div>
              <div>
                <label class="block text-xs font-bold text-ccInk mb-1">P — Plan (Treatment & Follow-up)</label>
                <textarea rows="3" ${isLocked ? 'disabled' : ''} oninput="updateEncounterField('soapPlan', this.value)" class="cc-textarea w-full text-xs leading-relaxed">${enc.soapPlan}</textarea>
              </div>
            </div>

            <!-- Offline Bundled ICD-10 Search & Tagging (FR-CLN-03) -->
            <div class="pt-3 border-t border-ccBorder space-y-2.5">
              <label class="block text-xs font-bold text-ccInk">ICD-10 Diagnosis Codes (Bundled Offline WHO Index) *</label>
              ${!isLocked ? `
                <div class="relative">
                  <input
                    type="text"
                    value="${state.icd10Query}"
                    oninput="state.icd10Query = this.value; render();"
                    placeholder="Search ICD-10 by keyword or code (e.g. Malaria, B50, Hypertension, Typhoid)..."
                    class="cc-input w-full text-xs"
                  />
                  ${icdMatches.length > 0 ? `
                    <div class="mt-1 bg-white border border-ccBorderStrong rounded-xl shadow-lg max-h-48 overflow-y-auto divide-y divide-ccBorder">
                      ${icdMatches.map(m => `
                        <button type="button" onclick="addIcd10Diagnosis('${m.code}')" class="w-full px-3.5 py-2.5 text-left hover:bg-ccPrimarySubtle flex items-center justify-between text-xs">
                          <span><strong class="font-mono text-ccPrimary">${m.code}</strong> — ${m.desc}</span>
                          <span class="text-[10px] px-2 py-0.5 rounded bg-ccCanvas text-ccSlate">${m.category}</span>
                        </button>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>
              ` : ''}
              <div class="flex flex-wrap gap-2 pt-1">
                ${enc.diagnoses.map(d => `
                  <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-ccPrimarySubtle border border-ccGlow text-xs text-ccInk">
                    <span class="px-1.5 py-0.2 rounded bg-ccPrimary text-white text-[10px] font-bold">${d.type}</span>
                    <strong class="font-mono text-ccPrimary">${d.code}</strong>
                    <span>${d.desc}</span>
                    ${!isLocked ? `<button onclick="removeIcd10Diagnosis('${d.code}')" class="text-ccSlate hover:text-red-700 font-bold ml-1">×</button>` : ''}
                  </span>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Card 3: Prescriptions & Lab Orders Action Bar -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="cc-card p-5 space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-ccInk flex items-center gap-1.5">
                  <span class="material-symbols-rounded text-ccPrimary text-lg">medication</span> Electronic Prescriptions (${enc.prescriptions.length})
                </h3>
                ${!isLocked ? `
                  <button onclick="openPrescriptionDrawer()" class="touch-target px-3 py-1.5 rounded-lg bg-ccPrimary text-white text-xs font-semibold hover:bg-ccPrimaryHover">
                    + Prescribe
                  </button>
                ` : ''}
              </div>
              <div class="space-y-2">
                ${enc.prescriptions.map(rx => `
                  <div class="p-2.5 rounded-lg bg-ccCanvas/70 border border-ccBorder text-xs">
                    <div class="font-bold text-ccInk">${rx.drugName}</div>
                    <div class="text-ccSlate mt-0.5">${rx.dosage} · ${rx.frequency} · ${rx.duration} (Qty: ${rx.qty})</div>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="cc-card p-5 space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-ccInk flex items-center gap-1.5">
                  <span class="material-symbols-rounded text-ccPrimary text-lg">biotech</span> Lab Investigations (${enc.labOrders.length})
                </h3>
                ${!isLocked ? `
                  <button onclick="openLabOrderDrawer()" class="touch-target px-3 py-1.5 rounded-lg bg-ccPrimary text-white text-xs font-semibold hover:bg-ccPrimaryHover">
                    + Order Lab
                  </button>
                ` : ''}
              </div>
              <div class="space-y-2">
                ${enc.labOrders.map(lo => `
                  <div class="p-2.5 rounded-lg bg-ccCanvas/70 border border-ccBorder text-xs flex items-center justify-between gap-2">
                    <div>
                      <div class="font-bold text-ccInk">${lo.testName}</div>
                      <div class="text-ccSlate font-mono text-[11px]">${lo.labRequestId} · ${lo.urgency}</div>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${lo.status === 'VALIDATED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${lo.status}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Right 32% Sticky Reference Rail: Validated Lab Results & Prior Visits (FR-CLN-08) -->
        <div class="xl:col-span-4 space-y-5">
          <div class="cc-card p-5 space-y-3">
            <div class="flex items-center justify-between border-b border-ccBorder pb-2.5">
              <h3 class="text-sm font-bold text-ccInk flex items-center gap-1.5">
                <span class="material-symbols-rounded text-ccPrimary text-lg">science</span> Validated Lab Results (FR-CLN-08)
              </h3>
            </div>
            ${patientValidatedLabs.map(lab => `
              <div class="p-3.5 rounded-xl border ${lab.status === 'VALIDATED' ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-200 bg-amber-50/40'} space-y-2">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-bold text-ccInk">${lab.testName}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${lab.status === 'VALIDATED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${lab.status}</span>
                </div>
                ${lab.status === 'VALIDATED' ? `
                  <div class="space-y-1 pt-1">
                    ${lab.parameters.map(pr => `
                      <div class="flex justify-between text-xs font-mono">
                        <span class="text-ccSlate">${pr.name}:</span>
                        <span class="${pr.abnormal ? 'text-red-700 font-bold' : 'text-ccInk'}">${pr.value} ${pr.abnormal ? '⚠' : ''}</span>
                      </div>
                    `).join('')}
                  </div>
                  <div class="text-[11px] text-ccSlate pt-1 border-t border-emerald-200/60">Validated by ${lab.validatedBy}</div>
                ` : `
                  <div class="text-xs text-amber-800">Results hidden until Laboratory validation completes (BR-LAB-01).</div>
                `}
              </div>
            `).join('')}
          </div>

          <div class="cc-card p-5 space-y-3">
            <h3 class="text-sm font-bold text-ccInk border-b border-ccBorder pb-2.5">Chronological Visit History</h3>
            ${state.encounters.filter(e => e.patientId === enc.patientId && e.encounterId !== enc.encounterId).map(prev => `
              <div class="p-3 rounded-xl bg-ccCanvas/70 border border-ccBorder text-xs space-y-1">
                <div class="flex justify-between font-bold text-ccInk">
                  <span>${prev.encounterType} Visit</span>
                  <span class="font-mono text-ccPrimary">${prev.startedAt.split(' ')[0]}</span>
                </div>
                <p class="text-ccSlate">${prev.soapAssessment}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

// --- M4: Laboratory Worklist & Validation View (SCR-LAB-01 / SCR-LAB-02) ---
function renderLaboratoryCatalogueView() {
  const tests = state.testCatalogue.filter(test =>
    `${test.testCode} ${test.testName} ${test.specimenType}`.toLowerCase().includes(state.testCatalogueSearch.toLowerCase())
  );
  return `
    <div class="space-y-4">
      <div class="flex items-center justify-between gap-3">
        <div><h2 class="text-lg font-bold text-ccInk">Laboratory test catalogue</h2><p class="text-xs text-ccSlate">Catalogue reads are live. Admins can add, update, and deactivate tests.</p></div>
        <div class="flex gap-2">${state.currentRole === 'ADMIN' ? `<button onclick="openTestCatalogueModal()" class="touch-target px-4 py-2 rounded-xl bg-ccPrimary text-white text-xs font-semibold">Add test</button>` : ''}<button onclick="state.labTab='worklist'; render();" class="touch-target px-4 py-2 rounded-xl border border-ccBorder text-xs font-semibold">Back to worklist</button></div>
      </div>
      <input value="${escapeHtml(state.testCatalogueSearch)}" oninput="state.testCatalogueSearch=this.value; render();" placeholder="Search by test code, name, or specimen" class="cc-input w-full" />
      <div class="cc-card overflow-x-auto rounded-xl border border-ccBorder">
        <table class="w-full text-left"><thead><tr class="bg-ccInk text-white text-xs"><th class="p-3">Code</th><th class="p-3">Test</th><th class="p-3">Specimen</th><th class="p-3">Turnaround</th><th class="p-3">Reference range</th><th class="p-3">Status</th>${state.currentRole === 'ADMIN' ? '<th class="p-3 text-right">Admin</th>' : ''}</tr></thead>
          <tbody class="divide-y divide-ccBorder text-xs">${tests.length ? tests.map(test => `<tr><td class="p-3 font-mono">${escapeHtml(test.testCode)}</td><td class="p-3 font-semibold">${escapeHtml(test.testName)}</td><td class="p-3">${escapeHtml(test.specimenType)}</td><td class="p-3">${test.turnaroundTimeMinutes ? `${test.turnaroundTimeMinutes} min` : '—'}</td><td class="p-3">${test.referenceRangeLow ?? '—'} – ${test.referenceRangeHigh ?? '—'} ${escapeHtml(test.referenceRangeUnit || '')}</td><td class="p-3">${test.isActive ? 'ACTIVE' : 'INACTIVE'}</td>${state.currentRole === 'ADMIN' ? `<td class="p-3 text-right"><div class="inline-flex gap-1"><button onclick="openTestCatalogueModal('${test.testId}')" class="touch-target px-3 py-1.5 rounded-lg border border-ccBorder">Edit</button>${test.isActive ? `<button onclick="deactivateTestCatalogue('${test.testId}')" class="touch-target px-3 py-1.5 rounded-lg border border-red-200 text-red-700">Deactivate</button>` : ''}</div></td>` : ''}</tr>`).join('') : `<tr><td colspan="${state.currentRole === 'ADMIN' ? 7 : 6}" class="p-5 text-ccSlate">No tests returned by Laboratory Service.</td></tr>`}</tbody>
        </table>
      </div>
    </div>
  `;
}

function renderLaboratoryView() {
  if (state.labTab === 'catalogue') return renderLaboratoryCatalogueView();
  const list = state.labRequests.filter(r => state.labFilter === 'ALL' || r.status === state.labFilter);

  return `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-ccInk">Laboratory Worklist & Result Validation (M4)</h1>
          <p class="text-xs sm:text-sm text-ccSlate mt-0.5">Live Laboratory Service worklist, result entry, and validation.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button onclick="state.labTab='catalogue'; render();" class="touch-target px-3.5 py-2 rounded-xl text-xs font-semibold border border-ccBorder bg-white">Test catalogue</button>
          ${['ALL', 'REQUESTED', 'SPECIMEN_RECEIVED', 'IN_PROGRESS', 'RESULT_PENDING_VALIDATION', 'VALIDATED', 'AVAILABLE', 'CANCELLED'].map(st => `
            <button onclick="state.labFilter='${st}'; render();" class="touch-target px-3.5 py-2 rounded-xl text-xs font-semibold transition ${state.labFilter === st ? 'bg-ccInk text-white' : 'bg-white border border-ccBorder text-ccSlate hover:text-ccInk'}">
              ${st.replace('_', ' ')}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="cc-card p-5">
        <div class="overflow-x-auto rounded-xl border border-ccBorder">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-ccInk text-white text-xs">
                <th class="py-3 px-4">Request ID & Time</th>
                <th class="py-3 px-4">Urgency</th>
                <th class="py-3 px-4">Patient</th>
                <th class="py-3 px-4">Investigation & Specimen</th>
                <th class="py-3 px-4">Status</th>
                <th class="py-3 px-4 text-right">Workflow Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-ccBorder text-sm">
              ${list.map(r => `
                <tr class="${r.urgency === 'STAT' && r.status !== 'VALIDATED' ? 'bg-red-50/40' : 'hover:bg-ccPrimarySubtle/30'}">
                  <td class="py-3 px-4">
                    <div class="font-mono text-xs font-bold text-ccPrimary">${r.labRequestId}</div>
                    <div class="text-[11px] text-ccSlate">${r.requestedAt}</div>
                  </td>
                  <td class="py-3 px-4">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${r.urgency === 'STAT' ? 'bg-red-100 text-red-800' : r.urgency === 'URGENT' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}">
                      ${r.urgency}
                    </span>
                  </td>
                  <td class="py-3 px-4">
                    <div class="font-semibold text-ccInk">${r.patientName}</div>
                    <div class="font-mono text-[11px] text-ccSlate">${r.clinicId}</div>
                  </td>
                  <td class="py-3 px-4">
                    <div class="font-medium text-ccInk">${r.testName}</div>
                    <div class="text-xs text-ccSlate">${r.specimenType} · Req: ${r.doctorName}</div>
                  </td>
                  <td class="py-3 px-4">
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      ['VALIDATED', 'AVAILABLE'].includes(r.status) ? 'bg-emerald-100 text-emerald-800' :
                      r.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'
                    }">
                      ${r.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-right">
                    ${r.status === 'REQUESTED' ? `
                      <button onclick="progressLabRequest('${r.labRequestId}')" class="touch-target px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold">
                        Receive Specimen
                      </button>
                    ` : ['VALIDATED', 'AVAILABLE', 'CANCELLED'].includes(r.status) ? `
                      <button onclick="openLabResultModal('${r.labRequestId}')" class="touch-target px-3.5 py-2 rounded-xl border border-ccBorder bg-white text-ccInk text-xs font-semibold hover:bg-ccCanvas">
                        View Validated Report
                      </button>
                    ` : `
                      <button onclick="openLabResultModal('${r.labRequestId}')" class="touch-target px-3.5 py-2 rounded-xl bg-ccPrimary hover:bg-ccPrimaryHover text-white text-xs font-semibold">
                        Enter & Validate Results
                      </button>
                    `}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

// --- M5: Pharmacy Dispensing & Unit Inventory View (SCR-PHA-01 / SCR-PHA-02) ---
function renderPharmacyView() {
  const activeRx = state.prescriptions.find(r => r.prescriptionId === state.selectedPrescriptionId) || state.prescriptions[0];
  const lowStockItems = state.medicines.filter(m => m.stockQty <= m.minThreshold);
  const filteredMedicines = state.medicines.filter(medicine =>
    `${medicine.brandName} ${medicine.genericName} ${medicine.category || ''}`.toLowerCase().includes(state.pharmacySearch.toLowerCase())
  );
  if (!activeRx && state.pharmacyTab === 'dispense') {
    return `
      <div class="space-y-5">
        <div><h1 class="text-xl sm:text-2xl font-bold text-ccInk">Pharmacy Dispensing & Unit Inventory (M5)</h1><p class="text-xs text-ccSlate mt-1">Pharmacy inventory is loaded from Pharmacy Service.</p></div>
        <div class="flex gap-2"><button onclick="state.pharmacyTab='dispense'; render();" class="touch-target px-4 py-2 rounded-xl bg-ccInk text-white text-xs font-semibold">Prescription Queue (0)</button><button onclick="state.pharmacyTab='inventory'; render();" class="touch-target px-4 py-2 rounded-xl border border-ccBorder text-xs font-semibold">Unit Stock (${lowStockItems.length} alerts)</button><button onclick="state.pharmacyTab='catalogue'; render();" class="touch-target px-4 py-2 rounded-xl border border-ccBorder text-xs font-semibold">Formulary & Movements</button></div>
        <div class="cc-card p-6 text-sm text-ccSlate">No prescriptions are available from the Pharmacy Service. Prescription creation is an internal event from Clinical Service, which has no public create endpoint exposed to this frontend.</div>
      </div>
    `;
  }

  return `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-ccInk">Pharmacy Dispensing & Unit Inventory (M5)</h1>
          <p class="text-xs sm:text-sm text-ccSlate mt-0.5">Live Pharmacy Service inventory and formulary; prescription creation is event-driven from Clinical Service.</p>
        </div>
        <div class="flex gap-2">
          <button onclick="state.pharmacyTab='dispense'; render();" class="touch-target px-4 py-2 rounded-xl text-xs font-semibold ${state.pharmacyTab === 'dispense' ? 'bg-ccInk text-white' : 'bg-white border border-ccBorder text-ccInk'}">
            Prescription Queue (${state.prescriptions.filter(r => r.status === 'PENDING').length})
          </button>
          <button onclick="state.pharmacyTab='inventory'; render();" class="touch-target px-4 py-2 rounded-xl text-xs font-semibold ${state.pharmacyTab === 'inventory' ? 'bg-ccInk text-white' : 'bg-white border border-ccBorder text-ccInk'}">
            Unit Stock & Expiry (${lowStockItems.length} Alerts)
          </button>
          <button onclick="state.pharmacyTab='catalogue'; render();" class="touch-target px-4 py-2 rounded-xl text-xs font-semibold ${state.pharmacyTab === 'catalogue' ? 'bg-ccInk text-white' : 'bg-white border border-ccBorder text-ccInk'}">
            Formulary & Movements
          </button>
        </div>
      </div>

      ${state.pharmacyTab === 'dispense' ? `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <!-- Left 4 Cols: Incoming Prescriptions -->
          <div class="lg:col-span-4 cc-card p-4 space-y-3">
            <h2 class="text-sm font-bold text-ccInk px-1">Incoming Electronic Prescriptions</h2>
            ${state.prescriptions.map(rx => `
              <div onclick="state.selectedPrescriptionId='${rx.prescriptionId}'; render();" class="p-3.5 rounded-xl border cursor-pointer transition ${rx.prescriptionId === activeRx.prescriptionId ? 'border-ccPrimary bg-ccPrimarySubtle/50' : 'border-ccBorder hover:bg-ccCanvas/50'}">
                <div class="flex justify-between items-center text-xs">
                  <span class="font-mono font-bold text-ccPrimary">${rx.prescriptionId}</span>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${rx.status === 'DISPENSED' ? 'bg-emerald-100 text-emerald-800' : rx.status === 'PARTIALLY_DISPENSED' ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'}">${rx.status}</span>
                </div>
                <div class="font-bold text-sm text-ccInk mt-1">${rx.patientName}</div>
                <div class="text-xs text-ccSlate mt-0.5">${rx.items.length} item(s) · ${rx.prescribedAt}</div>
              </div>
            `).join('')}
          </div>

          <!-- Right 8 Cols: Active Prescription Dispensing Panel -->
          <div class="lg:col-span-8 cc-card p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-ccBorder pb-3">
              <div>
                <div class="font-mono text-xs font-bold text-ccPrimary">${activeRx.prescriptionId} · ${activeRx.clinicId}</div>
                <h3 class="text-lg font-bold text-ccInk">${activeRx.patientName}</h3>
                <p class="text-xs text-ccSlate">Prescribed by ${activeRx.doctorName} at ${activeRx.prescribedAt}</p>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-bold ${activeRx.status === 'DISPENSED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                ${activeRx.status}
              </span>
            </div>

            ${activeRx.items.some(item => item.prescribedQty <= 0) ? `<div class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">The prescription API does not include prescribed quantity. Dispensing is blocked until Clinical Service supplies a validated quantity.</div>` : ''}
            <div class="space-y-3">
              ${activeRx.items.map((item, idx) => {
                const med = state.medicines.find(m => m.drugId === item.drugId);
                const unitStock = med ? med.stockQty : 0;
                const isZero = unitStock === 0;
                return `
                  <div class="p-4 rounded-xl border ${isZero ? 'border-red-300 bg-red-50/40' : 'border-ccBorder bg-white'} flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div class="space-y-1">
                      <div class="font-bold text-sm text-ccInk">${item.drugName}</div>
                      <div class="text-xs text-ccSlate">${item.dosage} · ${item.frequency} · ${item.duration}</div>
                      <div class="text-xs font-medium ${isZero ? 'text-red-700 font-bold' : 'text-emerald-700'}">
                        Live Unit Stock: ${unitStock} ${med ? med.dispensingUnit + 's' : 'units'} ${isZero ? '(ZERO STOCK — SRS-BRL-05)' : ''}
                      </div>
                    </div>
                    <div class="flex items-center gap-3 shrink-0">
                      <div class="text-right">
                        <div class="text-[11px] text-ccSlate">Prescribed</div>
                        <div class="font-mono text-sm font-bold text-ccInk">${item.prescribedQty > 0 ? item.prescribedQty : 'Unavailable'}</div>
                      </div>
                      <div>
                        <label class="block text-[11px] text-ccSlate mb-1">Dispense Qty</label>
                        <input
                          type="number"
                          min="0"
                          max="${Math.min(item.prescribedQty, unitStock)}"
                          value="${item.dispenseQty}"
                          ${activeRx.status === 'DISPENSED' || isZero || item.prescribedQty <= 0 ? 'disabled' : ''}
                          onchange="updateDispenseQty('${activeRx.prescriptionId}', ${idx}, this.value)"
                          class="cc-input h-11 w-24 font-mono text-sm font-bold text-center"
                        />
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            ${activeRx.status !== 'DISPENSED' ? `
              <div class="pt-3 border-t border-ccBorder flex justify-end">
                ${state.currentRole === 'PHARMACY' && ['PENDING', 'PARTIALLY_DISPENSED'].includes(activeRx.status) && activeRx.items.every(item => item.prescribedQty > 0) ? `<button onclick="dispensePrescription('${activeRx.prescriptionId}')" class="touch-target px-5 py-2.5 rounded-xl bg-ccPrimary hover:bg-ccPrimaryHover text-white text-sm font-semibold flex items-center gap-2 shadow-xs"><span class="material-symbols-rounded text-lg">check_circle</span> ${t('dispense')}</button>` : ''}
                ${['PHARMACY', 'ADMIN'].includes(state.currentRole) && activeRx.status === 'PENDING' ? `<button onclick="openCancelPrescriptionModal('${activeRx.prescriptionId}')" class="touch-target px-4 py-2.5 rounded-xl border border-red-200 text-red-700 text-sm font-semibold">Cancel Prescription</button>` : ''}
              </div>
            ` : ''}
          </div>
        </div>
      ` : state.pharmacyTab === 'inventory' ? `
        <!-- Unit Stock & Batch Inventory Table (SCR-PHA-02) -->
        <div class="cc-card p-5 space-y-4">
          <p class="text-xs text-ccSlate">Pharmacy inventory is maintained in the Pharmacy Service. This screen does not set Billing Service tariffs.</p>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
              <span class="material-symbols-rounded text-amber-700 text-base">warning</span>
              <span><strong>${lowStockItems.length} medicine(s)</strong> at or below minimum dispensing unit threshold (FR-PHA-04).</span>
            </div>
            ${state.medicines.length ? `<button onclick="openReceiveStockDrawer('${state.medicines[0].drugId}')" class="touch-target px-4 py-2 rounded-xl bg-ccPrimary text-white text-xs font-semibold flex items-center gap-1.5">
              <span class="material-symbols-rounded text-base">add_box</span> + Receive Stock Batch
            </button>` : ''}
          </div>
          <div class="overflow-x-auto rounded-xl border border-ccBorder">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-ccInk text-white text-xs">
                  <th class="py-3 px-4">Medicine (Brand & Generic)</th>
                  <th class="py-3 px-4">Unit Stock</th>
                  <th class="py-3 px-4">Min Threshold</th>
                  <th class="py-3 px-4">Batch & Expiry</th>
                  <th class="py-3 px-4 text-right">Movement</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-ccBorder text-sm">
                ${state.medicines.map(m => {
                  const isZero = m.stockQty === 0;
                  const isLow = m.stockQty <= m.minThreshold;
                  return `
                    <tr>
                      <td class="py-3 px-4">
                        <div class="font-bold text-ccInk">${m.brandName}</div>
                        <div class="text-xs text-ccSlate">${m.genericName} · ${m.form}</div>
                      </td>
                      <td class="py-3 px-4 font-mono text-xs font-bold ${isZero ? 'text-red-700' : isLow ? 'text-amber-700' : 'text-emerald-700'}">
                        ${m.stockQty} ${m.dispensingUnit}s
                      </td>
                      <td class="py-3 px-4 font-mono text-xs text-ccSlate">${m.minThreshold} ${m.dispensingUnit}s</td>
                      <td class="py-3 px-4 text-xs">
                        <span class="font-mono">${escapeHtml(m.batchNo || 'Batch not reported')}</span> · Expiry tracking is not exposed
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="inline-flex gap-1"><button onclick="openReceiveStockDrawer('${m.drugId}')" class="touch-target px-3 py-1.5 rounded-lg border border-ccPrimary text-ccPrimary text-xs font-semibold">Receive</button>${['PHARMACY', 'ADMIN'].includes(state.currentRole) ? `<button onclick="openStockAdjustmentModal('${m.drugId}')" class="touch-target px-3 py-1.5 rounded-lg border border-ccBorder text-xs font-semibold">Adjust</button>` : ''}</div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : `
        <div class="space-y-5">
          <section class="cc-card p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div><h2 class="font-bold text-ccInk">Drug Formulary</h2><p class="text-xs text-ccSlate mt-1">Catalogue administration is Admin-only; stock levels are recorded separately.</p></div>
              ${state.currentRole === 'ADMIN' ? `<button onclick="openDrugModal()" class="touch-target px-4 py-2 rounded-xl bg-ccPrimary text-white text-xs font-semibold">Add Drug</button>` : ''}
            </div>
            <input value="${escapeHtml(state.pharmacySearch)}" oninput="state.pharmacySearch=this.value; render();" placeholder="Search formulary by drug, brand, or category" class="cc-input w-full" />
            <div class="overflow-x-auto rounded-xl border border-ccBorder">
              <table class="w-full text-left"><thead><tr class="bg-ccInk text-white text-xs"><th class="p-3">Drug / brand</th><th class="p-3">Unit / form</th><th class="p-3">Category</th><th class="p-3">Minimum stock</th><th class="p-3">Status</th>${state.currentRole === 'ADMIN' ? '<th class="p-3 text-right">Admin</th>' : ''}</tr></thead>
                <tbody class="divide-y divide-ccBorder text-xs">${filteredMedicines.map(medicine => `<tr><td class="p-3"><strong>${escapeHtml(medicine.genericName)}</strong><div>${escapeHtml(medicine.brandName)}</div></td><td class="p-3">${escapeHtml(medicine.dispensingUnit)} · ${escapeHtml(medicine.form)}</td><td class="p-3">${escapeHtml(medicine.category || '—')}</td><td class="p-3 font-mono">${medicine.minThreshold}</td><td class="p-3">${medicine.isActive === false ? 'INACTIVE' : 'ACTIVE'}</td>${state.currentRole === 'ADMIN' ? `<td class="p-3 text-right"><button onclick="openDrugModal('${medicine.drugId}')" class="touch-target px-3 py-1.5 rounded-lg border border-ccBorder">Edit</button></td>` : ''}</tr>`).join('')}</tbody>
              </table>
            </div>
          </section>
          <section class="cc-card p-5 space-y-3">
            <h2 class="font-bold text-ccInk">Inventory Movement History</h2>
            <p class="text-xs text-ccSlate">Movement history is queried for one drug at a time; expiry dates are not exposed by the service.</p>
            <div class="flex gap-2"><select onchange="state.selectedMovementDrugId=this.value" class="cc-input flex-1">${state.medicines.map(medicine => `<option value="${medicine.drugId}" ${state.selectedMovementDrugId === medicine.drugId ? 'selected' : ''}>${escapeHtml(medicine.brandName)}</option>`).join('')}</select><button onclick="loadInventoryMovements()" class="touch-target px-4 py-2 rounded-lg bg-ccInk text-white text-xs font-semibold" ${state.medicines.length ? '' : 'disabled'}>Load history</button></div>
            ${state.inventoryMovements.length ? `<div class="overflow-x-auto rounded-xl border border-ccBorder"><table class="w-full text-left"><thead><tr class="bg-ccInk text-white text-xs"><th class="p-3">Time</th><th class="p-3">Drug</th><th class="p-3">Type</th><th class="p-3">Signed quantity</th><th class="p-3">Reason</th></tr></thead><tbody class="divide-y divide-ccBorder text-xs">${state.inventoryMovements.map(movement => `<tr><td class="p-3">${escapeHtml(movement.movedAt)}</td><td class="p-3">${escapeHtml(movement.drugName)}</td><td class="p-3">${escapeHtml(movement.movementType)}</td><td class="p-3 font-mono">${movement.quantity}</td><td class="p-3">${escapeHtml(movement.reason)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="rounded-xl border border-dashed border-ccBorderStrong p-5 text-sm text-ccSlate">Select a drug and load its movement history.</div>`}
          </section>
        </div>
      `}
    </div>
  `;
}

// --- M6: Billing, Mobile Money & Cashier Desk View (SCR-BIL-01 / SCR-BIL-02) ---
function renderBillingTariffCatalogue() {
  return `
    <section class="cc-card p-5 space-y-4">
      <div>
        <h2 class="text-base font-bold text-ccInk">Service Tariff Catalogue</h2>
        <p class="text-xs text-ccSlate">Billing Service owns tariff prices. Existing tariffs can be updated by Admin; create/delete endpoints are not exposed.</p>
      </div>
      ${state.tariffs.length ? `
        <div class="overflow-x-auto rounded-xl border border-ccBorder">
          <table class="w-full text-left"><thead><tr class="bg-ccInk text-white text-xs"><th class="p-3">Code</th><th class="p-3">Category</th><th class="p-3">Service</th><th class="p-3">Unit price</th><th class="p-3">Status</th>${state.currentRole === 'ADMIN' ? '<th class="p-3 text-right">Admin</th>' : ''}</tr></thead>
            <tbody class="divide-y divide-ccBorder text-xs">${state.tariffs.map(tariff => `<tr><td class="p-3 font-mono">${escapeHtml(tariff.serviceCode)}</td><td class="p-3">${escapeHtml(tariff.category)}</td><td class="p-3">${escapeHtml(tariff.nameEn)} / ${escapeHtml(tariff.nameFr)}</td><td class="p-3 font-mono">${formatXAF(tariff.unitPriceXaf)}</td><td class="p-3">${tariff.isActive ? 'ACTIVE' : 'INACTIVE'}</td>${state.currentRole === 'ADMIN' ? `<td class="p-3 text-right"><button onclick="openTariffModal('${escapeHtml(tariff.serviceCode)}')" class="touch-target px-3 py-1.5 rounded-lg border border-ccBorder text-xs font-semibold">Edit</button></td>` : ''}</tr>`).join('')}</tbody>
          </table>
        </div>
      ` : `<div class="rounded-xl border border-dashed border-ccBorderStrong p-5 text-sm text-ccSlate">No tariffs are available from Billing Service.</div>`}
    </section>
  `;
}

function renderBillingView() {
  const activeInv = state.invoices.find(i => i.invoiceId === state.selectedInvoiceId) || state.invoices[0];
  if (!activeInv) {
    return `
      <div class="space-y-5">
        <div><h1 class="text-xl sm:text-2xl font-bold text-ccInk">Cashier Desk, Invoices & Mobile Money (M6)</h1><p class="text-sm text-ccSlate mt-1">Invoice data is loaded from Billing Service.</p></div>
        <div class="cc-card p-6 text-sm text-ccSlate">No invoices are available. Billing Service creates invoices from internal clinical events; no public invoice-create endpoint is exposed to this frontend.</div>
        ${renderBillingTariffCatalogue()}
      </div>
    `;
  }
  const { subtotal, balance } = getInvoiceTotals(activeInv);
  const idempKey = generateUUID();
  const invoiceReceipt = state.payments.find(payment => payment.invoiceId === activeInv.invoiceId);

  return `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-ccInk">Cashier Desk, Invoices & Mobile Money (M6)</h1>
          <p class="text-xs sm:text-sm text-ccSlate mt-0.5">Live Billing Service invoices, tariff items, payments, and receipts; Mobile Money is recorded by reference only.</p>
        </div>
        <div class="flex gap-2">
          ${state.invoices.map(inv => `
            <button onclick="state.selectedInvoiceId='${inv.invoiceId}'; render();" class="touch-target px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${inv.invoiceId === activeInv.invoiceId ? 'bg-ccInk text-white border-ccInk' : 'bg-white text-ccInk border-ccBorder hover:bg-ccCanvas'}">
              ${inv.invoiceId} (${inv.status})
            </button>
          `).join('')}
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Left 7 Cols: Itemized Service Breakdown (BR-BIL-02) -->
        <div class="lg:col-span-7 cc-card p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-ccBorder pb-3">
            <div>
              <div class="font-mono text-xs font-bold text-ccPrimary">${activeInv.invoiceId} · Encounter ${activeInv.encounterId}</div>
              <h2 class="text-lg font-bold text-ccInk">${activeInv.patientName} (${activeInv.clinicId})</h2>
            </div>
            <span class="px-3 py-1 rounded-full text-xs font-bold ${activeInv.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : activeInv.status === 'PARTIAL' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}">
              ${activeInv.status}
            </span>
          </div>

          <div class="overflow-x-auto rounded-xl border border-ccBorder">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-ccInk text-white text-xs">
                  <th class="py-2.5 px-3">Department</th>
                  <th class="py-2.5 px-3">Service / Item</th>
                  <th class="py-2.5 px-3 text-right">Qty</th>
                  <th class="py-2.5 px-3 text-right">Unit Price</th>
                  <th class="py-2.5 px-3 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-ccBorder text-xs">
                ${activeInv.items.length ? activeInv.items.map(it => `
                  <tr>
                    <td class="py-2.5 px-3 font-semibold text-ccSlate">${it.category}</td>
                    <td class="py-2.5 px-3 font-medium text-ccInk">${it.description}</td>
                    <td class="py-2.5 px-3 text-right font-mono">${it.qty}</td>
                    <td class="py-2.5 px-3 text-right font-mono">${formatXAF(it.unitPrice)}</td>
                    <td class="py-2.5 px-3 text-right font-mono font-bold text-ccInk">${formatXAF(it.total)}</td>
                  </tr>
                `).join('') : `<tr><td colspan="5" class="p-4 text-ccSlate">No line items on this invoice.</td></tr>`}
              </tbody>
            </table>
          </div>

          <div class="bg-ccCanvas/70 rounded-xl p-4 space-y-1.5 text-sm">
            <div class="flex justify-between text-ccSlate"><span>Invoice Subtotal:</span><span class="font-mono font-semibold">${formatXAF(subtotal)}</span></div>
            <div class="flex justify-between text-ccSlate"><span>Amount Paid to Date:</span><span class="font-mono font-semibold text-emerald-700">${formatXAF(activeInv.amountPaid)}</span></div>
            <div class="flex justify-between text-base font-bold text-ccInk pt-1.5 border-t border-ccBorder">
              <span>Outstanding Balance Due:</span>
              <span class="font-mono text-ccPrimary">${formatXAF(balance)}</span>
            </div>
          </div>
          ${activeInv.status === 'UNPAID' && activeInv.amountPaid === 0 && state.tariffs.some(tariff => tariff.isActive) ? `
            <form onsubmit="addTariffLineToInvoice(event, '${activeInv.invoiceId}')" class="rounded-xl border border-ccBorder p-3 flex flex-wrap items-end gap-2">
              <label class="flex-1 min-w-[180px] text-xs font-medium text-ccSlate">Add active service tariff
                <select name="serviceCode" class="cc-input w-full mt-1" required>
                  ${state.tariffs.filter(tariff => tariff.isActive).map(tariff => `<option value="${escapeHtml(tariff.serviceCode)}">${escapeHtml(tariff.nameEn)} — ${formatXAF(tariff.unitPriceXaf)}</option>`).join('')}
                </select>
              </label>
              <label class="w-24 text-xs font-medium text-ccSlate">Quantity
                <input name="quantity" type="number" min="1" step="1" value="1" class="cc-input w-full mt-1" required />
              </label>
              <button class="touch-target px-3 py-2 rounded-lg bg-ccInk text-white text-xs font-semibold">Add Item</button>
            </form>
          ` : ''}
        </div>

        <!-- Right 5 Cols: Payment Terminal (Cash / MTN MoMo / Orange Money) -->
        <div class="lg:col-span-5 cc-card p-5 space-y-4">
          <h2 class="text-base font-bold text-ccInk border-b border-ccBorder pb-2.5">Payment Terminal (SRS §5.3)</h2>
          <p class="text-[11px] leading-relaxed text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5">Payments are recorded by Billing Service. Mobile Money must already be completed; this API does not initiate a provider checkout.</p>
          ${balance === 0 ? `
            <div class="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <span class="material-symbols-rounded text-4xl text-emerald-700 icon-filled">verified</span>
              <div class="font-bold text-emerald-900">Invoice Fully Paid (Immutable — SRS-BRL-06)</div>
              ${invoiceReceipt ? `<button onclick="openReceiptModal('${invoiceReceipt.transactionId}')" class="touch-target px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold">
                View / Reprint Official Receipt
              </button>` : `<span class="text-xs text-emerald-800">Paid; no receipt is included in the currently loaded invoice page.</span>`}
            </div>
          ` : state.currentRole !== 'CASHIER' ? `
            <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">Billing Service payment recording is Cashier-only. Switch to a Cashier role to preview collection.</div>
          ` : `
            <form onsubmit="processBillingPayment(event, '${activeInv.invoiceId}')" class="space-y-4">
              <input type="hidden" name="idempotencyKey" value="${idempKey}" />
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Payment Method *</label>
                <select name="paymentMethod" onchange="document.getElementById('momo-reference-wrap').style.display = (this.value === 'MTN_MOMO' || this.value === 'ORANGE_MONEY') ? 'block' : 'none';" class="cc-input w-full font-semibold">
                  <option value="CASH_XAF">Cash (XAF Drawer)</option>
                  <option value="MTN_MOMO">MTN Mobile Money (Cameroon)</option>
                  <option value="ORANGE_MONEY">Orange Money (Cameroon)</option>
                </select>
              </div>

              <div id="momo-reference-wrap" style="display:none;">
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Completed Mobile Money transaction reference *</label>
                <input type="text" name="externalRef" maxlength="100" placeholder="Provider transaction ID" class="cc-input w-full font-mono" />
                <p class="text-[11px] text-ccSlate mt-1">Record an already completed transaction. No payment prompt or checkout redirect is initiated here.</p>
              </div>

              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1.5">Amount to Collect (Integer XAF) *</label>
                <input type="number" name="amount" min="1" max="${balance}" value="${balance}" class="cc-input w-full font-mono text-base font-bold" required />
              </div>

              <div class="p-3 rounded-xl bg-ccCanvas text-[11px] font-mono text-ccSlate">
                Idempotency-Key: ${idempKey}
              </div>

              <button type="submit" class="touch-target w-full h-12 rounded-xl bg-ccPrimary hover:bg-ccPrimaryHover text-white font-semibold text-sm shadow-xs flex items-center justify-center gap-2">
                <span class="material-symbols-rounded text-lg">payments</span> ${t('collectPayment')} (${formatXAF(balance)})
              </button>
            </form>
          `}

          <!-- Recent Receipts List -->
          <div class="pt-3 border-t border-ccBorder space-y-2">
            <div class="text-xs font-bold text-ccInk">Recent Confirmed Receipts</div>
            ${state.payments.slice(0, 3).map(pm => `
              <div onclick="openReceiptModal('${pm.transactionId}')" class="p-2.5 rounded-lg border border-ccBorder hover:bg-ccCanvas cursor-pointer flex items-center justify-between text-xs">
                <div>
                  <span class="font-mono font-bold text-ccPrimary">${pm.receiptNumber}</span> · ${pm.patientName}
                </div>
                <span class="font-mono font-bold text-emerald-700">${formatXAF(pm.amount)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      ${renderBillingTariffCatalogue()}
    </div>
  `;
}

// --- M7: Maternity & ANC View (SCR-MAT-01 .. SCR-MAT-04) ---
function renderMaternityView() {
  const activeAnc = state.ancEnrollments.find(a => a.ancId === state.selectedAncId) || state.ancEnrollments[0] || null;
  const maternityPatient = state.patients.find(patient => patient.patientId === state.maternityPatientId);
  const canEnroll = maternityPatient?.sex === 'FEMALE' && maternityPatient?.status === 'ACTIVE';

  return `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-ccInk">Maternity & Antenatal Care (Maternity Service)</h1>
          <p class="text-xs sm:text-sm text-ccSlate mt-0.5">Staff-only ANC records and visits; protocols require approval. Partograph and delivery writes are disabled by default in the service.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          ${[
            { id: 'registry', label: 'ANC Registry & Visits' },
            ...( ['DOCTOR', 'NURSE'].includes(state.currentRole) ? [
              { id: 'enroll', label: '+ Enroll Pregnancy' },
              { id: 'visit', label: '+ Record ANC Visit' }
            ] : []),
            { id: 'partograph', label: 'Labour Preview (Gated)' }
          ].map(tb => `
            <button onclick="state.maternityTab='${tb.id}'; render();" class="touch-target px-4 py-2 rounded-xl text-xs font-semibold ${state.maternityTab === tb.id ? 'bg-ccInk text-white' : 'bg-white border border-ccBorder text-ccInk'}">
              ${tb.label}
            </button>
          `).join('')}
        </div>
      </div>

      <form onsubmit="loadMaternityPatientFromForm(event)" class="cc-card p-4 flex flex-col sm:flex-row sm:items-end gap-3">
        <label class="block flex-1 text-xs font-medium text-ccSlate">Patient Service search result
          <select name="patientId" class="cc-input w-full mt-1" required>
            <option value="">Select a patient found from Patient Registry search</option>
            ${state.patients.map(patient => `
              <option value="${escapeHtml(patient.patientId)}" ${patient.patientId === state.maternityPatientId ? 'selected' : ''}>
                ${escapeHtml(patient.clinicId || patient.patientId)} — ${escapeHtml(patient.firstName)} ${escapeHtml(patient.lastName)}
              </option>
            `).join('')}
          </select>
        </label>
        <button type="submit" class="touch-target px-4 py-2 rounded-xl bg-ccInk text-white text-xs font-semibold" ${state.maternityLoading ? 'disabled' : ''}>
          ${state.maternityLoading ? 'Loading…' : 'Load Patient ANC Records'}
        </button>
        ${state.patients.length ? '' : `<button type="button" onclick="navigate('patients')" class="touch-target px-4 py-2 rounded-xl border border-ccBorder text-xs font-semibold">Search Patient Registry</button>`}
      </form>

      ${state.maternityTab === 'registry' ? `
        ${state.maternityLoading ? `
          <div class="cc-card p-6 text-sm text-ccSlate">Loading pregnancy episodes and visits from Maternity Service…</div>
        ` : !activeAnc ? `
          <div class="cc-card p-6 space-y-2">
            <h2 class="font-bold text-ccInk">No pregnancy records loaded</h2>
            <p class="text-sm text-ccSlate">${maternityPatient
    ? 'No pregnancy episode was returned for the selected patient. Enroll a pregnancy only after verifying eligibility and clinical details.'
    : 'Search and select a live Patient Service record above, then load its pregnancy episodes. The API does not expose a global registry.'}</p>
            ${maternityPatient && ['DOCTOR', 'NURSE'].includes(state.currentRole) ? `<button onclick="state.maternityTab='enroll'; render();" class="touch-target px-4 py-2 rounded-xl bg-ccPrimary text-white text-xs font-semibold" ${canEnroll ? '' : 'disabled'}>Enroll Pregnancy</button>` : ''}
          </div>
        ` : `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-5 cc-card p-4 space-y-3">
            <h2 class="text-sm font-bold text-ccInk px-1">Pregnancy Episodes for ${escapeHtml(activeAnc.patientName)}</h2>
            ${state.ancEnrollments.map(a => `
              <div onclick="state.selectedAncId='${a.ancId}'; render();" class="p-4 rounded-xl border cursor-pointer transition ${a.ancId === activeAnc.ancId ? 'border-ccPrimary bg-ccPrimarySubtle/50' : 'border-ccBorder hover:bg-ccCanvas/50'}">
                <div class="flex items-center justify-between">
                  <span class="font-bold text-sm text-ccInk">${escapeHtml(a.patientName)}</span>
                  ${a.riskFlag ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800 flex items-center gap-1"><span class="material-symbols-rounded text-xs">notification_important</span> HIGH RISK</span>` : `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">LOW RISK</span>`}
                </div>
                <div class="text-xs text-ccSlate mt-1">G${a.gravida}P${a.parity} · GA: <strong>${a.gestationalWeeks ?? 'Not recorded'}${a.gestationalWeeks == null ? '' : ' weeks'}</strong> · EDD: <strong>${formatDateCM(a.edd)}</strong> · ${escapeHtml(a.status || '')}</div>
              </div>
            `).join('')}
          </div>

          <div class="lg:col-span-7 cc-card p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-ccBorder pb-3">
              <div>
                <h3 class="text-lg font-bold text-ccInk">${escapeHtml(activeAnc.patientName)} (${escapeHtml(activeAnc.clinicId || '')})</h3>
                <p class="text-xs text-ccSlate">LMP: ${formatDateCM(activeAnc.lmpDate)} · EDD: <strong>${formatDateCM(activeAnc.edd)}</strong> · Gravida ${activeAnc.gravida} / Parity ${activeAnc.parity}</p>
              </div>
              ${['DOCTOR', 'NURSE'].includes(state.currentRole) ? `<button onclick="state.maternityTab='visit'; render();" class="touch-target px-3.5 py-2 rounded-xl bg-ccPrimary text-white text-xs font-semibold">+ New ANC Visit</button>` : ''}
            </div>

            ${activeAnc.riskFlag ? `
              <div class="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2.5">
                <span class="material-symbols-rounded text-red-700">notification_important</span>
                <div><strong>Active High-Risk Condition:</strong> ${escapeHtml(activeAnc.riskDescription)}</div>
              </div>
            ` : ''}

            <div class="space-y-2.5">
              <h4 class="text-xs font-bold uppercase tracking-wider text-ccSlate">Chronological ANC Visits (${activeAnc.visits.length})</h4>
              ${activeAnc.visits.map(v => `
                <div class="p-3.5 rounded-xl border border-ccBorder bg-ccCanvas/40 text-xs space-y-1">
                  <div class="flex justify-between font-bold text-ccInk">
                    <span>Visit #${v.visitNo} (${v.gaWeeks} Weeks)</span>
                    <span>${formatDateCM(v.date)}</span>
                  </div>
                  <div class="text-ccSlate">BP: <strong>${v.bp}</strong> · Wt: <strong>${v.weight} kg</strong> · Fundal Ht: <strong>${v.fundalHeight} cm</strong> · FHR: <strong>${v.fhr} bpm</strong> · Hb: <strong>${v.hb} g/dL</strong></div>
                  <div class="text-ccInk pt-0.5">${escapeHtml(v.notes)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
        `}
      ` : state.maternityTab === 'enroll' ? `
        <div class="cc-card p-6 max-w-3xl space-y-3">
          <div>
            <h2 class="text-base font-bold text-ccInk">Enroll Pregnancy</h2>
            <p class="text-xs text-ccSlate mt-1">Maternity Service validates the patient through Patient Service. Approved ANC protocols are required for schedule generation; none are assumed here.</p>
            ${maternityPatient ? `<p class="text-xs text-ccInk">Selected patient: <strong>${escapeHtml(maternityPatient.firstName)} ${escapeHtml(maternityPatient.lastName)}</strong> · ${escapeHtml(maternityPatient.clinicId || '')} · ${escapeHtml(maternityPatient.sex || 'Sex unavailable')} · ${escapeHtml(maternityPatient.status || '')}</p>` : `<p class="text-xs text-amber-800">Load an eligible active patient record above before enrollment.</p>`}
          </div>
          <form onsubmit="submitAncEnrollment(event)" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="hidden" name="patientId" value="${escapeHtml(state.maternityPatientId)}" />
            <label class="block text-xs font-medium text-ccSlate">Last menstrual period *
              <input type="date" name="lmpDate" max="${new Date().toISOString().slice(0, 10)}" class="cc-input w-full mt-1" required />
            </label>
            <label class="block text-xs font-medium text-ccSlate">Estimated due date
              <input type="date" name="eddDate" class="cc-input w-full mt-1" />
            </label>
            <label class="flex items-center gap-2 text-xs text-ccInk sm:col-span-2"><input type="checkbox" name="calculateEdd" /> Explicitly calculate EDD as LMP + 280 days</label>
            <label class="block text-xs font-medium text-ccSlate">Gravidity *
              <input type="number" name="gravidity" min="1" step="1" class="cc-input w-full mt-1" required />
            </label>
            <label class="block text-xs font-medium text-ccSlate">Parity *
              <input type="number" name="parity" min="0" step="1" class="cc-input w-full mt-1" required />
            </label>
            <div class="sm:col-span-2 flex justify-end gap-2 pt-2">
              <button type="button" onclick="state.maternityTab='registry'; render();" class="touch-target px-4 py-2 rounded-lg border border-ccBorderStrong text-sm">Cancel</button>
              <button type="submit" class="touch-target px-4 py-2 rounded-lg bg-ccPrimary text-white text-sm font-semibold" ${canEnroll ? '' : 'disabled'}>Save to Maternity Service</button>
            </div>
          </form>
        </div>
      ` : state.maternityTab === 'visit' ? `
        ${!activeAnc ? `
          <div class="cc-card p-6 text-sm text-ccSlate">Load a patient with an existing pregnancy episode before recording a visit.</div>
        ` : `
        <div class="cc-card p-6 max-w-3xl">
          <h2 class="text-base font-bold text-ccInk mb-4">Record Antenatal Care Visit — ${escapeHtml(activeAnc.patientName)}</h2>
          <form onsubmit="submitAncVisit(event)" class="space-y-4">
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1">Gestational Age (wks)</label>
                <input type="number" name="gaWeeks" min="0" max="42" class="cc-input w-full font-mono" required />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1">Blood Pressure (mmHg)</label>
                <input type="text" name="bp" class="cc-input w-full font-mono" />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1">Weight (kg)</label>
                <input type="number" step="0.1" name="weight" class="cc-input w-full font-mono" />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1">Fundal Height (cm)</label>
                <input type="number" step="0.5" name="fundalHeight" class="cc-input w-full font-mono" />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1">Foetal Heart Rate (bpm)</label>
                <input type="number" name="fhr" class="cc-input w-full font-mono" />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1">Presentation</label>
                <select name="presentation" class="cc-input w-full">
                  <option value="">Not recorded</option>
                  <option value="Cephalic">Cephalic</option>
                  <option value="Breech">Breech</option>
                  <option value="Transverse">Transverse</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1">Urine Protein</label>
                <select name="urineProtein" class="cc-input w-full">
                  <option value="">Not recorded</option>
                  <option value="Negative">Negative</option>
                  <option value="Trace">Trace</option>
                  <option value="+1">+1</option>
                  <option value="+2">+2</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1">Haemoglobin (g/dL)</label>
                <input type="number" step="0.1" name="hb" class="cc-input w-full font-mono" />
              </div>
            </div>

            <div class="p-4 rounded-xl border border-red-200 bg-red-50/40 space-y-2">
              <label class="flex items-center gap-2 text-xs font-bold text-red-900 cursor-pointer">
                <input type="checkbox" name="riskFlag" class="w-4 h-4 accent-red-600" />
                <span>Flag High-Risk Pregnancy Condition (Mandatory description required per FR-ANC-06)</span>
              </label>
              <input type="text" name="riskDescription" placeholder="Describe the risk if flagged..." class="cc-input w-full text-xs" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1">Clinical Notes</label>
                <input type="text" name="notes" placeholder="Observations, IPTp-SP, Iron/Folate given..." class="cc-input w-full" />
              </div>
              <div>
                <label class="block text-xs font-medium text-ccSlate mb-1">Next Scheduled ANC Date</label>
                <input type="date" name="nextVisitDate" class="cc-input w-full" />
              </div>
            </div>

            <label class="block text-xs text-ccSlate">
              <input type="checkbox" name="confirmEarlyVisit" class="mr-2" />
              Confirm an earlier-than-scheduled visit if the API requests it
            </label>
            <input type="text" name="overrideReason" maxlength="500" placeholder="Required explanation for an early-visit override" class="cc-input w-full" />
            <div class="flex justify-end gap-3 pt-2">
              <button type="button" onclick="state.maternityTab='registry'; render();" class="touch-target px-4 py-2 rounded-xl border border-ccBorder text-sm font-medium">Cancel</button>
              <button type="submit" class="touch-target px-5 py-2 rounded-xl bg-ccPrimary text-white text-sm font-semibold">Save to Maternity Service</button>
            </div>
          </form>
        </div>
        `}
      ` : `
        <!-- Illustrative partograph preview; service writes are configuration-gated -->
        <div class="cc-card p-6 space-y-4">
          <div class="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
            Partograph and delivery writes default to disabled until an approved template/protocol is configured. This chart is illustrative only and cannot be saved as a clinical record.
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-bold text-ccInk">Illustrative Labour Partograph — ${escapeHtml(activeAnc?.patientName || 'Selected patient')}</h2>
              <p class="text-xs text-ccSlate">UI preview only; not a validated clinical tool or configured template.</p>
            </div>
            <button disabled title="Enable only after approved template configuration" class="touch-target px-4 py-2 rounded-xl border border-ccBorder text-xs font-semibold opacity-50 cursor-not-allowed">Save / Print unavailable</button>
          </div>
          <div class="overflow-x-auto border border-ccBorder rounded-xl p-4 bg-white">
            <svg viewBox="0 0 680 260" class="w-full max-w-3xl h-auto">
              <!-- Grid lines -->
              ${[0, 1, 2, 3, 4, 5, 6].map(row => `
                <line x1="60" y1="${30 + row * 32}" x2="640" y2="${30 + row * 32}" stroke="#DCE1EB" stroke-width="1"/>
                <text x="45" y="${34 + row * 32}" font-size="11" fill="#6D758F" text-anchor="end">${10 - row} cm</text>
              `).join('')}
              ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(col => `
                <line x1="${60 + col * 72}" y1="30" x2="${60 + col * 72}" y2="222" stroke="#DCE1EB" stroke-width="1"/>
                <text x="${60 + col * 72}" y="242" font-size="11" fill="#6D758F" text-anchor="middle">${col}h</text>
              `).join('')}
              <!-- WHO Alert Line (4cm at 0h to 10cm at 6h) -->
              <line x1="60" y1="222" x2="492" y2="30" stroke="#B45309" stroke-width="2" stroke-dasharray="6,4"/>
              <text x="310" y="102" font-size="11" fill="#B45309" font-weight="bold">ALERT LINE</text>
              <!-- WHO Action Line (+4 hours right of Alert) -->
              <line x1="348" y1="222" x2="640" y2="94" stroke="#B91C1C" stroke-width="2" stroke-dasharray="4,4"/>
              <text x="510" y="168" font-size="11" fill="#B91C1C" font-weight="bold">ACTION LINE</text>
              <!-- Plotted Patient Cervical Dilation Curve -->
              <polyline fill="none" stroke="#149A9B" stroke-width="3.5" points="60,222 132,190 204,158 276,110 348,62" />
              <circle cx="60" cy="222" r="5" fill="#19213D"/>
              <circle cx="132" cy="190" r="5" fill="#19213D"/>
              <circle cx="204" cy="158" r="5" fill="#19213D"/>
              <circle cx="276" cy="110" r="5" fill="#19213D"/>
              <circle cx="348" cy="62" r="6" fill="#149A9B"/>
            </svg>
          </div>
        </div>
      `}
    </div>
  `;
}

// --- M8: Reporting Service dashboard and export ---

function renderReportsView() {
  const permittedReports = reportsVisibleToRole(state.currentRole);
  if (!permittedReports.includes(state.reportType)) state.reportType = permittedReports[0] || 'dashboard';
  const labels = {
    dashboard: 'Role-scoped dashboard',
    attendance: 'Clinical attendance',
    morbidity: 'Clinical morbidity (ICD-10)',
    revenue: 'Financial revenue by tender',
    'lab-tat': 'Laboratory turnaround time',
    pharmacy: 'Pharmacy dispensing volume',
    'wait-times': 'Operations wait-times',
    'district-preview': 'Legacy district summary (demo preview)'
  };
  const rows = getReportRows(state.reportType);
  const canExport = ['ADMIN', 'DOCTOR'].includes(state.currentRole);
  return `
    <div class="space-y-5">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-ccInk">Reporting & Analytics</h1>
        <p class="text-xs sm:text-sm text-ccSlate mt-0.5">Reporting Service supports role-scoped aggregates and CSV/PDF/XLSX. This local preview uses synthetic state and is not connected to its event-derived database.</p>
      </div>
      <div class="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
        Coverage limits: no live event adapter or approved data projection is wired here. Financial reports are Admin-only; Doctor exports are clinical-only. Inventory valuation, active queue length, department-level wait split, and official MINSANTE/DHIS2 submission are unavailable.
      </div>
      <div class="cc-card p-5 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label class="block text-xs font-medium text-ccSlate">Report
            <select onchange="state.reportType=this.value; loadSelectedReport();" class="cc-input w-full mt-1">
              ${permittedReports.map(report => `<option value="${report}" ${state.reportType === report ? 'selected' : ''}>${labels[report]}</option>`).join('')}
            </select>
          </label>
          <label class="block text-xs font-medium text-ccSlate">Start date
            <input id="report-from" type="date" value="${state.reportStartDate}" onchange="state.reportStartDate=this.value; loadSelectedReport();" class="cc-input w-full mt-1" />
          </label>
          <label class="block text-xs font-medium text-ccSlate">End date
            <input id="report-to" type="date" value="${state.reportEndDate}" onchange="state.reportEndDate=this.value; loadSelectedReport();" class="cc-input w-full mt-1" />
          </label>
          <label class="block text-xs font-medium text-ccSlate">Export language
            <select onchange="state.reportLanguage=this.value" class="cc-input w-full mt-1"><option value="EN" ${state.reportLanguage === 'EN' ? 'selected' : ''}>English</option><option value="FR" ${state.reportLanguage === 'FR' ? 'selected' : ''}>Français</option></select>
          </label>
        </div>
        <div class="flex flex-wrap gap-2">
          <button onclick="exportReport('CSV')" class="touch-target px-4 py-2 rounded-xl border border-ccBorder bg-white text-xs font-semibold">${t('exportCsv')}</button>
          <button onclick="exportReport('PDF')" class="touch-target px-4 py-2 rounded-xl bg-ccPrimary text-white text-xs font-semibold">${t('exportPdf')}</button>
          <button onclick="exportReport('XLSX')" ${canExport ? '' : 'disabled'} class="touch-target px-4 py-2 rounded-xl border border-ccBorder text-xs font-semibold disabled:opacity-50">Export XLSX</button>
          ${state.currentRole === 'DOCTOR' ? `<span class="self-center text-[11px] text-ccSlate">Doctor role is limited to clinical reports.</span>` : ''}
        </div>
        <div class="overflow-x-auto rounded-xl border border-ccBorder">
          <table class="w-full text-left">
            <thead><tr class="bg-ccInk text-white text-xs"><th class="p-3">Indicator / category</th><th class="p-3">Value</th><th class="p-3">Coverage / limitations</th></tr></thead>
            <tbody class="divide-y divide-ccBorder text-sm">
              ${rows.map(row => `<tr><td class="p-3 font-semibold">${escapeHtml(row.label)}</td><td class="p-3 font-mono">${escapeHtml(row.value)}</td><td class="p-3 text-xs text-ccSlate">${escapeHtml(row.note)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

// --- M9 & M10: Admin Staff, RBAC, Immutable Audit Log & SMS Templates ---
function renderAdminView() {
  return `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-ccInk">Identity, RBAC & Immutable Audit Trail (M9 / M10)</h1>
          <p class="text-xs sm:text-sm text-ccSlate mt-0.5">Live Identity Service users, account recovery, audit history, and CSV export.</p>
        </div>
        <div class="flex gap-2">
          <button onclick="state.adminTab='users'; render();" class="touch-target px-4 py-2 rounded-xl text-xs font-semibold ${state.adminTab === 'users' ? 'bg-ccInk text-white' : 'bg-white border border-ccBorder text-ccInk'}">
            Staff & Roles (${state.users.length})
          </button>
          <button onclick="state.adminTab='audit'; render();" class="touch-target px-4 py-2 rounded-xl text-xs font-semibold ${state.adminTab === 'audit' ? 'bg-ccInk text-white' : 'bg-white border border-ccBorder text-ccInk'}">
            Immutable Audit Log (${state.auditLogs.length})
          </button>
          <button onclick="state.adminTab='templates'; render();" class="touch-target px-4 py-2 rounded-xl text-xs font-semibold ${state.adminTab === 'templates' ? 'bg-ccInk text-white' : 'bg-white border border-ccBorder text-ccInk'}">
            Appointment Email
          </button>
        </div>
      </div>

      ${state.adminTab === 'users' ? `
        <div class="cc-card p-5 space-y-3">
          <div class="flex justify-end"><button onclick="openIdentityUserModal()" class="touch-target px-4 py-2 rounded-xl bg-ccPrimary text-white text-xs font-semibold">Create Staff User</button></div>
          <div class="overflow-x-auto rounded-xl border border-ccBorder">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-ccInk text-white text-xs">
                  <th class="py-3 px-4">Staff Full Name</th>
                  <th class="py-3 px-4">Username</th>
                  <th class="py-3 px-4">RBAC Role</th>
                  <th class="py-3 px-4">MFA / Security</th>
                  <th class="py-3 px-4">Account Status</th>
                  <th class="py-3 px-4 text-right">Admin Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-ccBorder text-sm">
                ${state.users.map(u => {
                  const isLocked = u.isLocked === true || Boolean(u.lockedAt);
                  return `
                    <tr>
                      <td class="py-3 px-4 font-bold text-ccInk">${escapeHtml(u.fullName)}<div class="text-[11px] font-normal text-ccSlate">${escapeHtml(u.email || '')}</div></td>
                      <td class="py-3 px-4 font-mono text-xs text-ccSlate">${u.username}</td>
                      <td class="py-3 px-4"><span class="px-2.5 py-1 rounded-lg bg-ccPrimarySubtle text-ccPrimary font-bold text-xs">${u.role}</span></td>
                      <td class="py-3 px-4 text-xs">${u.mfaEnabled ? '<span class="text-emerald-700 font-bold">TOTP MFA Enabled</span>' : '<span class="text-ccSlate">Password + JWT</span>'}</td>
                      <td class="py-3 px-4">
                        ${isLocked
                          ? `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-100 text-red-800">LOCKED (5 Failed Logins)</span>`
                          : `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${u.isActive === false ? 'bg-slate-200 text-slate-700' : 'bg-emerald-100 text-emerald-800'}">${u.isActive === false ? 'INACTIVE' : 'ACTIVE'}</span>`
                        }
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="inline-flex flex-wrap justify-end gap-1">
                          ${isLocked ? `<button onclick="openUnlockUserModal('${u.userId}')" class="touch-target px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold">Unlock</button>` : ''}
                          <button onclick="openIdentityUserModal('${u.userId}')" class="touch-target px-3 py-1.5 rounded-lg border border-ccBorder text-xs font-semibold">Edit</button>
                          <button onclick="resetIdentityPassword('${u.userId}')" class="touch-target px-3 py-1.5 rounded-lg border border-ccBorder text-xs font-semibold">Reset Password</button>
                          ${u.mfaEnabled ? `<button onclick="resetIdentityMfa('${u.userId}')" class="touch-target px-3 py-1.5 rounded-lg border border-ccBorder text-xs font-semibold">Reset MFA</button>` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : state.adminTab === 'audit' ? `
        <div class="cc-card p-5 space-y-3">
          <div class="p-3 rounded-xl bg-ccCanvas text-xs text-ccSlate flex items-center gap-2">
            <span class="material-symbols-rounded text-ccPrimary text-base">lock</span>
            <span><strong>Identity Service audit scope:</strong> entries are append-only and loaded from the backend. The visible table shows the latest loaded page; CSV export is generated by the service.</span>
          </div>
          <div class="flex flex-wrap gap-2">
            <input value="${escapeHtml(state.auditSearch)}" onchange="state.auditSearch=this.value; render();" placeholder="Filter action, actor, resource, role, or outcome" class="cc-input flex-1 min-w-[220px]" />
            <button onclick="exportIdentityAuditCsv()" class="touch-target px-4 py-2 rounded-lg border border-ccBorder text-xs font-semibold">Export Audit CSV (Admin)</button>
          </div>
          <div class="overflow-x-auto rounded-xl border border-ccBorder">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-ccInk text-white text-xs">
                  <th class="py-2.5 px-3">Timestamp (UTC)</th>
                  <th class="py-2.5 px-3">Actor & Role</th>
                  <th class="py-2.5 px-3">Action</th>
                  <th class="py-2.5 px-3">Resource</th>
                  <th class="py-2.5 px-3">Source IP</th>
                  <th class="py-2.5 px-3">Outcome</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-ccBorder text-xs">
                ${state.auditLogs.filter(log => `${log.action} ${log.user} ${log.resourceType} ${log.resourceId} ${log.role} ${log.outcome}`.toLowerCase().includes(state.auditSearch.toLowerCase())).map(log => `
                  <tr>
                    <td class="py-2.5 px-3 font-mono text-ccSlate">${escapeHtml(log.timestamp)}</td>
                    <td class="py-2.5 px-3 font-semibold text-ccInk">${escapeHtml(log.user)} <span class="text-ccSlate">(${escapeHtml(log.role)})</span></td>
                    <td class="py-2.5 px-3 font-mono font-bold text-ccPrimary">${escapeHtml(log.action)}</td>
                    <td class="py-2.5 px-3 font-mono">${escapeHtml(log.resourceType)}:${escapeHtml(log.resourceId)}</td>
                    <td class="py-2.5 px-3 font-mono text-ccSlate">${escapeHtml(log.sourceIp)}</td>
                    <td class="py-2.5 px-3">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${log.outcome === 'SUCCESS' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">${log.outcome}</span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : `
        <div class="cc-card p-5 space-y-4">
          <div>
            <h2 class="text-base font-bold text-ccInk">Appointment Email Event Delivery</h2>
            <p class="text-xs text-ccSlate mt-1">Notification Service accepts authenticated internal events and sends logistics-only emails through Nodemailer. It is not an operator inbox or a configurable SMS-template service.</p>
          </div>
          <div class="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">SMTP credentials, the event-receipt migration, readiness, and Appointment-to-Notification event delivery must be configured on the services. This HTML neither sends email nor reads delivery receipts.</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            ${['appointment.booked', 'appointment.rescheduled', 'appointment.cancelled', 'appointment.reminder_due', 'queue.called (optional)'].map(event => `<div class="rounded-lg border border-ccBorder p-3"><strong>${event}</strong><div class="text-ccSlate mt-1">Email only when patient email is present; delivery is service-owned.</div></div>`).join('')}
          </div>
          <h3 class="font-bold text-ccInk text-sm">Local demo event log</h3>
          ${state.appointmentEmailEvents.length ? `<div class="overflow-x-auto rounded-xl border border-ccBorder"><table class="w-full text-left"><thead><tr class="bg-ccInk text-white text-xs"><th class="p-3">Event</th><th class="p-3">Patient</th><th class="p-3">Email</th><th class="p-3">Status</th></tr></thead><tbody class="divide-y divide-ccBorder text-xs">${state.appointmentEmailEvents.map(event => `<tr><td class="p-3 font-mono">${escapeHtml(event.eventType)}</td><td class="p-3">${escapeHtml(event.patientName)}</td><td class="p-3">${escapeHtml(event.patientEmail)}</td><td class="p-3">${escapeHtml(event.status)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="rounded-xl border border-dashed border-ccBorderStrong p-5 text-sm text-ccSlate">No demo appointment email events.</div>`}
        </div>
      `}
    </div>
  `;
}

// --- M11: Offline Sync Outbox & Conflict Resolution Center (SCR-SYN-01) ---
function renderSyncCenterView() {
  const unresolved = state.syncConflicts.filter(c => c.status === 'UNRESOLVED');

  return `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-ccInk">Offline Sync Outbox & Conflict Resolution Center (M11)</h1>
          <p class="text-xs sm:text-sm text-ccSlate mt-0.5">Provisional UUID reconciliation (BR-SYN-04) & Side-by-Side Clinical Merge (SRS-INT-41)</p>
        </div>
        <div class="flex gap-2">
          <button onclick="toggleOfflineMode()" class="touch-target px-4 py-2 rounded-xl border border-ccBorder bg-white text-xs font-semibold text-ccInk hover:bg-ccCanvas">
            ${state.isOffline ? 'Simulate Reconnect LAN' : 'Simulate Power/WiFi Cut'}
          </button>
          <button onclick="triggerSyncNow()" class="touch-target px-4 py-2 rounded-xl bg-ccPrimary text-white text-xs font-semibold hover:bg-ccPrimaryHover flex items-center gap-1.5">
            <span class="material-symbols-rounded text-base">cloud_sync</span> ${t('syncNow')} (${state.syncOutbox.length})
          </button>
        </div>
      </div>

      <!-- Local Device Outbox -->
      <div class="cc-card p-5 space-y-3">
        <h2 class="text-base font-bold text-ccInk">Device Encrypted Local Outbox (${state.syncOutbox.length} Pending)</h2>
        ${state.syncOutbox.length === 0 ? `
          <div class="p-6 rounded-xl bg-ccCanvas/60 text-center text-xs text-ccSlate">
            All local offline transactions are synchronized with the Santé Plus LAN Server. Toggle <strong>Simulate Power/WiFi Cut</strong> in the top bar and register a patient or prescribe a drug to test offline queuing.
          </div>
        ` : `
          <div class="space-y-2">
            ${state.syncOutbox.map(op => `
              <div class="p-3.5 rounded-xl border border-amber-200 bg-amber-50/40 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <span class="font-mono font-bold text-ccInk">${op.offlineTransactionId}</span> · <strong>${op.targetService}</strong>
                  <div class="text-ccSlate mt-0.5">${op.summary} · Captured at ${op.createdAt}</div>
                </div>
                <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold">QUEUED</span>
              </div>
            `).join('')}
          </div>
        `}
      </div>

      <!-- Clinical Conflict Diff Resolution (BR-SYN-02 / SRS-INT-41) -->
      <div class="cc-card p-5 space-y-4">
        <h2 class="text-base font-bold text-ccInk">Flagged Synchronization Conflicts (${unresolved.length} Unresolved)</h2>
        ${state.syncConflicts.map(c => `
          <div class="p-5 rounded-xl border ${c.status === 'UNRESOLVED' ? 'border-red-300 bg-red-50/30' : 'border-emerald-200 bg-emerald-50/30'} space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span class="font-mono text-xs font-bold text-ccPrimary">${c.conflictId} · ${c.recordId}</span>
                <h3 class="text-sm font-bold text-ccInk mt-0.5">${c.patientName} — Field: ${c.field}</h3>
              </div>
              <span class="px-2.5 py-1 rounded-full text-xs font-bold ${c.status === 'UNRESOLVED' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}">
                ${c.status}
              </span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div class="p-3.5 rounded-xl bg-white border border-ccBorder">
                <div class="font-bold text-ccPrimary mb-1">Local Tablet Version (${c.tabletDevice})</div>
                <p class="text-ccInk leading-relaxed">${c.localVersion}</p>
              </div>
              <div class="p-3.5 rounded-xl bg-white border border-ccBorder">
                <div class="font-bold text-ccInk mb-1">Central LAN Server Version</div>
                <p class="text-ccInk leading-relaxed">${c.serverVersion}</p>
              </div>
            </div>

            ${c.status === 'UNRESOLVED' ? `
              <div class="flex flex-wrap justify-end gap-3">
                <button onclick="resolveSyncConflict('${c.conflictId}', 'SERVER_VERSION')" class="touch-target px-4 py-2 rounded-xl border border-ccBorder bg-white text-xs font-semibold text-ccInk hover:bg-ccCanvas">
                  Keep Server Version
                </button>
                <button onclick="resolveSyncConflict('${c.conflictId}', 'LOCAL_TABLET_MERGED')" class="touch-target px-4 py-2 rounded-xl bg-ccPrimary text-white text-xs font-semibold hover:bg-ccPrimaryHover">
                  Accept & Merge Local Tablet Version
                </button>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ============================================================================
