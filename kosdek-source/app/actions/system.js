'use server';

import { revalidatePath } from 'next/cache';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { audit, emailField, failure, field, numberField, textField } from '@/lib/forms';
import { hashPassword } from '@/lib/password.mjs';

export async function saveSettings(_, form) {
  const actor = await requireRole('SYSTEM_TEAM', '/system/settings');
  try {
    const tags = (name) => [...new Set(textField(form, name, 1500, false).split('\n').map((tag) => tag.trim()).filter(Boolean))];
    const settings = {
      campusName: textField(form, 'Campus name', 120),
      campusShortName: textField(form, 'Campus abbreviation', 24),
      campusArea: textField(form, 'Campus area', 60),
      campusLat: numberField(form, 'Campus latitude', -90, 90, { decimal: true }),
      campusLng: numberField(form, 'Campus longitude', -180, 180, { decimal: true }),
      staleThresholdDays: numberField(form, 'Stale threshold', 1, 3650),
      utilityTags: tags('Facility tags'),
      ruleTags: tags('House rule tags'),
      updatedById: actor.id,
    };
    await db.$transaction(async (tx) => {
      await tx.systemSettings.upsert({ where: { id: 1 }, update: settings, create: settings });
      await audit(tx, actor.id, 'Updated system settings', settings.campusName, { staleThresholdDays: settings.staleThresholdDays });
    });
  } catch (error) {
    return failure(error);
  }
  revalidatePath('/', 'layout');
  return { notice: 'Campus settings saved.' };
}

export async function createAccount(_, form) {
  const actor = await requireRole('SYSTEM_TEAM', '/system/users');
  try {
    const name = textField(form, 'Name', 100);
    const email = emailField(form);
    const password = String(form.get('Password') ?? '');
    const role = field(form, 'Role');
    if (!['STUDENT', 'ADMIN'].includes(role)) throw new Error('Choose a valid account role.');
    if (password.length < 8 || password.length > 128) throw new Error('Enter a password with 8 to 128 characters.');
    await db.$transaction(async (tx) => {
      const account = await tx.user.create({ data: { name, email, role, passwordHash: hashPassword(password) } });
      await audit(tx, actor.id, 'Created account', name, { userId: account.id, role });
    });
  } catch (error) {
    return error.code === 'P2002' ? { error: 'An account already uses that email.' } : failure(error);
  }
  revalidatePath('/system/users');
  revalidatePath('/system/audit');
  return { notice: 'Account created.' };
}

export async function updateAccount(id, _, form) {
  const actor = await requireRole('SYSTEM_TEAM', '/system/users');
  const role = field(form, 'Role');
  const activeValue = field(form, 'Status');
  if (!['STUDENT', 'ADMIN'].includes(role) || !['active', 'disabled'].includes(activeValue)) return { error: 'Choose a valid role and status.' };
  const active = activeValue === 'active';
  try {
    await db.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id } });
      if (!user || user.role === 'SYSTEM_TEAM') throw new Error('This account cannot be edited.');
      if (user.role === role && user.active === active) return;
      await tx.user.update({ where: { id }, data: { role, active } });
      if (!active) await tx.session.deleteMany({ where: { userId: id } });
      await audit(tx, actor.id, 'Updated account', user.name, { userId: id, previousRole: user.role, role, active });
    });
  } catch (error) {
    return failure(error);
  }
  revalidatePath('/system/users');
  revalidatePath('/system/audit');
  return { notice: 'Account updated.' };
}
