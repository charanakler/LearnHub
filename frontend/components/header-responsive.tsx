'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AUTH_CHANGED_EVENT, getStoredUser, signOut, type User } from '../lib/api';
import DemoVideoModal from './demo-video-modal';

export default function HeaderResponsive() {
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  useEffect(() => { const syncUser = () => setUser(getStoredUser()); syncUser(); window.addEventListener(AUTH_CHANGED_EVENT, syncUser); return () => window.removeEventListener(AUTH_CHANGED_EVENT, syncUser); }, []);
  const close = () => setOpen(false);
  const logout = () => { signOut(); close(); router.replace('/'); router.refresh(); };
  return <>
    <header className="site-header"><Link className="brand" href="/" onClick={close}><span className="brand-mark">L</span><span>learn<span className="brand-accent">hub</span></span></Link><nav className="nav-links"><Link href="/courses">Explore</Link>{user && <Link href="/dashboard">My learning</Link>}{(user?.role === 'ADMIN' || user?.role === 'INSTRUCTOR') && <Link href="/teach/manage">Teach</Link>}{user?.role === 'ADMIN' && <Link href="/admin">Admin</Link>}</nav><div className="header-actions">{user ? <><span className="user-name">{user.firstName} {user.lastName}</span><button className="button button-ghost" onClick={logout}>Log out</button></> : <><Link className="button button-ghost" href="/login">Log in</Link><Link className="button button-dark" href="/register">Get started</Link></>}<button className="mobile-menu-toggle" type="button" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}><span /><span /><span /></button></div></header>
    <div className={`mobile-drawer ${open ? 'is-open' : ''}`}><button className="mobile-drawer-overlay" type="button" aria-label="Close navigation" onClick={close} /><aside className="mobile-drawer-panel"><div className="mobile-drawer-top"><strong>LearnHub</strong><button type="button" aria-label="Close navigation" onClick={close}>×</button></div><nav>{user && <Link href="/dashboard" onClick={close}>My learning</Link>}<Link href="/courses" onClick={close}>Explore courses</Link>{(user?.role === 'ADMIN' || user?.role === 'INSTRUCTOR') && <Link href="/teach/manage" onClick={close}>Teach on LearnHub</Link>}{user?.role === 'ADMIN' && <Link href="/admin" onClick={close}>Admin</Link>}</nav>{user ? <div className="mobile-drawer-account"><span>{user.firstName} {user.lastName}</span><button type="button" onClick={logout}>Log out</button></div> : <div className="mobile-drawer-account"><Link href="/login" onClick={close}>Log in</Link><Link href="/register" onClick={close}>Get started</Link></div>}</aside></div>
    <DemoVideoModal />
  </>;
}
