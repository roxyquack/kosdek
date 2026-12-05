import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { cardData, getCampus } from '@/lib/data';
import Discovery from '@/app/ui/discovery';

export default async function Home() {
  const [user, campus, rows] = await Promise.all([
    currentUser(), getCampus(), db.kosListing.findMany({ include: { reviews: { select: { rating: true } } } }),
  ]);
  const bookmarks = user ? await db.bookmark.findMany({ where: { userId: user.id }, select: { kosId: true } }) : [];
  return <Discovery listings={rows.map((row) => cardData(row, campus))} campus={campus} loggedIn={Boolean(user)} savedIds={bookmarks.map(({ kosId }) => kosId)} />;
}
