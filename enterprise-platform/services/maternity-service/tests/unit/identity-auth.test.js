import { describe, expect, it } from 'vitest';
import { generateKeyPair, SignJWT } from 'jose';
import { createTokenVerifier } from '../../src/authenticate.js';

const config = {
  identityJwksUrl: 'http://localhost:3002/api/v1/auth/jwks',
  identityJwtIssuer: 'identity-svc',
  staffJwtAudience: 'cliniccare-staff-portal',
};

async function issueToken(privateKey, audience = config.staffJwtAudience, role = 'NURSE') {
  return new SignJWT({ username: 'test.nurse', ...(role ? { role } : {}) })
    .setProtectedHeader({ alg: 'RS256' })
    .setIssuer(config.identityJwtIssuer)
    .setAudience(audience)
    .setSubject('11111111-1111-4111-8111-111111111111')
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(privateKey);
}

describe('Identity staff authentication', () => {
  it('accepts Identity-issued staff tokens and rejects other token audiences', async () => {
    const { privateKey, publicKey } = await generateKeyPair('RS256');
    const verify = createTokenVerifier(config, publicKey);

    await expect(verify(await issueToken(privateKey))).resolves.toEqual({
      userId: '11111111-1111-4111-8111-111111111111',
      role: 'NURSE',
    });
    await expect(verify(await issueToken(privateKey, 'cliniccare-local')))
      .rejects.toMatchObject({ code: 'ERR_UNAUTHENTICATED', status: 401 });
    await expect(verify(await issueToken(privateKey, config.staffJwtAudience, null)))
      .rejects.toMatchObject({ code: 'ERR_UNAUTHENTICATED', status: 401 });
  });
});
