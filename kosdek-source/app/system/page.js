import { MessageSquare, ThumbsUp, Vote } from 'lucide-react';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { localDate } from '@/lib/format';

export default async function HelpfulnessPage() {
  await requireRole('SYSTEM_TEAM', '/system');
  const responses = await db.siteFeedback.findMany({ orderBy: { createdAt: 'desc' } });
  const helpful = responses.filter(({ wasHelpful }) => wasHelpful).length;
  const ratio = responses.length ? Math.round(helpful / responses.length * 100) : 0;
  const comments = responses.filter(({ comment }) => comment);
  return <>
    <div className="stats-grid">
      <div className="stat-card"><span className="section-icon"><Vote size={20} /></span><span>Total responses</span><strong>{responses.length}</strong></div>
      <div className="stat-card"><span className="section-icon"><ThumbsUp size={20} /></span><span>Found the site helpful</span><strong>{responses.length ? ratio + '%' : '—'}</strong></div>
      <div className="stat-card"><span className="section-icon"><MessageSquare size={20} /></span><span>Comments</span><strong>{comments.length}</strong></div>
    </div>
    <section className="dashboard-panel padded analytics-panel">
      <h2>Site Helpfulness Analytics</h2><p>Responses from the second- and third-visit prompt.</p>
      <div className="helpfulness-meter" role="meter" aria-label="Helpful response percentage" aria-valuenow={ratio} aria-valuemin={0} aria-valuemax={100}><div style={{ width: ratio + '%' }} /></div>
      <div className="meter-labels"><span><i /> {helpful} helpful</span><span><i /> {responses.length - helpful} not yet</span></div>
    </section>
    <section className="dashboard-panel">
      <div className="panel-heading"><div><h2>Student comments</h2><p>Optional anonymous feedback from site visitors.</p></div></div>
      {comments.length ? <ul className="queue-list">{comments.map((response) => <li key={response.id}>
        <span className="section-icon"><MessageSquare size={19} /></span>
        <div className="queue-info"><span className={'status-chip ' + (response.wasHelpful ? 'success-chip' : 'warning-chip')}>{response.wasHelpful ? 'Helpful' : 'Not yet'}</span>
          <blockquote>{response.comment}</blockquote><small>Visit {response.visitNumber} · {localDate(response.createdAt)}</small></div>
      </li>)}</ul> : <p className="staff-empty">No comments yet.</p>}
    </section>
  </>;
}
