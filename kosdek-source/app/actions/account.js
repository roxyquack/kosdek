'use server';

import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { demoEnabled, isDemoUser, safeDestination, signIn, signOut } from '@/lib/auth';
import { checkPassword, hashPassword } from '@/lib/password.mjs';
import { emailField, failure, field, textField } from '@/lib/forms';

export async function login(_, form) {
  const email = field(form, 'Email').toLowerCase();
  const password = String(form.get('Password') ?? '');
  const user = email.length <= 254 && password.length <= 128 ? await db.user.findUnique({ where: { email } }) : null;
  if (!user?.active || (!demoEnabled && isDemoUser(user.id)) || !checkPassword(password, user.passwordHash)) {
    return { error: 'Email or password is incorrect.' };
  }
  await signIn(user.id);
  redirect(safeDestination(field(form, 'next'), user.role));
}

export async function demoLogin(form) {
  const id = field(form, 'demo');
  if (!demoEnabled || !isDemoUser(id)) redirect('/login');
  const user = await db.user.findUnique({ where: { id } });
  if (!user?.active) redirect('/login?unavailable=1');
  await signIn(id);
  redirect(safeDestination(field(form, 'next'), user.role));
}

export async function register(_, form) {
  let user;
  try {
    const name = textField(form, 'Name', 100);
    const email = emailField(form);
    const password = String(form.get('Password') ?? '');
    if (password.length < 8 || password.length > 128) return { error: 'Choose a password with 8 to 128 characters.' };
    user = await db.user.create({ data: { name, email, passwordHash: hashPassword(password) } });
  } catch (error) {
    return error.code === 'P2002' ? { error: 'An account already uses that email.' } : failure(error);
  }
  await signIn(user.id);
  redirect(safeDestination(field(form, 'next'), user.role));
}

export async function logout() {
  await signOut();
  redirect('/');
}
