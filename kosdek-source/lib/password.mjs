import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + scryptSync(password, salt, 64).toString('hex');
}

export function checkPassword(password, hash) {
  const [salt, key] = hash.split(':');
  const expected = Buffer.from(key, 'hex');
  return timingSafeEqual(expected, scryptSync(password, salt, expected.length));
}
