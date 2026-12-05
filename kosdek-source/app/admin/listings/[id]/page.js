import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { getCampus } from '@/lib/data';
import { db } from '@/lib/db';
import ListingEditor from '@/app/ui/listing-editor';

export default async function EditListing({ params, searchParams }) {
  const { id } = await params;
  await requireRole('ADMIN', '/admin/listings/' + id);
  const [listing, campus, query] = await Promise.all([
    db.kosListing.findUnique({ where: { id }, include: { reviews: { orderBy: { createdAt: 'desc' } } } }),
    getCampus(), searchParams,
  ]);
  if (!listing) notFound();
  return <ListingEditor listing={listing} campus={campus} saved={query.saved === '1'} />;
}
