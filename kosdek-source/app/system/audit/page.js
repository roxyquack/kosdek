import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { localDateTime } from '@/lib/format';

export default async function AuditPage({ searchParams }) {
  await requireRole('SYSTEM_TEAM', '/system/audit');
  const params = await searchParams;
  const size = 30;
  const total = await db.auditLog.count();
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(pages, Math.max(1, Number.parseInt(params.page, 10) || 1));
  const logs = await db.auditLog.findMany({
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], skip: (page - 1) * size, take: size,
    include: { actor: { select: { name: true } } },
  });
  return <section className="dashboard-panel">
    <div className="panel-heading"><div><h2>Audit log</h2><p>Listing changes, verification decisions, resolved feedback, and system changes.</p></div></div>
    {logs.length ? <div className="table-wrap"><table className="data-table">
      <thead><tr><th>Activity</th><th>Target</th><th>Actor</th><th>Time (WIB)</th></tr></thead>
      <tbody>{logs.map((log) => <tr key={log.id}>
        <td><strong>{log.action}</strong>{Object.keys(log.details).length > 0 && <details className="audit-details"><summary>Details</summary><dl>
          {Object.entries(log.details).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>)}
        </dl></details>}</td><td>{log.targetEntity}</td><td>{log.actor.name}</td><td>{localDateTime(log.createdAt)}</td>
      </tr>)}</tbody>
    </table></div> : <p className="staff-empty">No activity has been recorded yet.</p>}
    {pages > 1 && <div className="pagination">
      {page > 1 && <Link className="button outline" href={'?page=' + (page - 1)}>Previous</Link>}
      <span>Page {page} of {pages}</span>
      {page < pages && <Link className="button outline" href={'?page=' + (page + 1)}>Next</Link>}
    </div>}
  </section>;
}
