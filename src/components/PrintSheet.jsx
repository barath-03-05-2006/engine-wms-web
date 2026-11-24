import { createPortal } from 'react-dom';
import { dateLong, dmy, shiftLabel } from '../format.js';

export default function PrintSheet({ items, operator }) {
  const now = new Date();
  const authorizedBy = items.find((i) => i.markedBy)?.markedBy || '–';
  return createPortal(
    <div className="print-sheet">
      <h1>ASHOK LEYLAND – HEAVY ENGINE STORAGE</h1>
      <h2>TODAY'S ENGINE DELIVERY LIST</h2>
      <p className="ps-meta">
        Date: {dateLong(now)} &nbsp; Shift: {shiftLabel(now)} &nbsp; Operator: {operator}
      </p>
      <table>
        <thead>
          <tr><th>S.No</th><th>Part No</th><th>Serial No</th><th>Final Location</th><th>Date</th></tr>
        </thead>
        <tbody>
          {items.map((it, i) => (
            <tr key={it.id}>
              <td>{i + 1}</td>
              <td>{it.partNo}</td>
              <td>{it.serialNo}</td>
              <td>{it.location}</td>
              <td>{dmy(it.storedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="ps-total">Total Engines: {items.length}</p>
      <p className="ps-foot">
        Authorized by: {authorizedBy} • Printed: {dateLong(now)} {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
      </p>
    </div>,
    document.body
  );
}
