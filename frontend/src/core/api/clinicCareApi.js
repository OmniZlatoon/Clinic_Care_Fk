const DEFAULT_BASE_URL = '/api/v1';

export class ClinicCareApiError extends Error {
  constructor(message, { status, code, requestId, details, cause } = {}) {
    super(message, { cause });
    this.name = 'ClinicCareApiError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.details = details;
  }
}

function createClinicCareApi({
  baseUrl = import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL,
  fetchImpl = globalThis.fetch,
} = {}) {
  let session = null;
  let mfaChallengeToken = null;
  let refreshPromise = null;
  const apiBase = baseUrl.replace(/\/+$/, '');

  async function send(path, {
    method = 'GET',
    body,
    token,
    headers: extraHeaders = {},
    responseType = 'json',
    language = 'en',
  } = {}) {
    const headers = {
      Accept: responseType === 'json' ? 'application/json' : '*/*',
      'Accept-Language': language,
      'X-Correlation-ID': globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
      ...extraHeaders,
    };
    if (body !== undefined && !(body instanceof FormData) && responseType !== 'raw') {
      headers['Content-Type'] = 'application/json';
    }
    if (token) headers.Authorization = `Bearer ${token}`;

    let response;
    try {
      response = await fetchImpl(`${apiBase}${path}`, {
        method,
        headers,
        ...(body !== undefined
          ? { body: body instanceof FormData || responseType === 'raw' ? body : JSON.stringify(body) }
          : {}),
      });
    } catch (error) {
      throw new ClinicCareApiError('Could not reach the ClinicCare API Gateway.', { cause: error });
    }

    if (responseType === 'blob') {
      if (!response.ok) {
        const payload = await readErrorPayload(response);
        throw toApiError(response, payload);
      }
      return response.blob();
    }

    const payload = await readPayload(response);
    if (!response.ok || payload?.status === 'error') {
      throw toApiError(response, payload);
    }
    if (payload?.status === 'success' && Object.hasOwn(payload, 'data')) return payload.data;
    if (payload?.status === undefined && payload?.data !== undefined) return payload.data;
    if (payload?.status === undefined && payload !== null && typeof payload === 'object') return payload;
    if (response.status === 204) return null;
    throw new ClinicCareApiError('The API returned an unexpected response envelope.', {
      status: response.status,
      requestId: response.headers.get('x-correlation-id'),
    });
  }

  async function readPayload(response) {
    if (response.status === 204) return null;
    try {
      return await response.json();
    } catch (error) {
      throw new ClinicCareApiError(
        response.ok ? 'The API returned invalid JSON.' : `Request failed with status ${response.status}`,
        { status: response.status, requestId: response.headers.get('x-correlation-id'), cause: error },
      );
    }
  }

  async function readErrorPayload(response) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  function toApiError(response, payload) {
    return new ClinicCareApiError(
      payload?.error?.message || payload?.message || `Request failed with status ${response.status}`,
      {
        status: response.status,
        code: payload?.error?.code || payload?.code,
        details: payload?.error?.details,
        requestId: payload?.error?.requestId || payload?.meta?.requestId
          || payload?.correlationId || response.headers.get('x-correlation-id'),
      },
    );
  }

  async function refreshSession() {
    if (!session?.refreshToken) {
      session = null;
      throw new ClinicCareApiError('Your session has expired. Sign in again.', { status: 401 });
    }
    if (!refreshPromise) {
      refreshPromise = send('/auth/refresh', {
        method: 'POST',
        body: { refreshToken: session.refreshToken },
      }).then((result) => {
        if (!result?.accessToken || !result?.refreshToken) {
          throw new ClinicCareApiError('Identity Service returned an invalid refreshed session.');
        }
        session = { ...session, ...result };
        return session.accessToken;
      }).catch((error) => {
        session = null;
        throw error;
      }).finally(() => {
        refreshPromise = null;
      });
    }
    return refreshPromise;
  }

  function acceptSession(result) {
    if (!result?.accessToken || !result?.user?.userId || !result?.user?.role) {
      throw new ClinicCareApiError('Identity Service returned an incomplete session.');
    }
    session = result;
    mfaChallengeToken = null;
    return result;
  }

  async function request(path, options = {}) {
    if (!session?.accessToken) {
      throw new ClinicCareApiError('Sign in before requesting ClinicCare data.', { status: 401 });
    }
    try {
      return await send(path, { ...options, token: session.accessToken });
    } catch (error) {
      if (!(error instanceof ClinicCareApiError) || error.status !== 401 || path === '/auth/refresh') {
        throw error;
      }
      const accessToken = await refreshSession();
      return send(path, { ...options, token: accessToken });
    }
  }

  return {
    async login(username, password, language = 'en') {
      const result = await send('/auth/login', {
        method: 'POST',
        body: { username, password },
        language,
      });
      if (result?.mfaRequired) {
        if (!result.challengeToken) {
          throw new ClinicCareApiError('Identity Service returned an incomplete MFA challenge.');
        }
        session = null;
        mfaChallengeToken = result.challengeToken;
        return { mfaRequired: true, mfaEnrolled: result.mfaEnrolled === true };
      }
      return acceptSession(result);
    },

    async setupMfa(language = 'en') {
      if (!mfaChallengeToken) {
        throw new ClinicCareApiError('Sign in again before setting up MFA.');
      }
      return send('/auth/mfa/setup', {
        method: 'POST',
        body: { challengeToken: mfaChallengeToken },
        language,
      });
    },

    async verifyMfa(code, language = 'en') {
      if (!mfaChallengeToken) {
        throw new ClinicCareApiError('Sign in again before verifying MFA.');
      }
      const result = await send('/auth/mfa/verify', {
        method: 'POST',
        body: { challengeToken: mfaChallengeToken, code },
        language,
      });
      return acceptSession(result);
    },

    async changePassword(currentPassword, newPassword, language = 'en') {
      const result = await request('/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
        language,
      });
      if (result?.mfaRequired) {
        session = null;
        if (!result.challengeToken) {
          throw new ClinicCareApiError('Identity Service returned an incomplete MFA challenge.');
        }
        mfaChallengeToken = result.challengeToken;
        return { mfaRequired: true, mfaEnrolled: result.mfaEnrolled === true };
      }
      acceptSession(result);
      return { user: result.user };
    },

    async logout(language = 'en') {
      const current = session;
      session = null;
      mfaChallengeToken = null;
      if (!current?.refreshToken) return;
      await send('/auth/logout', {
        method: 'POST',
        body: { refreshToken: current.refreshToken },
        token: current.accessToken,
        language,
      });
    },

    clearSession() {
      session = null;
      mfaChallengeToken = null;
    },

    request,
  };
}

export function createClinicCareApiClient(options) {
  const api = createClinicCareApi(options);
  return {
    login: api.login,
    setupMfa: api.setupMfa,
    verifyMfa: api.verifyMfa,
    logout: api.logout,
    changePassword: api.changePassword,
    clearSession: api.clearSession,
    request: api.request,
  };
}
