import Link from 'next/link';
import { House } from 'lucide-react';

export default function NotFound() {
  return <main className="shell collection-page"><div className="empty-state">
    <span className="section-icon"><House size={26} /></span>
    <h1>Page unavailable</h1>
    <p>This page may have moved or the listing may have been removed.</p>
    <Link className="button dark" href="/">Explore kos</Link>
  </div></main>;
}
