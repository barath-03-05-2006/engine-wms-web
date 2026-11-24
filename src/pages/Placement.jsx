import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../api.js';
import { useToast } from '../components/Toast.jsx';
import { loc } from '../format.js';
import { usePolling } from '../hooks.js';

function center(slot, layout) {
  const rowIdx = slot.row.charCodeAt(0) - 65;
  return { x: (slot.col - 0.5) * layout.cellWidth, y: (rowIdx + 0.5) * layout.cellHeight };
}

export default function Placement() {
  const { grid } = useOutletContext();
  const toast = useToast();
  const { data: suggestion, reload } = usePolling(api.suggest, 5000);
  const free = useMemo(() => (grid?.slots || []).filter((s) => s.status === 'AVAILABLE'), [grid]);

  // manual placement
  const [serial, setSerial] = useState('');
  const [part, setPart] = useState('');
  const [slotCode, setSlotCode] = useState('');

  // forklift simulator
  const [device, setDevice] = useState('FORKLIFT-01');
  const [barcode, setBarcode] = useState('');
  const [dropSlot, setDropSlot] = useState('');
  const [steps, setSteps] = useState([]);

  async function place(e) {
    e.preventDefault();
    try {
      const r = await api.place({ serialNo: serial, partNo: part || null, slotCode: slotCode || null });
      toast(`${r.serialNo} placed in slot ${r.location}`);
      setSerial(''); setPart(''); setSlotCode('');
      reload();
    } catch (err) {
      toast(err.message, 'err');
    }
  }

  async function send(body, label) {
    try {
      const r = await api.trackingEvent({ deviceId: device, ...body });
      setSteps((l) => [{ label, state: r.state, message: r.message, ok: true }, ...l].slice(0, 8));
      reload();
    } catch (err) {
      setSteps((l) => [{ label, state: 'ERROR', message: err.message, ok: false }, ...l].slice(0, 8));
    }
  }

  function drop() {
    const slot = free.find((s) => s.code === (dropSlot || suggestion?.slotCode));
    if (!slot) { toast('Choose a free slot to drop into.', 'err'); return; }
    const { x, y } = center(slot, grid.layout);
    send({ irPresent: false, x, y }, `Drop at ${loc(slot.code)} (${x.toFixed(1)} m, ${y.toFixed(1)} m)`);
  }

  return (
    <div className="page two-col">
      <section className="panel">
        <h1 className="page-title sm">Directive placement</h1>
        <p className="muted">Register an engine by hand and put it in the nearest free slot, or pick a slot yourself.</p>
        <p className="suggestion">
          Suggested slot <strong>{suggestion ? suggestion.location : '–'}</strong>
          <small>nearest free slot to the gate</small>
        </p>
        <form className="form" onSubmit={place}>
          <label>Engine serial no
            <input value={serial} onChange={(e) => setSerial(e.target.value)} placeholder="e.g. TLHM117800" required />
          </label>
          <label>Part no <small>(optional)</small>
            <input value={part} onChange={(e) => setPart(e.target.value)} placeholder="A9M19800" />
          </label>
          <label>Slot
            <select value={slotCode} onChange={(e) => setSlotCode(e.target.value)}>
              <option value="">Nearest free slot{suggestion ? ` (${suggestion.location})` : ''}</option>
              {free.map((s) => <option key={s.code} value={s.code}>{loc(s.code)}</option>)}
            </select>
          </label>
          <button className="btn primary">Place engine</button>
        </form>
      </section>

      <section className="panel">
        <h1 className="page-title sm">Forklift sensor simulator</h1>
        <p className="muted">Sends the same events a real forklift unit sends: IR sensor, barcode camera and UWB position.</p>
        <div className="form">
          <label>Device id
            <input value={device} onChange={(e) => setDevice(e.target.value)} />
          </label>
          <label>Engine barcode
            <input value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder="Existing serial, or a new one to register" />
          </label>
          <div className="row-btns">
            <button type="button" className="btn ghost" onClick={() => send({ irPresent: true, barcode: null }, 'IR on, no barcode yet')}>IR on, no barcode</button>
            <button type="button" className="btn primary" onClick={() => send({ irPresent: true, barcode }, `Pick up ${barcode || '…'}`)} disabled={!barcode.trim()}>1. Pick up engine</button>
          </div>
          <label>Drop into slot
            <select value={dropSlot} onChange={(e) => setDropSlot(e.target.value)}>
              <option value="">Nearest free slot{suggestion ? ` (${suggestion.location})` : ''}</option>
              {free.map((s) => <option key={s.code} value={s.code}>{loc(s.code)}</option>)}
            </select>
          </label>
          <button type="button" className="btn primary" onClick={drop}>2. Drop engine (IR off + UWB position)</button>
        </div>
        {steps.length > 0 && (
          <ol className="sim-log">
            {steps.map((s, i) => (
              <li key={i} className={s.ok ? '' : 'bad'}><strong>{s.label}</strong><span>{s.state}: {s.message}</span></li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
