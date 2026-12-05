export const types = { CAMPUR: 'Campur', PUTRA: 'Putra', PUTRI: 'Putri' };

export function rupiah(amount) {
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(amount);
}

export function distanceLabel(meters) {
  if (meters == null) return 'Distance unavailable';
  if (meters < 1000) return meters + ' m';
  return new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format(meters / 1000) + ' km';
}

export function distanceFromCampus(listing, campus) {
  const { latitude, longitude, distanceMeters } = listing;
  if (latitude == null || longitude == null) return distanceMeters;
  const radians = Math.PI / 180;
  const latDifference = (latitude - campus.campusLat) * radians;
  const lngDifference = (longitude - campus.campusLng) * radians;
  const a = Math.sin(latDifference / 2) ** 2
    + Math.cos(campus.campusLat * radians) * Math.cos(latitude * radians) * Math.sin(lngDifference / 2) ** 2;
  return Math.round(6371000 * 2 * Math.asin(Math.sqrt(Math.min(1, a))));
}

export function verification(date, threshold) {
  const days = date ? Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86400000)) : Infinity;
  if (days >= threshold) return { tone: 'stale', text: 'Not verified recently — chat owner to check availability' };
  if (days <= 14) {
    const text = days === 0 ? 'Verified today' : 'Verified ' + days + (days === 1 ? ' day ago' : ' days ago');
    return { tone: 'fresh', text };
  }
  return { tone: 'neutral', text: 'Verified ' + Math.floor(days / 7) + ' weeks ago' };
}

export function ratingLabel(reviews) {
  return reviews.length ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1) : null;
}

export function whatsappLink(listing) {
  const message = 'Halo, saya mahasiswa dan tertarik dengan kamar di ' + listing.name + '. Apakah masih ada kamar kosong? Boleh minta informasi harga dan fasilitasnya? Terima kasih!';
  return 'https://wa.me/' + listing.ownerWhatsapp + '?text=' + encodeURIComponent(message);
}

export function listingPhoto(listing, index = 0) {
  return listing.images[index]?.startsWith('data:') ? '/api/photos/' + listing.id + '/' + index : listing.images[index];
}
