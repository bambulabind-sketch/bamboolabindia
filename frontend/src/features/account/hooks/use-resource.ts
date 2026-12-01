'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api/account-client';
export function useResource<T>(path: string) {
  const [data, setData] = useState<T | null>(null), [loading, setLoading] = useState(true), [error, setError] = useState('');
  const reload = useCallback(async (signal?: AbortSignal) => {
    setError('');
    try { const next = await api<T>(path, signal ? { signal } : {}); setData(next); return next; }
    catch (error) { if (!(error instanceof Error && error.name === 'AbortError')) setError(error instanceof Error ? error.message : 'Unable to load this section.'); return null; }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [path]);
  useEffect(() => { const controller = new AbortController(); setLoading(true); void reload(controller.signal); return () => controller.abort(); }, [reload]);
  return { data, setData, loading, error, reload };
}
export function useMutation() {
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [success, setSuccess] = useState('');
  const pending = useRef(false);
  const run = async (work: () => Promise<void>, message = '') => {
    if (pending.current) return;
    pending.current = true; setBusy(true); setError(''); setSuccess('');
    try { await work(); if (message) setSuccess(message); }
    catch (error) { setError(error instanceof Error ? error.message : 'Something went wrong. Please try again.'); }
    finally { pending.current = false; setBusy(false); }
  };
  return { busy, error, success, run, setError, setSuccess };
}
