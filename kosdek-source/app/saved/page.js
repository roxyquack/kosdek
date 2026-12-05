import Link from 'next/link';
import { ArrowLeft, Heart } from 'lucide-react';
import { currentUser } from '@/lib/auth';
import { cardData, getCampus } from '@/lib/data';
import { db } from '@/lib/db';
import SavedList from '@/app/ui/saved-list';

export const metadata = { title: 'Saved kos' };

export default async function SavedPage() {
  const [user, campus] = await Promise.all([currentUser(), getCampus()]);
  const bookmarks = user ? await db.bookmark.findMany({
    where: { userId: user.id }, orderBy: { createdAt: 'desc' },
    include: { kos: { include: { reviews: { select: { rating: true } } } } },
  }) : [];
  return <main className="shell collection-page">
    <Link className="back-link" href="/"><ArrowLeft size={17} /> Explore kos</Link>
    <h1>Saved kos</h1>
    {user ? <SavedList listings={bookmarks.map(({ kos }) => cardData(kos, campus))} threshold={campus.staleThresholdDays} /> : <div className="empty-state">
      <span className="section-icon"><Heart size={24} /></span>
      <h2>Keep your shortlist in one place</h2><p>Log in to save kos and come back to them anytime.</p><Link className="button dark" href="/login?next=/saved">Log in</Link>
    </div>}
  </main>;
}
