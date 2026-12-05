'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Building2, Flag, Settings2, ShieldCheck, ThumbsUp, Users } from 'lucide-react';

const adminLinks = [['/admin', 'Listings', Building2], ['/admin/queue', 'Verification queue', Flag]];
const systemLinks = [['/system', 'Helpfulness', ThumbsUp], ['/system/users', 'Accounts', Users], ['/system/settings', 'Settings', Settings2], ['/system/audit', 'Audit log', Activity]];

export function StaffLayout({ system = false, children }) {
  const path = usePathname();
  const home = system ? '/system' : '/admin';
  const links = system ? systemLinks : adminLinks;
  return <main className="shell staff-page">
    <div className="workspace-heading">
      <span className="section-icon">{system ? <Settings2 size={23} /> : <ShieldCheck size={23} />}</span>
      <div><h1>{system ? 'System Management' : 'Admin Dashboard'}</h1><p>{system ? 'Manage accounts, campus settings, and site activity.' : 'Maintain kos listings, resident reviews, and verification.'}</p></div>
    </div>
    <nav className="staff-nav-list" aria-label={system ? 'System management' : 'Admin dashboard'}>
      {links.map(([tab, label, Icon]) => {
        const active = tab === home ? path === home || (!system && path.startsWith('/admin/listings')) : path.startsWith(tab);
        return <Link key={tab} href={tab} aria-current={active ? 'page' : undefined}><Icon size={17} />{label}</Link>;
      })}
    </nav>
    {children}
  </main>;
}
