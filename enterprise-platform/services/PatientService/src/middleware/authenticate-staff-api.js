// WHAT: Authenticates staff API requests with Identity-issued access tokens.
// COVERS: staff JWT issuer, audience, and role enforcement
// USES: Identity JWKS and the service role policy
import { AppError } from '../domain/errors.js';
import { STAFF_ROLES } from '../config/role-policy.js';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function createIdentityStaffTokenVerifier(config, jwks = createRemoteJWKSet(new URL(config.identityJwksUrl))) {
  return async (token) => {
    try {
      const { payload } = await jwtVerify(token, jwks, {
        algorithms: ['RS256'],
        issuer: config.identityJwtIssuer,
        audience: config.identityJwtAudience,
      });
      if (typeof payload.sub !== 'string' || !UUID.test(payload.sub) ||
        typeof payload.role !== 'string' || !STAFF_ROLES.includes(payload.role)) {
        throw new AppError('ERR_UNAUTHENTICATED', 'Authentication is required.');
      }
      return { ...payload, userId: payload.sub };
    } catch (error) {
      if (error instanceof AppError) throw error;
      const code = error?.code || error?.cause?.code;
      if (typeof code === 'string' && ([
        'ERR_JWKS_INVALID', 'ERR_JWKS_MULTIPLE_MATCHING_KEYS', 'ERR_JWKS_TIMEOUT',
        'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND',
      ].includes(code))) {
        throw new AppError('ERR_SERVICE_UNAVAILABLE', 'Identity signing keys are unavailable.');
      }
      throw new AppError('ERR_UNAUTHENTICATED', 'Authentication is required.');
    }
  };
}

export function authenticateStaffApi(verifyToken) {
  return async (req, _res, next) => {
    const match = /^Bearer ([^\s]+)$/i.exec(req.get('authorization') ?? '');
    if (!match) return next(new AppError('ERR_UNAUTHENTICATED', 'Authentication is required.'));
    try {
      req.user = await verifyToken(match[1]);
      return next();
    } catch (error) {
      return next(error);
    }
  };
}
