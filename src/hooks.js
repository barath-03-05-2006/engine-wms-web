import { useCallback, useEffect, useRef, useState } from 'react';

/** Calls fn now and every `ms` milliseconds. Re-runs immediately when deps change. */
export function usePolling(fn, ms = 3000, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const load = useCallback(async () => {
    try {
      setData(await fnRef.current());
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, ms);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load, ms, ...deps]);

  return { data, error, reload: load };
}

export function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}
