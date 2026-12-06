import { db } from '@/lib/db';

export async function GET(_, { params }) {
  const { id, index } = await params;
  if (!/^\d+$/.test(index)) return new Response(null, { status: 404 });
  const listing = await db.kosListing.findUnique({ where: { id }, select: { images: true } });
  const photo = listing?.images[Number(index)];
  const match = typeof photo === 'string' && /^data:(image\/(?:jpeg|webp|png));base64,(.+)$/.exec(photo);
  if (!match) return new Response(null, { status: 404 });
  return new Response(Buffer.from(match[2], 'base64'), {
    headers: { 'Content-Type': match[1], 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' },
  });
}
