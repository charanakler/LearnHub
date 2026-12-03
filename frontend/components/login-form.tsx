'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api, storeSession, type User } from '../lib/api';

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = await api<{ accessToken: string; refreshToken?: string; user: unknown }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      storeSession({ accessToken: result.accessToken, refreshToken: result.refreshToken, user: result.user as User });
      router.push('/dashboard');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to log in'); }
    finally { setBusy(false); }
  }

  return <form className="auth-form" onSubmit={submit}><label>Email address<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label><label>Password<div className="password-field"><input required type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? '◉' : '◌'}</button></div></label><Link className="forgot-link" href="/forgot-password">Forgot password?</Link>{error && <p className="form-error">{error}</p>}<button className="button button-dark button-large" disabled={busy}>{busy ? 'Working…' : 'Log in'} <span>↗</span></button><p className="form-switch">New to LearnHub? <Link href="/register">Create an account</Link></p></form>;
}
