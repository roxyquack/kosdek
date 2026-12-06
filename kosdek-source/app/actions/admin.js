'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { getCampus } from '@/lib/data';
import { db } from '@/lib/db';
import { audit, failure, field, numberField, textField } from '@/lib/forms';
import { types } from '@/lib/listings';

function updateListingPages(id) {
  revalidatePath('/');
  revalidatePath('/saved');
  revalidatePath('/kos/' + id);
  revalidatePath('/admin', 'layout');
  revalidatePath('/system');
}

function validPhoto(data, mime) {
  if (mime === 'image/jpeg') return data.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
  if (mime === 'image/png') return data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return mime === 'image/webp' && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP';
}

async function photoUploads(form) {
  const uploads = [];
  for (const file of form.getAll('photos').filter((entry) => typeof entry !== 'string' && entry.size > 0)) {
    if (file.size > 2 * 1024 * 1024) throw new Error('Each photo must be 2 MB or smaller.');
    const data = Buffer.from(await file.arrayBuffer());
    if (!validPhoto(data, file.type)) throw new Error('Upload JPEG, PNG, or WebP photos.');
    uploads.push('data:' + file.type + ';base64,' + data.toString('base64'));
  }
  return uploads;
}

export async function saveListing(id, _, form) {
  const user = await requireRole('ADMIN', '/admin');
  let saved;
  try {
    const campus = await getCampus();
    const name = textField(form, 'Kos name', 100);
    const address = textField(form, 'Address', 250);
    const description = textField(form, 'Description', 3000);
    const genderType = field(form, 'Category');
    if (!Object.hasOwn(types, genderType)) throw new Error('Choose a kos category.');
    const ownerWhatsapp = textField(form, 'Owner WhatsApp', 30).replace(/[+\-\s()]/g, '').replace(/^0/, '62');
    if (!/^[1-9]\d{7,14}$/.test(ownerWhatsapp)) throw new Error('Enter a WhatsApp number with its country code.');
    const distanceMeters = numberField(form, 'Distance in meters', 0, 1000000, { optional: true });
    const latitude = numberField(form, 'Latitude', -90, 90, { optional: true, decimal: true });
    const longitude = numberField(form, 'Longitude', -180, 180, { optional: true, decimal: true });
    if ((latitude == null) !== (longitude == null) || (latitude == null && distanceMeters == null)) {
      throw new Error('Enter a distance or both coordinates.');
    }
    const data = {
      name, address, description, genderType, ownerWhatsapp, distanceMeters, latitude, longitude,
      priceMonthly: numberField(form, 'Monthly rent', 1, 1000000000),
      priceYearly: numberField(form, 'Yearly rent', 1, 1000000000, { optional: true }),
      availableRooms: numberField(form, 'Available rooms', 0, 10000),
    };
    const uploads = await photoUploads(form);
    const removed = form.getAll('removePhoto');
    const cover = field(form, 'Cover photo');
    saved = await db.$transaction(async (tx) => {
      const current = id ? await tx.kosListing.findUnique({ where: { id } }) : null;
      if (id && !current) throw new Error('This kos no longer exists.');
      const currentPhotos = current?.images ?? [];
      const images = currentPhotos.filter((_, index) => !removed.includes(String(index)));
      if (cover && !removed.includes(cover) && currentPhotos[Number(cover)]) {
        const coverIndex = images.indexOf(currentPhotos[Number(cover)]);
        images.unshift(...images.splice(coverIndex, 1));
      }
      images.push(...uploads);
      if (images.length > 8) throw new Error('Keep up to 8 listing photos.');
      const knownUtilities = new Set([...campus.utilityTags, ...(current?.utilities ?? [])]);
      const knownRules = new Set([...campus.ruleTags, ...(current?.rules ?? [])]);
      const values = {
        ...data, images,
        utilities: [...new Set(form.getAll('utilities'))].filter((tag) => knownUtilities.has(tag)),
        rules: [...new Set(form.getAll('rules'))].filter((tag) => knownRules.has(tag)),
      };
      const result = id ? await tx.kosListing.update({ where: { id }, data: values })
        : await tx.kosListing.create({ data: { ...values, createdByAdminId: user.id } });
      await audit(tx, user.id, id ? 'Updated listing' : 'Created listing', result.name, { kosId: result.id });
      return result;
    });
  } catch (error) {
    return failure(error);
  }
  updateListingPages(saved.id);
  redirect('/admin/listings/' + saved.id + '?saved=1');
}

export async function deleteListing(id) {
  const user = await requireRole('ADMIN', '/admin');
  await db.$transaction(async (tx) => {
    const listing = await tx.kosListing.findUnique({ where: { id }, select: { name: true } });
    if (!listing) return;
    await tx.kosListing.delete({ where: { id } });
    await audit(tx, user.id, 'Deleted listing', listing.name, { kosId: id });
  });
  updateListingPages(id);
  redirect('/admin');
}

export async function verifyListing(id) {
  const user = await requireRole('ADMIN', '/admin');
  await db.$transaction(async (tx) => {
    const listing = await tx.kosListing.update({ where: { id }, data: { lastVerifiedAt: new Date() } });
    await audit(tx, user.id, 'Verified listing', listing.name, { kosId: id, source: 'Manual' });
  });
  updateListingPages(id);
}

export async function saveReview(kosId, reviewId, _, form) {
  const user = await requireRole('ADMIN', '/admin');
  try {
    const values = {
      residentName: textField(form, 'Resident name', 80),
      residentInfo: textField(form, 'Major and batch', 80) + ' • ' + textField(form, 'Stay duration', 60),
      rating: numberField(form, 'Rating', 1, 5),
      comment: textField(form, 'Quote', 1200),
    };
    await db.$transaction(async (tx) => {
      const listing = await tx.kosListing.findUniqueOrThrow({ where: { id: kosId }, select: { name: true } });
      const review = reviewId
        ? await tx.kosReview.update({ where: { id: reviewId, kosId }, data: values })
        : await tx.kosReview.create({ data: { ...values, kosId, addedByAdminId: user.id } });
      await audit(tx, user.id, reviewId ? 'Updated resident review' : 'Added resident review', listing.name, { kosId, reviewId: review.id });
    });
  } catch (error) {
    return failure(error);
  }
  updateListingPages(kosId);
  return { notice: 'Resident review saved.' };
}

export async function deleteReview(kosId, reviewId) {
  const user = await requireRole('ADMIN', '/admin');
  await db.$transaction(async (tx) => {
    const listing = await tx.kosListing.findUniqueOrThrow({ where: { id: kosId }, select: { name: true } });
    if ((await tx.kosReview.deleteMany({ where: { id: reviewId, kosId } })).count) {
      await audit(tx, user.id, 'Deleted resident review', listing.name, { kosId, reviewId });
    }
  });
  updateListingPages(kosId);
}

export async function resolveFeedback(id, verify) {
  const user = await requireRole('ADMIN', '/admin/queue');
  const kosId = await db.$transaction(async (tx) => {
    const item = await tx.listingFeedback.findUnique({ where: { id }, include: { kos: { select: { name: true } } } });
    if (!item || (verify && item.type !== 'CONFIRM_ACCURATE')) return null;
    const claimed = await tx.listingFeedback.updateMany({ where: { id, status: 'OPEN' }, data: { status: 'RESOLVED' } });
    if (!claimed.count) return null;
    if (verify) {
      await tx.kosListing.update({ where: { id: item.kosId }, data: { lastVerifiedAt: new Date() } });
      await audit(tx, user.id, 'Verified listing', item.kos.name, { kosId: item.kosId, source: 'Student confirmation', feedbackId: id });
    }
    await audit(tx, user.id, 'Resolved student feedback', item.kos.name, { kosId: item.kosId, feedbackId: id, type: item.type });
    return item.kosId;
  });
  if (kosId) updateListingPages(kosId);
}
