import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import Grid from '../components/Grid.jsx';
import SlotDetail from '../components/SlotDetail.jsx';

export default function GridPage() {
  const { grid, highlight } = useOutletContext();
  const [selected, setSelected] = useState(null);
  const slot = grid?.slots.find((s) => s.code === selected) || null;

  return (
    <div className="page">
      <Grid grid={grid} highlight={highlight} selected={selected} onSelect={(s) => setSelected(s.code === selected ? null : s.code)} />
      {slot && <SlotDetail slot={slot} onClose={() => setSelected(null)} />}
    </div>
  );
}
