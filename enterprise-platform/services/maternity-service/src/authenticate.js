import { createRemoteJWKSet, jwtVerify } from 'jose';

const STAFF_ROLES = new Set(['DOCTOR', 'NURSE', 'LABORATORY', 'PHARMACY', 'CASHIER', 'ADMIN']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function createTokenVerifier(config, jwks = createRemoteJWKSet(new URL(config.identityJwksUrl))) {
  return async (token) => {
    try {
      const { payload } = await jwtVerify(token, jwks, {
        algorithms: ['RS256'],
        issuer: config.identityJwtIssuer,
        audience: config.staffJwtAudience,
      });
      if (typeof payload.sub !== 'string' || !UUID.test(payload.sub) ||
        typeof payload.role !== 'string' || !STAFF_ROLES.has(payload.role)) {
        throw new Error('Invalid staff token claims');
      }
      return { userId: payload.sub.toLowerCase(), role: payload.role };
    } catch (error) {
      const code = error?.code || error?.cause?.code;
      if (typeof code === 'string' && ([
        'ERR_JWKS_INVALID', 'ERR_JWKS_MULTIPLE_MATCHING_KEYS', 'ERR_JWKS_TIMEOUT',
        'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND',
      ].includes(code))) {
        throw Object.assign(new Error('Identity signing keys are unavailable'), {
          status: 503,
          code: 'ERR_SERVICE_UNAVAILABLE',
        });
      }
      throw Object.assign(new Error('Invalid staff token'), {
        status: 401,
        code: 'ERR_UNAUTHENTICATED',
      });
    }
  };
}

export function authenticate(verifyToken, { auditDenied } = {}) {
  return async (req, _res, next) => {
    const match = /^Bearer\s+(.+)$/i.exec(req.get('authorization') ?? '');
    if (!match) {
      try {
        await auditDenied?.({ actorId: null, role: null, action: `${req.method} ${req.path}`, correlationId: req.id, sourceIp: req.ip });
      } catch {
        return next(Object.assign(new Error('Audit service unavailable'), { status: 503, code: 'ERR_SERVICE_UNAVAILABLE' }));
      }
      return next(Object.assign(new Error('Authentication required'), { status: 401, code: 'ERR_UNAUTHENTICATED' }));
    }
    try {
      req.user = { ...(await verifyToken(match[1].trim())), correlationId: req.id };
      req.staffToken = match[1].trim();
      return next();
    } catch (error) {
      try {
        await auditDenied?.({ actorId: null, role: null, action: `${req.method} ${req.path}`, correlationId: req.id, sourceIp: req.ip });
      } catch {
        return next(Object.assign(new Error('Audit service unavailable'), { status: 503, code: 'ERR_SERVICE_UNAVAILABLE' }));
      }
      if (error?.code === 'ERR_SERVICE_UNAVAILABLE') return next(error);
      return next(Object.assign(new Error('Authentication required'), { status: 401, code: 'ERR_UNAUTHENTICATED' }));
    }
  };
}

export function authorize(roles, { auditDenied } = {}) {
  return async (req, _res, next) => {
    if (req.user && roles.includes(req.user.role)) return next();
    try {
      await auditDenied?.({
        actorId: req.user?.userId ?? null,
        role: req.user?.role ?? null,
        action: `${req.method} ${req.path}`,
        correlationId: req.id,
        sourceIp: req.ip,
      });
    } catch {
      return next(Object.assign(new Error('Audit service unavailable'), { status: 503, code: 'ERR_SERVICE_UNAVAILABLE' }));
    }
    return next(Object.assign(new Error('Forbidden'), { status: 403, code: 'ERR_FORBIDDEN' }));
  };
}
