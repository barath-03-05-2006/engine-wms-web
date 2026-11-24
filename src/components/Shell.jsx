import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { ROLE_LABEL, useAuth } from '../auth.jsx';
import { useClock, usePolling } from '../hooks.js';
import { useToast } from './Toast.jsx';
import { loc } from '../format.js';

const SUPERVISOR_NAV = [
  ['/dashboard', 'Dashboard', '▤'],
  ['/grid', 'Warehouse Grid Map', '▦'],
  ['/placement', 'Directive Placement', '⌖'],
  ['/retrieval', 'Intelligent Retrieval', '⚲'],
  ['/inventory', 'Engine Inventory', '▣'],
  ['/logs', 'Movement Logs', '↻'],
];
const FORKLIFT_NAV = [
  ['/delivery-list', 'Delivery List', '▤'],
  ['/grid', 'Warehouse Grid Map', '▦'],
  ['/logs', 'Movement Logs', '↻'],
];

export default function Shell() {
  const { user, logout, isSupervisor } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const now = useClock();
  const { data: grid, error } = usePolling(api.grid, 3000);
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(null);

  const nav = useMemo(() => {
    const base = isSupervisor ? SUPERVISOR_NAV : FORKLIFT_NAV;
    return user.role === 'ADMIN' ? [...base, ['/users', 'Users', '☺']] : base;
  }, [isSupervisor, user.role]);

  useEffect(() => {
    if (!highlight) return undefined;
    const id = setTimeout(() => setHighlight(null), 12000);
    return () => clearTimeout(id);
  }, [highlight]);

  const quick = (grid?.slots || []).filter((s) => s.serialNo).slice(0, 4);

  async function search(e, serial = query) {
    e?.preventDefault();
    const q = serial.trim();
    if (!q) return;
    try {
      const matches = await api.engines(q);
      const exact = matches.find((m) => m.serialNo.toLowerCase() === q.toLowerCase()) || (matches.length === 1 ? matches[0] : null);
      if (!exact) {
        toast(matches.length ? `${matches.length} engines match "${q}". Type more of the serial number.` : `No engine matches "${q}".`, 'err');
        return;
      }
      if (exact.status !== 'STORED') {
        toast(`${exact.serialNo} is ${exact.status === 'DISPATCHED' ? 'already dispatched' : 'in transit on a forklift'}.`, 'err');
        return;
      }
      setHighlight(exact.slotCode);
      setQuery(exact.serialNo);
      toast(`${exact.serialNo} is in slot ${loc(exact.slotCode)}`);
      navigate('/grid');
    } catch (err) {
      toast(err.message, 'err');
    }
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="logo">AL</span>
          <div>
            <strong>ASHOK LEYLAND <em>ARC</em></strong>
            <small>ENGINE RETRIEVAL &amp; PATH NAVIGATION</small>
          </div>
        </div>
        <span className="scanner"><i className="dot green" /> Scanner: TLHM-BT-01</span>
        <div className="search-wrap">
          <form onSubmit={search} className="search">
            <span aria-hidden="true">⚡</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="EASY RETRIEVAL: Type Engine SN like TLHM…"
              aria-label="Find an engine by serial number"
            />
          </form>
          <div className="quick">
            <span>QUICK PICK:</span>
            {quick.map((s) => (
              <button key={s.code} type="button" onClick={() => { setQuery(s.serialNo); search(null, s.serialNo); }}>{s.serialNo}</button>
            ))}
          </div>
        </div>
        <span className="pill occ">◍ Occupancy: <b>{grid ? `${grid.stats.occupancyPct}%` : '–'}</b></span>
        <span className="clock">◷ {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
        <button type="button" className="role-btn" onClick={logout} title="Log out">
          ⚙ {ROLE_LABEL[user.role]} <span aria-hidden="true">⏻</span>
          <span className="sr">Log out</span>
        </button>
      </header>

      <div className="body">
        <nav className="sidebar" aria-label="Main">
          <ul>
            {nav.map(([to, label, icon]) => (
              <li key={to}>
                <NavLink to={to} className={({ isActive }) => (isActive ? 'active' : '')}>
                  <span aria-hidden="true">{icon}</span> {label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="side-foot">
            <strong>Ashok Leyland Facilities</strong>
            <span>Heavy Engine Bay 04 – Plant 1</span>
            <span className={error ? 'bad' : 'good'}>● Status: {error ? 'Server unreachable' : 'LAN Synchronized'}</span>
            <span className="who">Signed in as {user.username}</span>
          </div>
        </nav>
        <main className="main">
          <Outlet context={{ grid, highlight, setHighlight }} />
        </main>
      </div>
    </div>
  );
}
