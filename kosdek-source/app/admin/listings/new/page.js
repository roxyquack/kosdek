import { requireRole } from '@/lib/auth';
import { getCampus } from '@/lib/data';
import ListingEditor from '@/app/ui/listing-editor';

export default async function NewListing() {
  await requireRole('ADMIN', '/admin/listings/new');
  return <ListingEditor campus={await getCampus()} />;
}
