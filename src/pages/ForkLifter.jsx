import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import Grid from '../components/Grid.jsx';
import PrintSheet from '../components/PrintSheet.jsx';
import { useToast } from '../components/Toast.jsx';
import { loc, shiftLabel } from '../format.js';
import { usePolling } from '../hooks.js';

export default function ForkLifter() {
  const { user } = useAuth();
  const { grid, highlight, setHighlight } = useOutletContext();
  const toast = useToast();
  const { data: queue, reload } = usePolling(api.today, 3000);
  const [plan, setPlan] = useState(null);
  const [busy, setBusy] = useState(false);

  const all = queue || [];
  const open = all.filter((i) => i.status === 'MARKED');
  const done = all.filter((i) => i.status === 'DISPATCHED');

  async function openPlan(item) {
    setHighlight(item.slotCode);
    try { setPlan(await api.plan(item.serialNo)); } catch (e) { toast(e.message, 'err'); }
  }

  async function dispatch() {
    setBusy(true);
    try {
      const r = await api.dispatch(plan.serialNo);
      const moved = r.relocations.length;
      toast(`${r.serialNo} staged for packaging${moved ? `. ${moved} blocking engine${moved > 1 ? 's' : ''} moved.` : '.'}`);
      setPlan(null);
      reload();
    } catch (e) {
      toast(e.message, 'err');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page split">
      <section className="console fork">
        <header className="fork-head">
          <strong>FORK LIFTER DASHBOARD</strong>
          <small>Welcome, {user.username} • Shift: {shiftLabel()}</small>
        </header>

        <h3 className="cyan-title">TODAY'S DELIVERY LIST ({open.length} ENGINE{open.length === 1 ? '' : 'S'})</h3>
        {open.length === 0 ? (
          <p className="muted dark-note">Nothing to retrieve right now. The supervisor has not confirmed any engines.</p>
        ) : (
          <ol className="fork-list">
            {open.map((it, i) => (
              <li key={it.id}>
                <span className="num">{i + 1}</span>
                <div>
                  <strong>Part: {it.partNo} &nbsp; Serial: {it.serialNo}</strong>
                  <small>📍 {it.location}{it.blockers > 0 && ` • ${it.blockers} engine${it.blockers > 1 ? 's' : ''} in front`}</small>
                </div>
                <button type="button" className="btn small" onClick={() => openPlan(it)}>Retrieve</button>
              </li>
            ))}
          </ol>
        )}

        {done.length > 0 && (
          <>
            <h3 className="done-title">STAGED TODAY ({done.length})</h3>
            <ul className="done-list">
              {done.map((it) => (
                <li key={it.id}>✓ {it.serialNo} <small>from {it.location}</small></li>
              ))}
            </ul>
          </>
        )}

        <button type="button" className="btn cyan wide" onClick={() => window.print()} disabled={open.length === 0}>
          🖶 PRINT DELIVERY LIST
        </button>
      </section>

      <Grid grid={grid} highlight={highlight} compact />

      {plan && (
        <div className="modal-back" role="dialog" aria-modal="true" aria-label="Retrieval plan">
          <div className="modal">
            <h2>Retrieve {plan.serialNo}</h2>
            <p>Target slot <b>{plan.location}</b></p>
            {plan.blockers.length === 0 ? (
              <p className="muted">No engines in front. You can lift it straight away.</p>
            ) : (
              <>
                <p>Move these {plan.blockers.length} blocking engine{plan.blockers.length > 1 ? 's' : ''} first:</p>
                <ul className="plan-list">
                  {plan.blockers.map((b) => (
                    <li key={b.serialNo}>{b.serialNo}<span>{loc(b.slotCode)} → {loc(b.movedTo)}</span></li>
                  ))}
                </ul>
              </>
            )}
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={() => setPlan(null)}>Cancel</button>
              <button type="button" className="btn primary" onClick={dispatch} disabled={busy}>
                {busy ? 'Working…' : 'Lift and stage for packaging'}
              </button>
            </div>
          </div>
        </div>
      )}

      <PrintSheet items={open} operator={user.username} />
    </div>
  );
}
