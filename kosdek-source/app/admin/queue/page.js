import Link from 'next/link';
import { ArrowUpRight, Flag, ShieldCheck } from 'lucide-react';
import { resolveFeedback } from '@/app/actions/admin';
import { SubmitButton } from '@/app/ui/form';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { localDate } from '@/lib/format';

export default async function QueuePage() {
  await requireRole('ADMIN', '/admin/queue');
  const items = await db.listingFeedback.findMany({
    include: { kos: { select: { id: true, name: true } }, submittedBy: { select: { name: true } } }, orderBy: { createdAt: 'desc' },
  });
  const open = items.filter(({ status }) => status === 'OPEN');
  const resolved = items.filter(({ status }) => status === 'RESOLVED');
  return <>
    <section className="dashboard-panel">
      <div className="panel-heading"><div><h2>Verification & reports queue</h2><p>{open.length} open {open.length === 1 ? 'item' : 'items'} from students and visitors.</p></div></div>
      {open.length ? <ul className="queue-list">{open.map((item) => {
        const confirmation = item.type === 'CONFIRM_ACCURATE';
        return <li key={item.id}>
          <span className="section-icon">{confirmation ? <ShieldCheck size={20} /> : <Flag size={20} />}</span>
          <div className="queue-info"><span className={'status-chip ' + (confirmation ? 'success-chip' : 'warning-chip')}>{confirmation ? 'Confirm Accurate' : 'Report Outdated'}</span>
            <h3><Link href={'/admin/listings/' + item.kosId}>{item.kos.name} <ArrowUpRight size={15} /></Link></h3>
            {item.reason && <p>{item.reason}</p>}
            <small>{item.submittedBy?.name ?? 'Anonymous visitor'} · {localDate(item.createdAt)}</small></div>
          <div className="button-row">
            {confirmation && <form action={resolveFeedback.bind(null, item.id, true)}><SubmitButton variant="lime">Mark as Verified Today</SubmitButton></form>}
            <form action={resolveFeedback.bind(null, item.id, false)}><SubmitButton variant="outline">Resolve</SubmitButton></form>
          </div>
        </li>;
      })}</ul> : <p className="staff-empty">You’re all caught up.</p>}
    </section>
    <section className="dashboard-panel">
      <div className="panel-heading"><div><h2>Resolved feedback</h2><p>{resolved.length} closed {resolved.length === 1 ? 'item' : 'items'}</p></div></div>
      {resolved.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Kos</th><th>Feedback</th><th>Reason</th><th>Submitted</th></tr></thead><tbody>
        {resolved.map((item) => <tr key={item.id}><td><Link className="table-title" href={'/admin/listings/' + item.kosId}>{item.kos.name}</Link></td><td>{item.type === 'CONFIRM_ACCURATE' ? 'Confirm Accurate' : 'Report Outdated'}</td><td>{item.reason || '—'}</td><td>{localDate(item.createdAt)}</td></tr>)}
      </tbody></table></div> : <p className="staff-empty">Resolved feedback will appear here.</p>}
    </section>
  </>;
}
