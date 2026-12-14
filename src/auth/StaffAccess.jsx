import { useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from './auth-context.js';
import logo from '../assets/bmd-logo.webp';

export function StaffAccess() {
  const auth = useAuth();
  const dialog = useRef(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200 || !password || password.length > 200) {
      setError('Enter a valid email address and password.');
      return;
    }
    setBusy(true);
    try {
      await auth.login({ email: email.trim(), password });
    } catch {
      setError('Unable to sign in with those details. Please try again.');
    } finally { setBusy(false); }
  }

  return <main className="login-page">
    <button className="button" onClick={() => dialog.current.showModal()}>Staff access</button>
    <dialog ref={dialog} onClose={() => { setPassword(''); setVisible(false); setError(''); }} className="login-card" aria-labelledby="login-title">
      <img className="login-logo" src={logo} alt="Blumaq Diamonds" />
      <p className="login-eyebrow">ADMIN PANEL</p>
      <h1 id="login-title">Staff access</h1>
      <p className="login-description">Sign in with your staff account to continue.</p>
      <form onSubmit={submit} noValidate>
        <label htmlFor="staff-email">Email address</label>
        <input id="staff-email" name="email" type="email" autoComplete="username" maxLength={200} required
          value={email} onChange={(event) => setEmail(event.target.value)} />
        <label htmlFor="staff-password">Password</label>
        <div className="login-password">
          <input id="staff-password" name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" maxLength={200} required
            value={password} onChange={(event) => setPassword(event.target.value)} />
          <button type="button" className="password-toggle" aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={19} /> : <Eye size={19} />}</button>
        </div>
        {error && <p className="login-error" role="alert">{error}</p>}
        <button className="login-submit" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <button type="button" className="button" onClick={() => dialog.current.close()}>Cancel</button>
      </form>
    </dialog>
  </main>;
}
