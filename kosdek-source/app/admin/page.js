import Link from 'next/link';
import { ArrowRight, Building2, Flag, Plus, ShieldCheck } from 'lucide-react';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { getCampus } from '@/lib/data';
import { Availability, Category, VerificationBadge } from '@/app/ui/cards';
import { rupiah, verification } from '@/lib/listings';

export default async function AdminPage() {
  await requireRole('ADMIN', '/admin');
  const [listings, open, campus] = await Promise.all([
    db.kosListing.findMany({ orderBy: { updatedAt: 'desc' }, select: { id: true, name: true, address: true, genderType: true, availableRooms: true, priceMonthly: true, lastVerifiedAt: true } }),
    db.listingFeedback.count({ where: { status: 'OPEN' } }), getCampus(),
  ]);
  const stale = listings.filter(({ lastVerifiedAt }) => verification(lastVerifiedAt, campus.staleThresholdDays).tone === 'stale').length;
  return <>
    <div className="stats-grid">
      <div className="stat-card"><span className="section-icon"><Building2 size={20} /></span><span>Total listings</span><strong>{listings.length}</strong></div>
      <Link className="stat-card" href="/admin/queue"><span className="section-icon"><Flag size={20} /></span><span>Open feedback</span><strong>{open}</strong></Link>
      <div className="stat-card"><span className="section-icon"><ShieldCheck size={20} /></span><span>Need verification</span><strong>{stale}</strong></div>
    </div>
    <section className="dashboard-panel">
      <div className="panel-heading"><div><h2>Kos listings</h2><p>Edit listing details, photos, and reviews.</p></div><Link className="button lime" href="/admin/listings/new"><Plus size={18} /> Add kos</Link></div>
      {listings.length ? <div className="table-wrap"><table className="data-table">
        <thead><tr><th>Kos</th><th>Category</th><th>Monthly rent</th><th>Rooms</th><th>Verification</th><th><span className="sr-only">Edit listing</span></th></tr></thead>
        <tbody>{listings.map((listing) => <tr key={listing.id}>
          <td><Link className="table-title" href={'/admin/listings/' + listing.id}>{listing.name}</Link><small>{listing.address}</small></td>
          <td><Category value={listing.genderType} /></td><td>{rupiah(listing.priceMonthly)}</td><td><Availability rooms={listing.availableRooms} /></td>
          <td><VerificationBadge date={listing.lastVerifiedAt?.toISOString()} threshold={campus.staleThresholdDays} /></td>
          <td><Link className="table-link" href={'/admin/listings/' + listing.id}>Edit <ArrowRight size={15} /></Link></td>
        </tr>)}</tbody>
      </table></div> : <p className="staff-empty">Add your first kos to start the directory.</p>}
    </section>
  </>;
}
