import { describe, expect, it, vi } from 'vitest';
import { ClinicCareApiError, createClinicCareApiClient } from './clinicCareApi.js';

function success(data) {
  return new Response(JSON.stringify({ status: 'success', data }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

function error(status, code, message, details) {
  return new Response(JSON.stringify({
    status: 'error',
    error: { code, message, details, requestId: 'request-1' },
  }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const user = {
  userId: 'a0c9d5a3-4f4f-4df3-93c0-1d3f342b9c9b',
  username: 'clinic_admin',
  fullName: 'Clinic Admin',
  role: 'ADMIN',
  mustChangePassword: false,
};

describe('ClinicCare API client', () => {
  it('authenticates against Identity Service and unwraps protected API responses', async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(success({ accessToken: 'access-1', refreshToken: 'refresh-1', user }))
      .mockResolvedValueOnce(success([{ patientId: 'patient-1' }]));
    const api = createClinicCareApiClient({ baseUrl: '/api/v1', fetchImpl });

    await api.login('clinic_admin', 'password');
    const patients = await api.request('/patients');

    expect(fetchImpl.mock.calls[0][0]).toBe('/api/v1/auth/login');
    expect(JSON.parse(fetchImpl.mock.calls[0][1].body)).toEqual({
      username: 'clinic_admin',
      password: 'password',
    });
    expect(fetchImpl.mock.calls[1][1].headers.Authorization).toBe('Bearer access-1');
    expect(patients).toEqual([{ patientId: 'patient-1' }]);
  });

  it('rotates an expired access token once and retries the protected request', async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(success({ accessToken: 'access-1', refreshToken: 'refresh-1', user }))
      .mockResolvedValueOnce(error(401, 'ERR_TOKEN_INVALID', 'Expired token'))
      .mockResolvedValueOnce(success({ accessToken: 'access-2', refreshToken: 'refresh-2' }))
      .mockResolvedValueOnce(success({ items: ['live'] }));
    const api = createClinicCareApiClient({ baseUrl: '/api/v1', fetchImpl });

    await api.login('clinic_admin', 'password');
    await expect(api.request('/users')).resolves.toEqual({ items: ['live'] });

    expect(fetchImpl.mock.calls[2][0]).toBe('/api/v1/auth/refresh');
    expect(JSON.parse(fetchImpl.mock.calls[2][1].body)).toEqual({ refreshToken: 'refresh-1' });
    expect(fetchImpl.mock.calls[3][1].headers.Authorization).toBe('Bearer access-2');
  });

  it('exposes backend authentication errors and does not create an authenticated session', async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(error(401, 'ERR_TOKEN_INVALID', 'Invalid username or password'));
    const api = createClinicCareApiClient({ baseUrl: '/api/v1', fetchImpl });

    await expect(api.login('unknown', 'bad-password')).rejects.toMatchObject({
      name: 'ClinicCareApiError',
      status: 401,
      code: 'ERR_TOKEN_INVALID',
      requestId: 'request-1',
    });

    await expect(api.request('/users')).rejects.toBeInstanceOf(ClinicCareApiError);
  });

  it('preserves structured backend error details for conflict handling', async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(success({ accessToken: 'access-1', refreshToken: 'refresh-1', user }))
      .mockResolvedValueOnce(error(
        409,
        'ERR_DUPLICATE_CANDIDATES',
        'Possible matching records exist.',
        { candidates: [{ patientId: 'patient-1' }] },
      ));
    const api = createClinicCareApiClient({ baseUrl: '/api/v1', fetchImpl });
    await api.login('clinic_admin', 'password');

    await expect(api.request('/PatientServices', { method: 'POST', body: {} }))
      .rejects.toMatchObject({
        code: 'ERR_DUPLICATE_CANDIDATES',
        details: { candidates: [{ patientId: 'patient-1' }] },
      });
  });

  it('completes temporary password changes and MFA challenge flows', async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(success({
        accessToken: 'restricted-access',
        refreshToken: null,
        user: { ...user, mustChangePassword: true },
      }))
      .mockResolvedValueOnce(success({ mfaRequired: true, mfaEnrolled: false, challengeToken: 'challenge-1' }))
      .mockResolvedValueOnce(success({ secret: 'TOTPSECRET', otpauthUri: 'otpauth://totp/ClinicCare' }))
      .mockResolvedValueOnce(success({ accessToken: 'access-2', refreshToken: 'refresh-2', user }));
    const api = createClinicCareApiClient({ baseUrl: '/api/v1', fetchImpl });

    await api.login('clinic_admin', 'temporary-password');
    const passwordResult = await api.changePassword('temporary-password', 'New-Password-1!');
    const setup = await api.setupMfa();
    const session = await api.verifyMfa('123456');

    expect(passwordResult).toEqual({ mfaRequired: true, mfaEnrolled: false });
    expect(setup.secret).toBe('TOTPSECRET');
    expect(session.user).toEqual(user);
    expect(JSON.parse(fetchImpl.mock.calls[1][1].body)).toEqual({
      currentPassword: 'temporary-password',
      newPassword: 'New-Password-1!',
    });
  });
});
