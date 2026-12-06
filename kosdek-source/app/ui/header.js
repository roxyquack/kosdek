'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Heart, LogIn, LogOut, Menu } from 'lucide-react';
import { logout } from '@/app/actions/account';
import { BrandMark } from '@/app/ui/icons';

export default function Header({ user }) {
  const pathname = usePathname();
  const workspace = { ADMIN: ['/admin', 'Admin'], SYSTEM_TEAM: ['/system', 'System team'] }[user?.role];
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="brand" href="/" aria-label="Kosdek home"><BrandMark /><span>kosdek<span>.</span></span></Link>
        <nav className="main-nav" aria-label="Main">
          <Link className={'find-nav ' + (pathname === '/' || pathname.startsWith('/kos/') ? 'selected' : '')} href="/">Explore</Link>
          <Link className={'saved-nav ' + (pathname === '/saved' ? 'selected' : '')} href="/saved" aria-label="Saved kos"><Heart size={17} /><span>Saved kos</span></Link>
          {workspace && <Link className={'staff-nav ' + (pathname.startsWith(workspace[0]) ? 'selected' : '')} href={workspace[0]}>{workspace[1]} <ArrowUpRight size={14} /></Link>}
        </nav>
        <div className="header-account">
          {user ? <details className="profile-menu">
            <summary aria-label="Account menu"><span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span><span className="profile-name">{user.name.split(' ')[0]}</span><Menu size={15} /></summary>
            <div className="profile-popover">
              <strong>{user.name}</strong><small>{user.email}</small>
              {workspace && <Link href={workspace[0]}>{workspace[1]} <ArrowUpRight size={15} /></Link>}
              <form action={logout}><button type="submit"><LogOut size={16} /> Sign out</button></form>
            </div>
          </details> : <Link className="button header-login" href="/login"><LogIn size={16} /> Log in</Link>}
        </div>
      </div>
    </header>
  );
}
