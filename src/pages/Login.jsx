import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

const TABS = [
  ['SUPERVISOR', 'Supervisor'],
  ['FORKLIFTER', 'Fork lifter'],
  ['ADMIN', 'Admin'],
];
const DEMO = {
  SUPERVISOR: ['supervisor1', 'Supervisor@123'],
  FORKLIFTER: ['forklifter1', 'Forklift@123'],
  ADMIN: ['admin', 'Admin@123'],
};

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('SUPERVISOR');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await login(username, password, role);
      navigate(res.role === 'FORKLIFTER' ? '/delivery-list' : '/grid', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <span className="logo big">AL</span>
        <h1>ASHOK LEYLAND WMS</h1>
        <p className="sub">Enterprise Heavy Engine Storage System</p>
        <span className="secured">● Internal Network Secured</span>

        <div className="role-tabs" role="tablist">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={role === key}
              className={role === key ? 'on' : ''}
              onClick={() => { setRole(key); setError(''); }}
            >
              {label}
            </button>
          ))}
        </div>

        <label>
          USERNAME / BADGE ID
          <span className="field"><i aria-hidden="true">👤</i>
            <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
          </span>
        </label>
        <label>
          PASSWORD
          <span className="field"><i aria-hidden="true">🔒</i>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </span>
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn primary wide" disabled={busy}>⏻ {busy ? 'SIGNING IN…' : 'LOGIN TO SYSTEM'}</button>
        {import.meta.env.DEV && (
          <button type="button" className="demo-link" onClick={() => { setUsername(DEMO[role][0]); setPassword(DEMO[role][1]); }}>
            Fill demo credentials for this role
          </button>
        )}
      </form>
    </div>
  );
}
