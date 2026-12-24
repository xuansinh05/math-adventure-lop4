import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { jwtVerify, SignJWT } from 'jose';

export const SESSION_COOKIE = 'ma_session';
/** Cookie không bí mật, chỉ để giao diện biết có nên gọi /api/me hay không. */
export const SESSION_HINT_COOKIE = 'ma_auth';
export const SESSION_MAX_AGE_SEC = 30 * 24 * 60 * 60;
const ISSUER = 'math-adventure';
const AUDIENCE = 'student';

function key(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}

export async function signStudentToken(studentId: string, secret: string, now: Date): Promise<string> {
  const iat = Math.floor(now.getTime() / 1000);
  return new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(studentId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt(iat)
    .setExpirationTime(iat + SESSION_MAX_AGE_SEC)
    .sign(key(secret));
}

/** Trả id học sinh, hoặc null nếu token sai, hết hạn hay bị sửa. */
export async function verifyStudentToken(token: string, secret: string, now: Date): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, key(secret), {
      algorithms: ['HS256'],
      issuer: ISSUER,
      audience: AUDIENCE,
      currentDate: now,
    });
    return typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

function isLocalhost(c: Context): boolean {
  const host = new URL(c.req.url).hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

export function setSessionCookie(c: Context, token: string): void {
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    secure: !isLocalhost(c),
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC,
  });
  setCookie(c, SESSION_HINT_COOKIE, '1', {
    secure: !isLocalhost(c),
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

export function clearSessionCookie(c: Context): void {
  deleteCookie(c, SESSION_COOKIE, { path: '/', secure: !isLocalhost(c), httpOnly: true, sameSite: 'Lax' });
  deleteCookie(c, SESSION_HINT_COOKIE, { path: '/', secure: !isLocalhost(c), sameSite: 'Lax' });
}

export function readSessionCookie(c: Context): string | undefined {
  return getCookie(c, SESSION_COOKIE);
}
