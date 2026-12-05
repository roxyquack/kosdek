import { createHash, randomBytes } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { db } from '@/lib/db';

const cookieName = 'kosdek-session';
const demoUsers = ['student-demo', 'admin-demo', 'system-demo'];
const sessionLifetime = 30 * 86400;
const digest = (token) => createHash('sha256').update(token).digest('hex');
export const demoEnabled = process.env.DEMO_MODE !== 'false';
export const isDemoUser = (id) => demoUsers.includes(id);

export const currentUser = cache(async () => {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: digest(token) },
    include: { user: { select: { id: true, name: true, email: true, role: true, active: true } } },
  });
  if (!session || session.expiresAt <= new Date() || !session.user.active) return null;
  if (!demoEnabled && isDemoUser(session.user.id)) return null;
  return session.user;
});

export async function requireRole(role, next) {
  const user = await currentUser();
  if (!user) redirect('/login?next=' + encodeURIComponent(next));
  if (user.role !== role) redirect('/');
  return user;
}

export async function signIn(userId) {
  const jar = await cookies();
  const oldToken = jar.get(cookieName)?.value;
  if (oldToken) await db.session.deleteMany({ where: { tokenHash: digest(oldToken) } });
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + sessionLifetime * 1000);
  await db.session.create({ data: { tokenHash: digest(token), userId, expiresAt } });
  const hostHeaders = await headers();
  const secure = hostHeaders.get('x-forwarded-proto') === 'https' || hostHeaders.get('origin')?.startsWith('https://') || process.env.COOKIE_SECURE === 'true';
  jar.set(cookieName, token, { httpOnly: true, sameSite: 'lax', secure, path: '/', expires: expiresAt });
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: digest(token) } });
  jar.delete(cookieName);
}

export function roleHome(role) {
  return { SYSTEM_TEAM: '/system', ADMIN: '/admin' }[role] || '/';
}

export function safeDestination(next, role) {
  return /^\/(?:[a-z0-9_/-]+)?$/i.test(next) && !next.startsWith('//') ? next : roleHome(role);
}
