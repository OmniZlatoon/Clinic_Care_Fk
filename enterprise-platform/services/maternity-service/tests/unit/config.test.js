import { describe, expect, it } from 'vitest';
import { loadConfig } from '../../src/config.js';

const base = {
  DATABASE_URL: 'postgres://maternity:test@localhost:5432/maternity_test',
};

describe('configuration decisions', () => {
  it('pins the service schema and defaults clinical extensions off', () => {
    const config = loadConfig(base);
    expect(config.dbSchema).toBe('maternity_db');
    expect(config.identityJwksUrl).toBe('http://localhost:3002/api/v1/auth/jwks');
    expect(config.identityJwtIssuer).toBe('identity-svc');
    expect(config.staffJwtAudience).toBe('cliniccare-staff-portal');
    expect(config.ancProtocols).toEqual([]);
    expect(config.partographEnabled).toBe(false);
    expect(config.deliveryCaptureEnabled).toBe(false);
  });

  it('rejects malformed Identity and protocol configuration', () => {
    expect(() => loadConfig({ ...base, IDENTITY_JWKS_URL: 'invalid' })).toThrow(/IDENTITY_JWKS_URL/i);
    expect(() => loadConfig({ ...base, ANC_PROTOCOLS_JSON: '{' })).toThrow(/valid JSON/i);
    expect(() => loadConfig({ ...base, PARTOGRAPH_ENABLED: 'true' })).toThrow(/approved PARTOGRAPH_TEMPLATE_JSON/i);
  });

  it('requires outbound event transport in production', () => {
    expect(() => loadConfig({ ...base, NODE_ENV: 'production' })).toThrow(/EVENT_BUS_URL/i);
    expect(loadConfig({ ...base, NODE_ENV: 'production', EVENT_BUS_URL: 'https://events.example.test' }).eventBusUrl)
      .toBe('https://events.example.test');
  });
});
