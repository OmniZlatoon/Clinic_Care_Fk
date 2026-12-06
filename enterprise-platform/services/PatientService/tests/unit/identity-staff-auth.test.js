import { describe, expect, it } from 'vitest';
import { generateKeyPair, SignJWT } from 'jose';
import { createIdentityStaffTokenVerifier } from '../../src/middleware/authenticate-staff-api.js';

const config = {
  identityJwksUrl: 'http://localhost:3002/api/v1/auth/jwks',
  identityJwtIssuer: 'identity-svc',
  identityJwtAudience: 'cliniccare-staff-portal',
};

async function issueToken(privateKey, { role = 'NURSE', scope, audience = config.identityJwtAudience } = {}) {
  return new SignJWT({ username: 'test.nurse', ...(role ? { role } : {}), ...(scope ? { scope } : {}) })
    .setProtectedHeader({ alg: 'RS256' })
    .setIssuer(config.identityJwtIssuer)
    .setAudience(audience)
    .setSubject('11111111-1111-4111-8111-111111111111')
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(privateKey);
}

describe('Identity staff token verification', () => {
  it('accepts a signed Identity token for the staff audience and an allowed role', async () => {
    const { privateKey, publicKey } = await generateKeyPair('RS256');
    const verify = createIdentityStaffTokenVerifier(config, publicKey);
    const token = await issueToken(privateKey);

    await expect(verify(token)).resolves.toMatchObject({
      role: 'NURSE',
      userId: '11111111-1111-4111-8111-111111111111',
    });
  });

  it('rejects wrong-audience and restricted-scope tokens', async () => {
    const { privateKey, publicKey } = await generateKeyPair('RS256');
    const verify = createIdentityStaffTokenVerifier(config, publicKey);

    await expect(verify(await issueToken(privateKey, { audience: 'cliniccare-local' })))
      .rejects.toMatchObject({ code: 'ERR_UNAUTHENTICATED' });
    await expect(verify(await issueToken(privateKey, { role: null, scope: 'password_change' })))
      .rejects.toMatchObject({ code: 'ERR_UNAUTHENTICATED' });
  });
});
