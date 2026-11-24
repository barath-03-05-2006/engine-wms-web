import { useState } from 'react';
import { api } from '../api.js';
import { useToast } from '../components/Toast.jsx';
import { usePolling } from '../hooks.js';

export default function Users() {
  const toast = useToast();
  const { data, reload } = usePolling(api.users, 10000);
  const [form, setForm] = useState({ username: '', password: '', fullName: '', role: 'FORKLIFTER' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function create(e) {
    e.preventDefault();
    try {
      await api.createUser(form);
      toast(`User ${form.username} created`);
      setForm({ username: '', password: '', fullName: '', role: 'FORKLIFTER' });
      reload();
    } catch (err) { toast(err.message, 'err'); }
  }
  async function toggle(u) {
    try { await api.setUserActive(u.id, !u.active); reload(); } catch (err) { toast(err.message, 'err'); }
  }

  return (
    <div className="page two-col">
      <section className="panel">
        <h1 className="page-title sm">Users</h1>
        <table className="table">
          <thead><tr><th>Username</th><th>Name</th><th>Role</th><th /></tr></thead>
          <tbody>
            {(data || []).map((u) => (
              <tr key={u.id}>
                <td>{u.username}</td><td>{u.fullName || '–'}</td><td>{u.role.toLowerCase()}</td>
                <td><button type="button" className="btn small ghost" onClick={() => toggle(u)}>{u.active ? 'Disable' : 'Enable'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="panel">
        <h1 className="page-title sm">Add a user</h1>
        <form className="form" onSubmit={create}>
          <label>Username / badge id<input value={form.username} onChange={set('username')} required /></label>
          <label>Full name<input value={form.fullName} onChange={set('fullName')} /></label>
          <label>Password <small>(6+ characters)</small><input type="password" minLength={6} value={form.password} onChange={set('password')} required /></label>
          <label>Role
            <select value={form.role} onChange={set('role')}>
              <option value="FORKLIFTER">Fork lifter</option>
              <option value="SUPERVISOR">Supervisor</option>
              <option value="ADMIN">Admin</option>
            </select>
          </label>
          <button className="btn primary">Create user</button>
        </form>
      </section>
    </div>
  );
}
