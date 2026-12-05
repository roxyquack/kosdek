import AuthPage from '@/app/ui/auth-page';
export const metadata = { title: 'Log in' };
export default async function Login({ searchParams }) {
  const { next, unavailable } = await searchParams;
  return <AuthPage next={typeof next === 'string' ? next : ''} unavailable={unavailable === '1'} />;
}
