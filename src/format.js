export function dmy(iso) {
  if (!iso) return '–';
  const d = new Date(iso);
  return `${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}`;
}
export function dateLong(d = new Date()) {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
}
export function timeShort(d = new Date()) {
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}
export function dateTime(iso) {
  if (!iso) return '–';
  const d = new Date(iso);
  return `${dateLong(d)} ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
}
export function shiftLabel(d = new Date()) {
  const h = d.getHours();
  if (h >= 6 && h < 14) return '06:00–14:00';
  if (h >= 14 && h < 22) return '14:00–22:00';
  return '22:00–06:00';
}
export function loc(code) {
  return code && code.length > 1 ? `${code[0]}-${code.slice(1)}` : '–';
}
