import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { dateTime, loc } from '../format.js';

export default function SlotDetail({ slot, onClose }) {
  const [engine, setEngine] = useState(null);
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    setEngine(null);
    setPlan(null);
    if (!slot?.serialNo) return;
    api.engine(slot.serialNo).then(setEngine).catch(() => {});
    if (slot.status === 'TARGET') api.plan(slot.serialNo).then(setPlan).catch(() => {});
  }, [slot?.code, slot?.serialNo, slot?.status]);

  if (!slot) return null;
  return (
    <aside className="slot-detail">
      <div className="sd-head">
        <strong>Slot {loc(slot.code)}</strong>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close slot details">✕</button>
      </div>
      {!slot.serialNo ? (
        <p className="muted">This slot is available for the next engine.</p>
      ) : (
        <dl>
          <dt>Serial no</dt><dd>{slot.serialNo}</dd>
          <dt>Part no</dt><dd>{engine?.partNo || slot.partNo || '–'}</dd>
          <dt>Stored</dt><dd>{engine ? dateTime(engine.storedAt) : '…'}</dd>
          <dt>Status</dt><dd>{slot.status === 'TARGET' ? 'Target retrieval' : slot.status.toLowerCase()}</dd>
        </dl>
      )}
      {plan && (
        <p className="sd-plan">
          {plan.blockers.length === 0
            ? 'Nothing is blocking this engine.'
            : `${plan.blockers.length} engine${plan.blockers.length > 1 ? 's' : ''} in front must move first: ${plan.blockers.map((b) => loc(b.slotCode)).join(', ')}.`}
        </p>
      )}
    </aside>
  );
}
