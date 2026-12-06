import AuthPage from '@/app/ui/auth-page';
export const metadata = { title: 'Create account' };
export default async function Register({ searchParams }) {
  const { next } = await searchParams;
  return <AuthPage registration next={typeof next === 'string' ? next : ''} />;
}
