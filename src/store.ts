import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { creditTaskProgress } from './garden-progress';
import { dayOf, emptyData, restoreData, type Data } from './model';

const storageKey = 'adhs-regulator:v1';

export function useStore() {
  const [data, setData] = useState<Data | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const current = useRef<Data | null>(null);
  const pending = useRef(Promise.resolve());
  const generation = useRef(0);

  const load = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(storageKey);
      current.current = raw === null ? emptyData() : restoreData(raw);
      setData(current.current);
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const write = useCallback((next: Data, remove = false) => {
    const request = ++generation.current;
    pending.current = pending.current.then(async () => {
      try {
        if (remove) await AsyncStorage.removeItem(storageKey);
        else await AsyncStorage.setItem(storageKey, JSON.stringify(next));
        if (request === generation.current) setSaveError(false);
      } catch {
        if (request === generation.current) setSaveError(true);
      }
    });
    return pending.current;
  }, []);

  const update = useCallback((change: (previous: Data) => Data) => {
    if (!current.current) return;
    const previous = current.current;
    const changed = change(previous);
    if (changed === previous) return;
    const next = changed.tasks === previous.tasks ? changed : creditTaskProgress(previous, changed, dayOf());
    current.current = next;
    setData(next);
    void write(next);
  }, [write]);

  const reset = useCallback(async () => {
    const next = emptyData();
    // Reset is queued behind all edits so a delayed write cannot restore deleted data.
    current.current = next;
    setData(next);
    await write(next, true);
  }, [write]);

  const retrySave = useCallback(() => {
    if (current.current) void write(current.current);
  }, [write]);

  return { data, loadError, saveError, load, update, reset, retrySave };
}
