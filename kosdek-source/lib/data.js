import { cache } from 'react';
import { db } from '@/lib/db';
import { campusDefaults } from '@/lib/campus.mjs';
import { distanceFromCampus, listingPhoto, ratingLabel } from '@/lib/listings';

export const getCampus = cache(async () => await db.systemSettings.findUnique({ where: { id: 1 } }) ?? campusDefaults);

export function cardData(listing, campus) {
  return {
    id: listing.id, name: listing.name, address: listing.address, genderType: listing.genderType,
    priceMonthly: listing.priceMonthly, availableRooms: listing.availableRooms, utilities: listing.utilities,
    rules: listing.rules, photo: listingPhoto(listing), lastVerifiedAt: listing.lastVerifiedAt?.toISOString(),
    distance: distanceFromCampus(listing, campus), rating: ratingLabel(listing.reviews),
  };
}
