import { Hono } from 'hono';
import { z } from 'zod';
import type { IdentifyResponse, LoginResponse, RegisterResponse, StudentProfile } from '../../shared/api';
import { avatarForName, normalizeClass, normalizeName } from '../../shared/normalize';
import { fail, parseBody, type AppContext, type AppEnv } from '../context';
import { generatePin, hashPin, isPinFormat, verifyPin } from '../pin';
import type { StudentRecord } from '../repo/types';
import { clearSessionCookie, setSessionCookie, signStudentToken } from '../session';

export const MAX_FAILED_PINS = 5;
export const LOCK_MS = 5 * 60 * 1000;

const IdentitySchema = z.object({
  fullName: z.string().max(200),
  className: z.string().max(40),
});
const LoginSchema = IdentitySchema.extend({ pin: z.string().max(10) });

export function toProfile(student: StudentRecord): StudentProfile {
  return {
    id: student.id,
    fullName: student.fullName,
    className: student.className,
    avatar: avatarForName(student.nameKey),
  };
}

function normalizeIdentity(c: AppContext, input: z.infer<typeof IdentitySchema>) {
  const name = normalizeName(input.fullName);
  if (!name.ok) return { response: fail(c, 400, name.error, 'INVALID_NAME') };
  const klass = normalizeClass(input.className);
  if (!klass.ok) return { response: fail(c, 400, klass.error, 'INVALID_CLASS') };
  return { identity: { ...name.value, ...klass.value } };
}

async function startSession(c: AppContext, student: StudentRecord) {
  const { jwtSecret, now, repo } = c.get('deps');
  setSessionCookie(c, await signStudentToken(student.id, jwtSecret(), now()));
  await repo.touchStudent(student.id, now());
}

function lockedMessage(until: Date, now: Date): string {
  const minutes = Math.max(1, Math.ceil((until.getTime() - now.getTime()) / 60_000));
  return `Em đã nhập sai mã ${MAX_FAILED_PINS} lần. Hãy đợi ${minutes} phút rồi thử lại nhé.`;
}

async function uniquePin(existing: readonly StudentRecord[]): Promise<string> {
  for (let tries = 0; tries < 50; tries += 1) {
    const pin = generatePin();
    const clashes = await Promise.all(existing.map((s) => verifyPin(pin, s.pinHash)));
    if (!clashes.some(Boolean)) return pin;
  }
  throw new Error('Không tạo được Mã thám hiểm không trùng');
}

export function createStudentRoutes() {
  const app = new Hono<AppEnv>();

  app.post('/identify', async (c) => {
    const body = await parseBody(c, IdentitySchema);
    if ('response' in body) return body.response;
    const result = normalizeIdentity(c, body.data);
    if ('response' in result) return result.response;
    const { identity } = result;
    const existing = await c.get('deps').repo.findStudentsByKey(identity.nameKey, identity.classKey);
    const response: IdentifyResponse = {
      status: existing.length > 0 ? 'needs_pin' : 'new',
      fullName: identity.fullName,
      className: identity.className,
    };
    return c.json(response);
  });

  app.post('/register', async (c) => {
    const body = await parseBody(c, IdentitySchema);
    if ('response' in body) return body.response;
    const result = normalizeIdentity(c, body.data);
    if ('response' in result) return result.response;
    const { repo } = c.get('deps');
    const existing = await repo.findStudentsByKey(result.identity.nameKey, result.identity.classKey);
    const pin = await uniquePin(existing);
    const student = await repo.createStudent({ ...result.identity, pinHash: await hashPin(pin) });
    await startSession(c, student);
    const response: RegisterResponse = { student: toProfile(student), pin };
    return c.json(response, 201);
  });

  app.post('/login', async (c) => {
    const body = await parseBody(c, LoginSchema);
    if ('response' in body) return body.response;
    const result = normalizeIdentity(c, body.data);
    if ('response' in result) return result.response;
    const pin = body.data.pin.trim();
    if (!isPinFormat(pin)) return fail(c, 400, 'Mã thám hiểm gồm đúng 4 chữ số.', 'INVALID_PIN_FORMAT');

    const { repo, now } = c.get('deps');
    const current = now();
    const candidates = await repo.findStudentsByKey(result.identity.nameKey, result.identity.classKey);
    if (candidates.length === 0) {
      return fail(c, 404, 'Chưa có nhà thám hiểm nào tên này ở lớp này. Em kiểm tra lại nhé.', 'NOT_FOUND');
    }
    const isLocked = (s: StudentRecord) => s.lockedUntil !== null && s.lockedUntil > current;
    const active = candidates.filter((s) => !isLocked(s));
    if (active.length === 0) {
      const soonest = new Date(Math.min(...candidates.map((s) => s.lockedUntil?.getTime() ?? 0)));
      return fail(c, 423, lockedMessage(soonest, current), 'LOCKED');
    }

    for (const student of active) {
      if (await verifyPin(pin, student.pinHash)) {
        await repo.updatePinState(student.id, { failedPinCount: 0, lockedUntil: null });
        await startSession(c, student);
        const response: LoginResponse = { student: toProfile(student) };
        return c.json(response);
      }
    }

    let remaining = MAX_FAILED_PINS;
    let lockedUntil: Date | null = null;
    for (const student of active) {
      const failed = student.failedPinCount + 1;
      if (failed >= MAX_FAILED_PINS) {
        lockedUntil = new Date(current.getTime() + LOCK_MS);
        await repo.updatePinState(student.id, { failedPinCount: 0, lockedUntil });
      } else {
        remaining = Math.min(remaining, MAX_FAILED_PINS - failed);
        await repo.updatePinState(student.id, { failedPinCount: failed, lockedUntil: null });
      }
    }
    if (lockedUntil && remaining === MAX_FAILED_PINS) {
      return fail(c, 423, lockedMessage(lockedUntil, current), 'LOCKED');
    }
    return fail(c, 401, `Mã thám hiểm chưa đúng. Em còn ${remaining} lần thử.`, 'WRONG_PIN');
  });

  app.post('/logout', (c) => {
    clearSessionCookie(c);
    return c.json({ ok: true });
  });

  return app;
}
