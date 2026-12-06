import { demoEnabled, isDemoUser, safeDestination, signIn } from '@/lib/auth';
import { db } from '@/lib/db';
import { field } from '@/lib/forms';

function redirectTo(path) {
  return new Response(null, { status: 303, headers: { Location: path } });
}

export async function POST(request) {
  if (!demoEnabled) return new Response(null, { status: 404 });

  // The browser identifies same-origin form submissions even if a proxy rewrites Host.
  if (request.headers.get('sec-fetch-site') !== 'same-origin') {
    return new Response('Open the Kosdek login page to choose a demo account.', { status: 403 });
  }

  const form = await request.formData();
  const id = field(form, 'demo');
  if (!isDemoUser(id)) return redirectTo('/login');

  const user = await db.user.findUnique({ where: { id }, select: { active: true, role: true } });
  if (!user?.active) return redirectTo('/login?unavailable=1');

  await signIn(id);
  return redirectTo(safeDestination(field(form, 'next'), user.role));
}
