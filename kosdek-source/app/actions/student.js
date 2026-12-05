'use server';

import { revalidatePath } from 'next/cache';
import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function setBookmark(id, saved) {
  const user = await currentUser();
  if (!user) return { error: 'Sign in to save this kos.' };
  if (typeof id !== 'string' || typeof saved !== 'boolean') return { error: 'Invalid bookmark.' };
  try {
    if (saved) {
      await db.bookmark.upsert({
        where: { userId_kosId: { userId: user.id, kosId: id } },
        update: {},
        create: { userId: user.id, kosId: id },
      });
    } else {
      await db.bookmark.deleteMany({ where: { userId: user.id, kosId: id } });
    }
  } catch {
    return { error: 'This kos could not be saved. Try again.' };
  }
  revalidatePath('/saved');
  return { ok: true };
}

export async function submitListingFeedback(id, type, reason) {
  if (typeof id !== 'string' || !['CONFIRM_ACCURATE', 'REPORT_OUTDATED'].includes(type)) return { error: 'Invalid feedback.' };
  const comment = typeof reason === 'string' ? reason.trim() : '';
  if (type === 'REPORT_OUTDATED' && (!comment || comment.length > 300)) return { error: 'Enter a reason of up to 300 characters.' };
  const user = await currentUser();
  try {
    await db.listingFeedback.create({ data: {
      kosId: id, type, reason: type === 'REPORT_OUTDATED' ? comment : null, submittedByUserId: user?.id,
    } });
  } catch {
    return { error: 'Feedback could not be sent. Try again.' };
  }
  revalidatePath('/admin/queue');
  return { ok: true };
}

export async function submitSiteFeedback(wasHelpful, comment, visitNumber) {
  if (typeof wasHelpful !== 'boolean' || typeof comment !== 'string' || comment.length > 280 || ![2, 3].includes(visitNumber)) {
    return { error: 'Check your response and try again.' };
  }
  try {
    await db.siteFeedback.create({ data: { wasHelpful, comment: comment.trim() || null, visitNumber } });
  } catch {
    return { error: 'Your response could not be saved. Try again.' };
  }
  revalidatePath('/system');
  return { ok: true };
}
