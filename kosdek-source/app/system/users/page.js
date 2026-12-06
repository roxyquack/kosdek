import { Plus } from 'lucide-react';
import { createAccount, updateAccount } from '@/app/actions/system';
import { ActionForm, SubmitButton } from '@/app/ui/form';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { localDate } from '@/lib/format';

function RoleSelect({ value }) {
  return <label>Role<select name="Role" defaultValue={value}><option value="STUDENT">Student</option><option value="ADMIN">Admin</option></select></label>;
}

export default async function AccountsPage() {
  await requireRole('SYSTEM_TEAM', '/system/users');
  const users = await db.user.findMany({ orderBy: { createdAt: 'desc' }, select: { id: true, name: true, email: true, role: true, active: true, createdAt: true } });
  return <div className="editor-layout">
    <section className="dashboard-panel">
      <div className="panel-heading"><div><h2>User accounts</h2><p>Assign or revoke admin access and manage account status.</p></div></div>
      <ul className="accounts-list">{users.map((user) => <li key={user.id}>
        <div className="account-summary"><span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span><div><h3>{user.name}</h3><p>{user.email}</p><small>Joined {localDate(user.createdAt)}</small></div></div>
        {user.role === 'SYSTEM_TEAM' ? <span className="status-chip success-chip">System team</span> : <>
          <span className={'status-chip ' + (user.active ? 'success-chip' : 'warning-chip')}>{user.active ? 'Active' : 'Disabled'}</span>
          <ActionForm action={updateAccount.bind(null, user.id)} className="account-edit">
            <RoleSelect value={user.role} />
            <label>Status<select name="Status" defaultValue={user.active ? 'active' : 'disabled'}><option value="active">Active</option><option value="disabled">Disabled</option></select></label>
            <SubmitButton variant="outline">Save</SubmitButton>
          </ActionForm>
        </>}
      </li>)}</ul>
    </section>
    <section className="dashboard-panel padded">
      <h2>Create account</h2>
      <ActionForm action={createAccount} reset>
        <label>Name<input name="Name" required maxLength={100} /></label>
        <label>Email<input name="Email" type="email" required maxLength={254} /></label>
        <label>Password<input name="Password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} /></label>
        <RoleSelect value="STUDENT" />
        <SubmitButton variant="lime"><Plus size={17} /> Create account</SubmitButton>
      </ActionForm>
    </section>
  </div>;
}
